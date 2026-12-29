const find=s=>document.querySelector(s),register=location.pathname==='/register',next=find('#next'),form=find('form'),message=find('#message');
const target=new URLSearchParams(location.search).get('next')||'';
const destination=/^\/(studio|create|account|orders)(\?|$)/.test(target)?target:'/studio';
const action=register?'Đăng ký':'Đăng nhập';
find('h1').textContent=register?'Tạo tài khoản':'Chào bạn trở lại';
find('button').textContent=action;
for(const a of document.querySelectorAll('.switch a')){
 if(a.pathname===location.pathname)a.setAttribute('aria-current','page');
 a.search='?next='+encodeURIComponent(destination)
}
function link(label,url){next.textContent=label;next.href=url;next.hidden=false}
async function start(){
 const r=await fetch('/api/member');
 if(r.status===403){message.textContent='Website riêng tư. Hãy tiếp tục bằng tài khoản được cấp quyền.';link('Tiếp tục với ChatGPT','/signin-with-chatgpt?return_to='+encodeURIComponent(location.pathname+location.search));return}
 if(!r.ok)throw Error();
 const {registered,signedIn}=await r.json();
 if(signedIn)return location.replace(destination==='/studio'?'/account':destination);
 if(registered&&register){message.textContent='Hồ sơ đã có tài khoản.';link('Đăng nhập',find('.switch a').href);return}
 for(const id of ['display','repeat']){
  const label=find('#'+id),input=label.querySelector('input');
  label.hidden=input.disabled=!register;input.required=register
 }
 if(register)form.elements.password.autocomplete='new-password';
 form.hidden=false;
 message.textContent=register?'Dùng 4–40 chữ cái không dấu, số, dấu chấm, gạch dưới hoặc gạch ngang cho tên đăng nhập. Tài khoản gắn với hồ sơ ChatGPT hiện tại.':'';
 if(!registered&&!register){message.textContent='Bạn chưa tạo mật khẩu Thanh Mai. Đăng ký để bảo vệ thiệp hiện có hoặc tiếp tục bằng hồ sơ ChatGPT.';link('Tiếp tục với ChatGPT',destination)}
}
form.onsubmit=async e=>{
 e.preventDefault();
 const data=Object.fromEntries(new FormData(form));
 if(register&&data.password!==data.repeat){message.textContent='Mật khẩu nhập lại chưa khớp.';form.elements.repeat.focus();return}
 delete data.repeat;
 const submit=find('button');submit.disabled=true;message.textContent='Đang xử lý…';
 try{
  const res=await fetch('/api/member',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...data,action:register?'register':'login'})});
  if(!res.ok){message.textContent=(await res.json()).error;return}
  location.replace(destination)
 }catch{message.textContent='Không thể kết nối. Vui lòng thử lại.'}finally{submit.disabled=false}
};
start().catch(()=>message.textContent='Không thể kiểm tra tài khoản. Vui lòng tải lại trang.');
