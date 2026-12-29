import fs from 'node:fs/promises';
import path from 'node:path';
const types={'.mp3':'audio/mpeg','.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.webp':'image/webp','.woff2':'font/woff2','.woff':'font/woff','.txt':'text/plain; charset=utf-8'};
const assets={};
async function walk(dir){
 for(const item of await fs.readdir(dir,{withFileTypes:true})){
  const full=path.join(dir,item.name);
  if(item.isDirectory()){await walk(full);continue}
  const type=types[path.extname(full)];if(!type)continue;
  assets['/'+path.relative('web',full).split(path.sep).join('/')]={type,data:(await fs.readFile(full)).toString('base64')};
 }
}
await walk('web');
await fs.rm('dist',{recursive:true,force:true});
await fs.mkdir('dist/server',{recursive:true});
const source=(await fs.readFile('worker/access.mjs','utf8'))+'\n'+(await fs.readFile('worker/commerce.mjs','utf8'))+'\n'+await fs.readFile('worker/index.mjs','utf8');
await fs.writeFile('dist/server/index.js','const ASSETS='+JSON.stringify(assets)+';\nconst TEMPLATES='+await fs.readFile('worker/templates.json','utf8')+';\n'+source);
console.log('Built Worker with',Object.keys(assets).length,'embedded assets.');
