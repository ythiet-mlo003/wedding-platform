// The private host identity remains mandatory. Enrollment locks the same owner ID,
// including existing invitations. A new login replaces the previous session.
const encode=value=>new TextEncoder().encode(value);
const hex=buffer=>Array.from(new Uint8Array(buffer),n=>n.toString(16).padStart(2,'0')).join('');
async function hashSession(token){return hex(await crypto.subtle.digest('SHA-256',encode(token)))}
async function passwordKey(password,salt){
 const key=await crypto.subtle.importKey('raw',encode(password),'PBKDF2',false,['deriveBits']);
 return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:encode(salt),iterations:600000},key,256));
}
function matchesKey(a,b){
 let diff=a.length^b.length;
 for(let i=0;i<a.length;i++)diff|=a.charCodeAt(i)^b.charCodeAt(i);
 return diff===0
}
async function memberState(req,env,id){
 const row=await one(env,'SELECT * FROM member_access WHERE owner_id=?',id);
 const token=req.headers.get('Cookie')?.match(/(?:^|;\s*)__Host-tm=([a-f0-9]{64})(?:;|$)/)?.[1];
 const signedIn=!!(token&&row?.session_hash&&row.expires>Date.now()&&matchesKey(await hashSession(token),row.session_hash));
 return {row,signedIn}
}
async function memberAPI(req,env,url,id){
 if(!id)fail(403,'Hãy truy cập bằng tài khoản được cấp quyền trên website riêng tư.');
 const {row,signedIn}=await memberState(req,env,id);
 if(req.method==='GET')return json({registered:!!row,signedIn});
 if(req.method!=='POST')fail(405,'Phương thức không hỗ trợ.');
 sameOrigin(req,url);
 const {action,username,password,displayName}=await readJSON(req,3000)||{};
 const finish=(token,seconds)=>response('{"ok":true}',200,{'Content-Type':'application/json','Set-Cookie':'__Host-tm='+token+'; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age='+seconds});
 if(action==='logout'){
  if(signedIn)await run(env,'UPDATE member_access SET session_hash=NULL,expires=0 WHERE owner_id=? AND session_hash=?',id,row.session_hash);
  return finish('',0)
 }
 const login=typeof username==='string'?username.trim().toLowerCase():'';
 if(!/^[a-z0-9._-]{4,40}$/.test(login)||typeof password!=='string'||password.length<10||password.length>128||!password.trim())fail(400,'Kiểm tra tên đăng nhập và mật khẩu (10–128 ký tự).');
 const token=hex(crypto.getRandomValues(new Uint8Array(32))),digest=await hashSession(token),duration=604800,expires=Date.now()+duration*1000;
 if(action==='register'){
  if(row)fail(409,'Hồ sơ đã có tài khoản. Hãy đăng nhập.');
  const name=str(displayName,80,'tên hiển thị',true),salt=uuid(),verifier=await passwordKey(password,salt);
  try{
   await env.DB.batch([
    query(env,'INSERT INTO member_access(owner_id,username,salt,verifier,session_hash,expires) VALUES (?,?,?,?,?,?)',id,login,salt,verifier,digest,expires),
    query(env,'INSERT INTO customer_profiles VALUES (?,?,?,?) ON CONFLICT(owner_id) DO UPDATE SET display_name=excluded.display_name,updated_at=excluded.updated_at',id,name,now(),now())
   ])
  }catch(error){if(/unique/i.test(error.message))fail(409,'Tên đăng nhập hoặc hồ sơ đã được sử dụng.');throw error}
 }else if(action==='login'){
  if(!row)fail(401,'Hồ sơ này chưa đăng ký. Hãy tạo tài khoản trước.');
  const time=Date.now(),start=time-600000;
  const limit=await one(env,'UPDATE member_access SET attempts=CASE WHEN window_start<? THEN 1 ELSE attempts+1 END,window_start=CASE WHEN window_start<? THEN ? ELSE window_start END WHERE owner_id=? RETURNING attempts',start,start,time,id);
  if(limit.attempts>8)fail(429,'Quá nhiều lần đăng nhập. Thử lại sau 10 phút.');
  if(!matchesKey(await passwordKey(password,row.salt),row.verifier)||row.username!==login)fail(401,'Tên đăng nhập hoặc mật khẩu chưa đúng.');
  await run(env,'UPDATE member_access SET session_hash=?,expires=?,attempts=0 WHERE owner_id=?',digest,expires,id)
 }else fail(400,'Yêu cầu không hợp lệ.');
 return finish(token,duration)
}
