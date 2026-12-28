// Local development/QA only. Never deploy this server or use real customer data here.
import {createServer} from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import fs from 'node:fs/promises';
import path from 'node:path';
import {Readable} from 'node:stream';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
process.chdir(root);
await import('./build.mjs');
const {default:worker}=await import('../dist/server/index.js');
const folder=path.resolve('.local-data');
await fs.mkdir(folder,{recursive:true});
const db=new DatabaseSync(path.join(folder,'preview.sqlite'));
db.exec('CREATE TABLE IF NOT EXISTS dev_migrations(name TEXT PRIMARY KEY)');
for(const name of (await fs.readdir('drizzle')).filter(x=>x.endsWith('.sql')).sort()){
 if(!db.prepare('SELECT name FROM dev_migrations WHERE name=?').get(name)){db.exec('BEGIN');try{db.exec(await fs.readFile('drizzle/'+name,'utf8'));db.prepare('INSERT INTO dev_migrations VALUES (?)').run(name);db.exec('COMMIT')}catch(e){db.exec('ROLLBACK');throw e}}
}
const DB={async batch(statements){db.exec('BEGIN');try{const out=[];for(const s of statements)out.push(await s.run());db.exec('COMMIT');return out}catch(e){db.exec('ROLLBACK');throw e}},prepare(sql){const stmt=db.prepare(sql);return {bind(...args){return {first:async()=>stmt.get(...args)||null,all:async()=>({results:stmt.all(...args)}),run:async()=>({meta:{changes:Number(stmt.run(...args).changes)}})}}}}};
const safeKey=k=>{if(!/^invitation\/[a-f0-9-]+\/[a-f0-9-]+$/.test(k))throw Error('Invalid local object key');return path.join(folder,k)};
const BUCKET={async put(k,v){const dest=safeKey(k);await fs.mkdir(path.dirname(dest),{recursive:true});await fs.writeFile(dest,Buffer.from(v))},async get(k){try{return {body:await fs.readFile(safeKey(k))}}catch{return null}},async delete(k){await fs.rm(safeKey(k),{force:true})}};
const role=process.env.TM_DEV_ROLE==='customer'?'customer':'admin',email=role==='admin'?'admin@local.invalid':'customer@local.invalid';
const env={DB,BUCKET,ADMIN_EMAIL:'admin@local.invalid'};
const port=Number(process.env.PORT||process.env.SITES_PREVIEW_PORT||3000);
const host=process.env.SITES_MANAGED_LINUX_CONTAINER==='1'?'0.0.0.0':'127.0.0.1';
createServer(async(req,res)=>{try{
 const protocol=req.headers['x-forwarded-proto']?.split(',')[0]||'http',hostHeader=req.headers['x-forwarded-host']?.split(',')[0]||req.headers.host;
 const headers=new Headers();for(const [k,v] of Object.entries(req.headers))if(v!==undefined)headers.set(k,Array.isArray(v)?v.join(','):v);
 headers.set('oai-authenticated-user-id','local-'+role);headers.set('oai-authenticated-user-email',email);
 const request=new Request(protocol+'://'+hostHeader+req.url,{method:req.method,headers,...(['GET','HEAD'].includes(req.method)?{}:{body:Readable.toWeb(req),duplex:'half'})});
 const out=await worker.fetch(request,env);res.writeHead(out.status,Object.fromEntries(out.headers));if(out.body)Readable.fromWeb(out.body).pipe(res);else res.end();
 }catch(e){console.error(e.message);res.writeHead(500);res.end('Local preview error')} }).listen(port,host,()=>console.log('LOCAL QA ONLY: '+role+' at '+host+':'+port));
