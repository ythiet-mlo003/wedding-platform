const UUID=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/;
const baseHeaders={'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Robots-Tag':'noindex, nofollow','Content-Security-Policy':"default-src 'self'; img-src 'self' blob: data:; style-src 'self' 'unsafe-inline'; script-src 'self'; font-src 'self'; connect-src 'self'; frame-src 'self'; frame-ancestors 'self'; object-src 'none'; base-uri 'none'; form-action 'self'",'Permissions-Policy':'camera=(), microphone=(), geolocation=()'};
const now=()=>new Date().toISOString();
const uuid=()=>crypto.randomUUID();
const fail=(status,message)=>{throw Object.assign(new Error(message),{status})};
function response(body,status=200,headers={}){return new Response(body,{status,headers:{...baseHeaders,'Cache-Control':'no-store',...headers}})}
const json=(data,status=200)=>response(JSON.stringify(data),status,{'Content-Type':'application/json; charset=utf-8'});
function asset(path){return ASSETS[path]}
function bytes(s){return Uint8Array.from(atob(s),c=>c.charCodeAt(0))}
function assetResponse(path,origin){
 const a=asset(path);if(!a)fail(404,'Không tìm thấy trang.');
 const body=origin&&path.endsWith('.html')?socialMetadata(decodeAsset(path),origin):bytes(a.data);
 return response(body,200,{'Content-Type':a.type,'Cache-Control':path.startsWith('/assets/')||path.startsWith('/fonts/')?'public,max-age=86400':'no-cache'});
}
function decodeAsset(path){return new TextDecoder().decode(bytes(asset(path).data))}
function escapeAttribute(value){return String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]))}
function socialMetadata(html,origin,published){
 return html.replace(/(<meta property="og:(title|description|image)" content=")([^"]*)(")/g,(_match,start,key,fallback,end)=>{
  if(key==='image')return start+escapeAttribute(new URL(published?.image||fallback,origin).href)+end;
  return start+(published?escapeAttribute(published[key]):fallback)+end;
 });
}
function page(title,message,status=404){return response('<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+title+'</title><link rel="stylesheet" href="/admin.css"><main class="error-page"><div class="brand-mark">TM</div><h1>'+title+'</h1><p>'+message+'</p><a class="button primary" href="/">Về Thanh Mai</a></main></html>',status,{'Content-Type':'text/html; charset=utf-8'})}
function identity(req){return req.headers.get('oai-authenticated-user-id')||null}
function owner(req,env){const id=req.headers.get('oai-authenticated-user-id'),email=req.headers.get('oai-authenticated-user-email');return id&&email&&env.ADMIN_EMAIL&&email.toLowerCase()===env.ADMIN_EMAIL.trim().toLowerCase()?id:null}
function sameOrigin(req,url){if(req.headers.get('Origin')!==url.origin)fail(403,'Yêu cầu không cùng nguồn.')}
async function boundedBody(req,max){if(Number(req.headers.get('Content-Length'))>max)fail(413,'Dữ liệu quá lớn.');const reader=req.body?.getReader();if(!reader)return new Uint8Array();const chunks=[];let len=0;while(true){const {done,value}=await reader.read();if(done)break;len+=value.byteLength;if(len>max){await reader.cancel();fail(413,'Dữ liệu quá lớn.')}chunks.push(value)}const out=new Uint8Array(len);let offset=0;for(const chunk of chunks){out.set(chunk,offset);offset+=chunk.byteLength}return out}
async function readJSON(req,max=150000){if(!req.headers.get('content-type')?.includes('application/json'))fail(415,'Định dạng không hợp lệ.');const raw=new TextDecoder().decode(await boundedBody(req,max));try{return JSON.parse(raw)}catch{fail(400,'JSON không hợp lệ.')}}
const query=(env,sql,...args)=>env.DB.prepare(sql).bind(...args);
const one=(env,sql,...args)=>query(env,sql,...args).first();
const all=async(env,sql,...args)=>(await query(env,sql,...args).all()).results;
const run=(env,sql,...args)=>query(env,sql,...args).run();
async function audit(env,id,actor,action){await run(env,'INSERT INTO audit_log VALUES (?,?,?,?,?)',uuid(),id,actor,action,now())}
async function owned(env,id,actor,isAdmin=false){if(!UUID.test(id))fail(404,'Không tìm thấy thiệp.');const r=isAdmin?await one(env,'SELECT * FROM invitations WHERE id=?',id):await one(env,'SELECT * FROM invitations WHERE id=? AND owner_id=?',id,actor);if(!r)fail(404,'Không tìm thấy thiệp.');return r}
async function live(env,slug){if(!UUID.test(slug))fail(404,'Thiệp không tồn tại.');const r=await one(env,"SELECT * FROM invitations WHERE slug=? AND status='published'",slug);if(!r||!r.live_json)fail(404,'Thiệp chưa xuất bản, đã ẩn hoặc hết hạn.');if(new Date(r.live_expires+'T23:59:59+07:00')<new Date())fail(404,'Thiệp đã hết hạn.');return r}
const str=(v,max,name,required=false)=>{if(typeof v!=='string'||v.length>max||required&&!v.trim())fail(400,'Kiểm tra '+name+'.');return v.trim()};
function validDate(v){return typeof v==='string'&&/^20[2-9]\d-\d\d-\d\d$/.test(v)&&!isNaN(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v}
function expiry(v){if(!validDate(v))fail(400,'Ngày hết hạn không hợp lệ.');return v}
const defaultExpiry=()=>new Date(Date.now()+180*86400000).toISOString().slice(0,10);
const effects=['fade','slide','zoom','wipe','static'];
const fields={groomFather:[100,false],groomMother:[100,false],brideFather:[100,false],brideMother:[100,false],groomHome:[180,false],brideHome:[180,false],groomRank:[50,false],brideRank:[50,false],announcement:[220,false],ceremonyDate:[10,false],ceremonyAddress:[220,false],ceremonyLunar:[100,false],lunar:[100,false],hall:[100,false],dinner:[5,false],agenda:[900,false],dress:[200,false],colors:[100,false],guestName:[90,false],notes:[400,false],title:[100,true],subtitle:[180,false],tag:[80,true],opening:[120,true],initials:[15,true],greeting:[120,true],intro:[1200,true],chapter:[120,true],chapterIntro:[600,false],galleryTitle:[120,true],eventTitle:[120,true],eventLabel:[80,true],venue:[150,true],address:[250,false],rsvpTitle:[120,true],closing:[500,true],bride:[80,false],groom:[80,false],brideFamily:[260,false],groomFamily:[260,false],ceremonyTime:[5,false],ceremonyVenue:[150,false],mapUrl:[500,false]};
function initial(t){return {...structuredClone(t),address:'',bride:'',groom:'',brideFamily:'',groomFamily:'',ceremonyTime:'',ceremonyVenue:'',mapUrl:'',typeStyle:t.typeStyle||'script',motion:'cinematic',features:{guestbook:true,story:true,gallery:true,rsvp:true,envelope:true,countdown:true},scenes:t.scenes.map(s=>({...s,effect:s.effect||'fade'}))}}
function imageRef(v,allowed){if(typeof v!=='string'||!(v.startsWith('assets/')&&asset('/'+v)&&v.endsWith('.webp')||v.startsWith('media:')&&allowed.has(v.slice(6))))fail(400,'Ảnh không thuộc thiệp này.');return v}
function clean(data,t,allowed){if(!data||typeof data!=='object')fail(400,'Dữ liệu không hợp lệ.');const c=initial(t);for(const [k,[n,req]] of Object.entries(fields))c[k]=str(data[k]??c[k]??"",n,k,req);if(!validDate(data.date))fail(400,'Ngày sự kiện không hợp lệ.');c.date=data.date;if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(data.time))fail(400,'Giờ không hợp lệ.');c.time=data.time;c.typeStyle=["great-vibes", "allura", "alex-brush", "imperial-script", "corinthia", "ms-madi", "viaoda-libre", "playfair-display", "mali", "quicksand", "comfortaa", "carattere", "script", "romance", "book", "clean"].includes(data.typeStyle)?data.typeStyle:"romance";if(c.ceremonyDate&&!validDate(c.ceremonyDate))fail(400,'Kiểm tra ngày làm lễ.');
if(c.dinner&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(c.dinner))fail(400,'Kiểm tra giờ khai tiệc.');
if(c.colors&&!/^#[0-9a-f]{6}( *, *#[0-9a-f]{6}){0,5}$/i.test(c.colors))fail(400,'Nhập tối đa 6 màu, ví dụ #902538, #FFF0DC.');
if(c.ceremonyTime&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(c.ceremonyTime))fail(400,'Giờ làm lễ không hợp lệ.');if(c.mapUrl){try{const u=new URL(c.mapUrl);if(u.protocol!=='https:'||u.username||u.password||!(u.hostname==='maps.app.goo.gl'||u.hostname==='maps.google.com'||(u.hostname==='www.google.com'&&u.pathname.startsWith('/maps'))))throw Error()}catch{fail(400,'Chỉ sử dụng liên kết HTTPS Google Maps hợp lệ.')}}if(!['cinematic','soft','still'].includes(data.motion))fail(400,'Hiệu ứng không hợp lệ.');c.motion=data.motion;c.palette=['wine','garden','noir','gold','rose','sky','peach'].includes(data.palette)?data.palette:(t.palette||'wine');c.layout=['cinema','classic','editorial'].includes(data.layout)?data.layout:(t.layout||'cinema');for(const k of Object.keys(c.features))c.features[k]=k==='guestbook'?data.features?.guestbook===true:data.features?.[k]!==false;
for(const k of ['qrGroom','qrBride']){
 if(data[k]&&t.kind!=='wedding')fail(400,'QR mừng cưới chỉ dùng cho thiệp cưới.');if(data[k]){if(typeof data[k]!=='string'||!data[k].startsWith('media:'))fail(400,'Chọn ảnh QR đã tải lên.');c[k]=imageRef(data[k],allowed)}
}
for(const k of ['cover','coverMobile','portrait'])c[k]=imageRef(data[k],allowed);if(!Array.isArray(data.album)||data.album.length<1||data.album.length>24)fail(400,'Album cần 1–24 ảnh.');c.album=data.album.map(v=>imageRef(v,allowed));if(!Array.isArray(data.scenes)||data.scenes.length<1||data.scenes.length>10)fail(400,'Cần 1–10 cảnh.');c.scenes=data.scenes.map(s=>{if(!s||!effects.includes(s.effect))fail(400,'Hiệu ứng cảnh không hợp lệ.');return {label:str(s.label,80,'nhãn cảnh'),title:str(s.title,160,'tiêu đề cảnh',true),text:str(s.text,600,'nội dung cảnh'),image:imageRef(s.image,allowed),effect:s.effect}});return c}
function summary(r){return {id:r.id,slug:r.slug,customerLabel:r.customer_label,templateKey:r.template_key,title:JSON.parse(r.draft_json).title,date:JSON.parse(r.draft_json).date,cover:JSON.parse(r.draft_json).cover,status:r.status,version:r.version,expires:r.draft_expires,liveExpires:r.live_expires,updatedAt:r.updated_at,publishedAt:r.published_at}}
async function getDetail(env,r){const media=await all(env,'SELECT id,content_type AS mime,original_label AS label,size_bytes AS size,created_at AS createdAt FROM media_assets WHERE invitation_id=? ORDER BY created_at DESC',r.id);const rsvps=await all(env,'SELECT guest,attending,party,wish,submitted_at AS submittedAt FROM rsvps WHERE invitation_id=? ORDER BY submitted_at DESC LIMIT 500',r.id);const book=await all(env,'SELECT id,guest,message,visible FROM guestbook WHERE invitation_id=? ORDER BY visible ASC, created_at DESC LIMIT 500',r.id);return {...summary(r),book,config:JSON.parse(r.draft_json),media,rsvps}}
function renderInvitation(r,origin,preview,isAdmin=false){
 const cfg=JSON.parse(preview?r.draft_json:r.live_json);
 const convert=v=>v.startsWith('media:')?(preview?(isAdmin?'/api/admin/media/':'/api/customer/media/')+v.slice(6):'/m/'+r.slug+'/'+v.slice(6)):'/'+v;
 for(const k of ['cover','coverMobile','portrait','qrGroom','qrBride'])if(cfg[k])cfg[k]=convert(cfg[k]);
 if(cfg.music?.startsWith('media:'))cfg.music=convert(cfg.music);
 cfg.album=cfg.album.map(convert);
 cfg.scenes=cfg.scenes.map(s=>({...s,image:convert(s.image)}));
 cfg.serverMode=preview?'preview':'published';
 if(preview)cfg.previewBack=isAdmin?'/admin':'/studio';
 cfg.slug=r.slug;
 const safe=JSON.stringify(cfg).replace(/</g,'\\u003c').replace(/>/g,'\\u003e').replace(/&/g,'\\u0026');
 const date=cfg.date.split('-').reverse().join('/');
 const title=cfg.kind==='wedding'&&cfg.groom&&cfg.bride?cfg.groom+' & '+cfg.bride:cfg.title;
 const metadata=preview?undefined:{title,description:'Thiệp mời Thanh Mai · '+date,image:cfg.cover};
 const html=socialMetadata(decodeAsset('/invitation.html'),origin,metadata)
  .replace('<body class="invitation"','<body class="invitation server-invitation"')
  .replace('</head>','<script type="application/json" id="server-config">'+safe+'</script></head>');
 return response(html,200,{'Content-Type':'text/html; charset=utf-8'});
}
function mime(buf){const a=new Uint8Array(buf);if(a.length<12)return null;if(a[0]===255&&a[1]===216&&a[2]===255)return 'image/jpeg';if(a.slice(0,8).join(',')==='137,80,78,71,13,10,26,10')return 'image/png';if(String.fromCharCode(...a.slice(0,4))==='RIFF'&&String.fromCharCode(...a.slice(8,12))==='WEBP')return 'image/webp';return null}
async function mediaResponse(env,m,req){const obj=await env.BUCKET.get(m.object_key);if(!obj)fail(404,'Không tìm thấy ảnh.');if(m.content_type==='audio/mpeg')return streamScore(req,new Uint8Array(await new Response(obj.body).arrayBuffer()));return response(obj.body,200,{'Content-Type':m.content_type})}
async function adminAPI(req,env,url,actor,p,isAdmin=false){const method=req.method;if(/^\/api\/admin\/(orders|plans|account|accounts)(?:\/|$)/.test(p))return commerce(req,env,url,actor,p,isAdmin);if(method!=='GET')sameOrigin(req,url);
 if(p==='/api/admin/session'&&method==='GET')return json({admin:isAdmin,privateMode:true});
 if(p==='/api/admin/templates'&&method==='GET')return json({templates:Object.entries(TEMPLATES).map(([key,t])=>({key,...initial(t)})),assets:Object.keys(ASSETS).filter(k=>k.startsWith('/assets/')&&k.endsWith('.webp')).map(k=>k.slice(1))});
 if(p==='/api/admin/invitations'&&method==='GET')return json((isAdmin?await all(env,'SELECT * FROM invitations ORDER BY updated_at DESC LIMIT 500'):await all(env,'SELECT * FROM invitations WHERE owner_id=? ORDER BY updated_at DESC LIMIT 500',actor)).map(summary));
 if(p==='/api/admin/invitations'&&method==='POST'){const b=await readJSON(req),t=Object.hasOwn(TEMPLATES,b.templateKey)?TEMPLATES[b.templateKey]:null;if(!t)fail(400,'Mẫu không hợp lệ.');if(!isAdmin){const count=await one(env,'SELECT COUNT(*) AS n FROM invitations WHERE owner_id=?',actor);if(count.n>=10)fail(409,'Bạn đã tạo 10 thiệp. Vui lòng liên hệ Thanh Mai.')}const c=initial(t),id=uuid(),slug=uuid(),stamp=now(),exp=defaultExpiry();c.title=str(b.title||t.title,100,'tiêu đề',true);const customer=isAdmin?str(b.customerLabel,100,'tên khách hàng',true):c.title;if(!isAdmin){const parts=c.title.split(/&| và /i);c.initials=parts.slice(0,2).map(x=>Array.from(x.trim())[0]||'').filter(Boolean).join(' & ')||t.initials;if(!validDate(b.date))fail(400,'Chọn ngày sự kiện.');if(typeof b.time!=='string'||!/^([01]\d|2[0-3]):[0-5]\d$/.test(b.time))fail(400,'Chọn giờ sự kiện.');c.date=b.date;c.time=b.time;c.venue=str(b.venue,150,'địa điểm',true);}await run(env,'INSERT INTO invitations (id,slug,owner_id,customer_label,template_key,draft_json,draft_expires,status,version,created_at,updated_at) VALUES (?,?,?,?,?,?,?,\'draft\',1,?,?)',id,slug,actor,customer,b.templateKey,JSON.stringify(c),exp,stamp,stamp);await audit(env,id,actor,'create');return json(await getDetail(env,await owned(env,id,actor,isAdmin)),201)}
 const mm=p.match(/^\/api\/admin\/media\/([a-f0-9-]+)$/);if(mm&&method==='GET'){const m=isAdmin?await one(env,'SELECT m.* FROM media_assets m WHERE m.id=?',mm[1]):await one(env,'SELECT m.* FROM media_assets m JOIN invitations i ON m.invitation_id=i.id WHERE m.id=? AND i.owner_id=?',mm[1],actor);if(!m)fail(404,'Không tìm thấy ảnh.');return await mediaResponse(env,m,req)}
 const match=p.match(/^\/api\/admin\/invitations\/([a-f0-9-]+)(?:\/(publish|unpublish|archive|media|rsvps|moderate))?$/);if(!match)fail(404,'Không tìm thấy API.');let r=await owned(env,match[1],actor,isAdmin);const action=match[2];
 if(!action&&method==='GET')return json(await getDetail(env,r));
 if(r.status==='archived')fail(409,'Thiệp đã lưu trữ.');
 if(action==='moderate'&&method==='POST'){
 const b=await readJSON(req,1000);
 if(!UUID.test(b.id||'')||typeof b.visible!=='boolean')fail(400,'Thông tin không hợp lệ.');
 const result=await run(env,'UPDATE guestbook SET visible=? WHERE invitation_id=? AND id=?',Number(b.visible),r.id,b.id);
 if(!result.meta.changes)fail(404,'Không tìm thấy lời chúc.');
 return json({ok:true})
 }
 if(!action&&method==='PUT'){const b=await readJSON(req);if(b.version!==r.version)fail(409,'Bản nháp đã thay đổi. Tải lại trước khi lưu.');const refs=await all(env,'SELECT id,content_type FROM media_assets WHERE invitation_id=?',r.id),ids=new Set(refs.filter(x=>x.content_type!=='audio/mpeg').map(x=>x.id));if(b.templateKey!==undefined&&!Object.hasOwn(TEMPLATES,b.templateKey))fail(400,'Mẫu không hợp lệ.');const t=Object.hasOwn(TEMPLATES,b.templateKey)?TEMPLATES[b.templateKey]:TEMPLATES[r.template_key];if(t.kind!==TEMPLATES[r.template_key].kind)fail(400,'Chỉ đổi mẫu cùng loại sự kiện.');const newKey=Object.hasOwn(TEMPLATES,b.templateKey)?b.templateKey:r.template_key;const c=clean(b.config,t,ids);
 const music=b.config.music??'auto';
 if(!['auto','off','loi-hen','bien','vui','tra'].includes(music)&&!refs.some(x=>x.content_type==='audio/mpeg'&&music==='media:'+x.id))fail(400,'Nhạc không thuộc thiệp này.');
 c.music=music;const customer=isAdmin?str(b.customerLabel,100,'tên khách hàng',true):c.title,exp=isAdmin?expiry(b.expires):r.draft_expires;const u=await run(env,'UPDATE invitations SET draft_json=?,customer_label=?,draft_expires=?,template_key=?,version=version+1,updated_at=? WHERE id=? AND owner_id=? AND version=?',JSON.stringify(c),customer,exp,newKey,now(),r.id,r.owner_id,b.version);if(!u.meta.changes)fail(409,'Bản nháp đã thay đổi.');await audit(env,r.id,actor,'save');return json(await getDetail(env,await owned(env,r.id,actor,isAdmin)))}
 if(action==='media'&&method==='POST'){const song=url.searchParams.get('kind')==='music',limit=song?8500000:3200000;
 const count=await one(env,"SELECT COUNT(*) AS n FROM media_assets WHERE invitation_id=? AND (content_type='audio/mpeg')=?",r.id,Number(song));
 if(count.n>=(song?7:60))fail(409,song?'Tối đa 7 bản nhạc mỗi thiệp.':'Tối đa 60 ảnh mỗi thiệp.');if(Number(req.headers.get('Content-Length'))>limit)fail(413,'Tệp quá lớn.');let b;try{const data=await boundedBody(req,limit);b=await new Response(data,{headers:{'Content-Type':req.headers.get('Content-Type')||''}}).formData()}catch(e){if(e.status)throw e;fail(400,'Dữ liệu tệp không hợp lệ.')}const f=b.get('file');if(b.get('rights')!=='yes')fail(400,'Cần xác nhận quyền sử dụng tệp.');if(!f||typeof f.arrayBuffer!=='function'||f.size>(song?8:3)*1024*1024||!f.size)fail(400,song?'MP3 tối đa 8 MB.':'Ảnh tối đa 3 MB.');const data=await f.arrayBuffer(),type=song?mp3(data):mime(data);if(song&&(!type||f.type!==type))fail(415,"Cần tệp MP3 hợp lệ.");if(!type||f.type!==type)fail(415,'Chỉ hỗ trợ JPG, PNG, WebP.');const id=uuid(),key='invitation/'+r.id+'/'+id;await env.BUCKET.put(key,data,{httpMetadata:{contentType:type}});try{await run(env,'INSERT INTO media_assets VALUES (?,?,?,?,?,?,1,?)',id,r.id,key,type,data.byteLength,str(f.name.slice(0,120),120,'tên ảnh'),now())}catch(e){await env.BUCKET.delete(key);throw e}return json({id,label:f.name,ref:'media:'+id},201)}
 if(['publish','unpublish','archive'].includes(action)&&method==='POST'){const b=await readJSON(req);if(b.version!==r.version)fail(409,'Bản nháp đã thay đổi. Tải lại.');let sql,args;if(action==='publish'){if(new Date(r.draft_expires+'T23:59:59+07:00')<=new Date())fail(400,'Ngày hết hạn phải ở tương lai.');sql="UPDATE invitations SET live_json=draft_json,live_expires=draft_expires,status='published',published_at=?,updated_at=?,version=version+1 WHERE id=? AND owner_id=? AND version=?";args=[now(),now(),r.id,r.owner_id,r.version]}else{sql='UPDATE invitations SET status=?,updated_at=?,version=version+1 WHERE id=? AND owner_id=? AND version=?';args=[action==='archive'?'archived':'hidden',now(),r.id,r.owner_id,r.version]}const u=await run(env,sql,...args);if(!u.meta.changes)fail(409,'Bản nháp đã thay đổi.');await audit(env,r.id,actor,action);return json(await getDetail(env,await owned(env,r.id,actor,isAdmin)))}
 fail(405,'Phương thức không hỗ trợ.')
}
async function rsvp(req,env,url,slug){sameOrigin(req,url);const r=await live(env,slug);if(JSON.parse(r.live_json).features?.rsvp===false)fail(403,'Đã đóng xác nhận.');const b=await readJSON(req,5000),guest=str(b.guest,80,'tên khách',true),wish=str(b.wish??'',500,'lời chúc');if(!UUID.test(b.requestKey??'')||b.consent!==true||typeof b.attending!=='boolean'||!Number.isInteger(b.party)||(b.attending?b.party<1||b.party>5:b.party!==0))fail(400,'Kiểm tra thông tin xác nhận.');const old=await one(env,'SELECT id FROM rsvps WHERE invitation_id=? AND request_key=?',r.id,b.requestKey);if(old)return json({ok:true});const minute=Math.floor(Date.now()/60000);const lim=await one(env,'INSERT INTO rsvp_limits VALUES (?,?,1) ON CONFLICT(invitation_id,minute) DO UPDATE SET count=count+1 RETURNING count',r.id,minute);if(lim.count>30)fail(429,'Quá nhiều phản hồi. Vui lòng thử lại sau.');await run(env,'INSERT OR IGNORE INTO rsvps VALUES (?,?,?,?,?,?,?,?,?)',uuid(),r.id,b.requestKey,guest,b.attending?1:0,b.party,wish,'2026-12-v1',now());return json({ok:true},201)}
export default {async fetch(req,env){const url=new URL(req.url),p=url.pathname,actor=owner(req,env),user=identity(req);try{
 if(p==='/api/member')return await memberAPI(req,env,url,user);
 const customerPage=['/account','/orders','/studio','/studio.html','/create'].includes(p);
 if(user&&(customerPage||p.startsWith('/api/customer/')||p.startsWith('/preview/'))){
  const {row,signedIn}=await memberState(req,env,user);
  if(row&&!signedIn){
   if(customerPage)return Response.redirect(new URL('/login?next='+encodeURIComponent(p+url.search),url),302);
   fail(403,'Vui lòng đăng nhập lại.')
  }
 }
 if(p==='/login'||p==='/register')return assetResponse('/access.html',url.origin);
 if(p==='/access.js')return assetResponse(p);
 if(p==='/admin'||p==='/admin.html'){if(!actor){if(!req.headers.get('oai-authenticated-user-id'))return Response.redirect(new URL('/signin-with-chatgpt?return_to=/admin',url),302);return page('Không có quyền','Trang quản trị chỉ dành cho chủ sở hữu.',403)}return assetResponse('/admin.html',url.origin)}
 if(p==='/orders'||p==='/account'){if(!user)return Response.redirect(new URL('/signin-with-chatgpt?return_to='+encodeURIComponent(p),url),302);return assetResponse('/commerce.html',url.origin)}
 if(p==='/admin/orders'){if(!actor)return page('Không có quyền','Chỉ quản trị viên được phép xem.',403);return assetResponse('/commerce.html',url.origin)}
 if(p==='/studio'||p==='/studio.html'||p==='/create'){if(!user){const to=p+url.search;return Response.redirect(new URL('/signin-with-chatgpt?return_to='+encodeURIComponent(to),url),302)}return assetResponse('/studio.html',url.origin)}
 if(p.startsWith('/api/admin/')){if(!actor)fail(403,'Không có quyền quản trị.');return await adminAPI(req,env,url,actor,p,true)}
 if(p.startsWith('/api/customer/')){if(!user)fail(403,'Vui lòng đăng nhập để tạo và chỉnh sửa thiệp.');return await adminAPI(req,env,url,user,p.replace('/api/customer/','/api/admin/'),false)}
 if(p.startsWith('/preview/')){if(!user)fail(403,'Không có quyền xem bản nháp.');const adminView=!!actor&&url.searchParams.get('from')==='admin';return renderInvitation(await owned(env,p.slice(9),user,adminView),url.origin,true,adminView)}
 if(p.startsWith('/w/')&&req.method==='GET')return renderInvitation(await live(env,p.slice(3)),url.origin,false);
 const mm=p.match(/^\/m\/([a-f0-9-]+)\/([a-f0-9-]+)$/);if(mm&&req.method==='GET'){const r=await live(env,mm[1]),c=JSON.parse(r.live_json),refs=[c.music,c.qrGroom,c.qrBride,c.cover,c.coverMobile,c.portrait,...c.album,...c.scenes.map(s=>s.image)];if(!refs.includes('media:'+mm[2]))fail(404,'Ảnh không có trong bản xuất bản.');const m=await one(env,'SELECT * FROM media_assets WHERE id=? AND invitation_id=?',mm[2],r.id);if(!m)fail(404,'Không tìm thấy ảnh.');return await mediaResponse(env,m,req)}
 if(p.startsWith('/api/book/')&&['GET','POST'].includes(req.method)){
 const r=await live(env,p.slice(10));if(!JSON.parse(r.live_json).features?.guestbook)fail(403,'Sổ lưu bút đang đóng.');
 if(req.method==='GET')return json(await all(env,'SELECT guest,message FROM guestbook WHERE invitation_id=? AND visible=1 ORDER BY created_at DESC LIMIT 100',r.id));
 sameOrigin(req,url);const b=await readJSON(req,5000),guest=str(b.guest,80,'tên',true),msg=str(b.message,500,'lời chúc',true);
 if(b.consent!==true||!UUID.test(b.requestKey||''))fail(400,'Vui lòng xác nhận quyền hiển thị lời chúc.');
 const recent=await one(env,'SELECT count(*) AS total FROM guestbook WHERE invitation_id=? AND created_at>?',r.id,new Date(Date.now()-60000).toISOString());
 if(recent.total>=20)fail(429,'Vui lòng thử lại sau một phút.');
 await run(env,'INSERT OR IGNORE INTO guestbook VALUES (?,?,?,?,?,0,?)',uuid(),r.id,b.requestKey,guest,msg,now());return json({ok:true});
 }
 if(p.startsWith('/api/rsvp/')&&req.method==='POST')return await rsvp(req,env,url,p.slice(10));
 if(req.method!=='GET'&&req.method!=='HEAD')fail(405,'Phương thức không hỗ trợ.');
 if(p==='/'||p==='/index.html')return assetResponse('/index.html',url.origin);
 if(p==='/invitation.html')return assetResponse(p,url.origin);
 if(['/assets/loi-hen.mp3','/assets/bien.mp3','/assets/vui.mp3','/assets/tra.mp3'].includes(p)){
 return streamScore(req,bytes(asset(p).data));
 }
 if(p==='/styles.css'||p==='/main.js'||p==='/data.js'||p==='/admin.css'||p==='/admin.js'||p==='/commerce.js'||p==='/commerce.css'||p==='/studio.css'||p.startsWith('/assets/')||p.startsWith('/fonts/'))return assetResponse(p);
 fail(404,'Không tìm thấy trang.');
 }catch(e){if(!e.status)console.error('Worker error:',e.message);const status=e.status||500;return p.startsWith('/api/')?json({error:e.status?e.message:'Không thể hoàn thành yêu cầu. Vui lòng thử lại.'},status):page(status===403?'Không có quyền':status===404?'Thiệp chưa sẵn sàng':'Không thể mở trang',status===404?'Đường dẫn không tồn tại, đã ẩn hoặc hết hạn.':status===403?'Vui lòng đăng nhập đúng tài khoản.':'Vui lòng thử lại sau.',status)}
}};

// Check three consecutive MPEG Layer III frame boundaries after any ID3v2 tag.
function mp3(data){
 const a=new Uint8Array(data);
 let pos=0;
 if(a[0]===73&&a[1]===68&&a[2]===51)pos=10+a[6]*2097152+a[7]*16384+a[8]*128+a[9];
 for(let i=0;i<3;i++){
  const b=a[pos+1],c=a[pos+2],version=b>>3&3;
  if(a[pos]!==255||(b&230)!==226||version===1)return null;
  const bitrate=(version===3?[0,32,40,48,56,64,80,96,112,128,160,192,224,256,320]:[0,8,16,24,32,40,48,56,64,80,96,112,128,144,160])[c>>4];
  const rate=[44100,48000,32000][c>>2&3]/(version===3?1:version===2?2:4);
  if(!rate||!bitrate)return null;
  pos+=Math.floor((version===3?144000:72000)*bitrate/rate)+(c>>1&1);
  if(pos>a.length)return null;
 }
 return 'audio/mpeg'
}
function streamScore(req,audio){
 const size=audio.length,headers={'Content-Type':'audio/mpeg','Accept-Ranges':'bytes','Cache-Control':'private,no-store'};
 const range=req.headers.get('Range')?.match(/^bytes=(\d+)-(\d*)$/);
 const start=range?Number(range[1]):0,end=range?.[2]?Math.min(size-1,Number(range[2])):size-1;
 if(start>end)return response(null,416,{'Content-Range':'bytes */'+size});
 if(range)headers['Content-Range']='bytes '+start+'-'+end+'/'+size;
 headers['Content-Length']=String(end-start+1);
 return response(req.method==='HEAD'?null:audio.subarray(start,end+1),range?206:200,headers)
}
