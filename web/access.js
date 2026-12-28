const find=s=>document.querySelector(s),register=location.pathname==='/register',next=find('#next'),form=find('form'),message=find('#message'),other=find('#other');
function link(label,url){next.textContent=label;next.href=url;next.hidden=false}
function studio(name){form.hidden=true;find('h1').textContent='Chào '+name;message.textContent='Bạn đã đăng nhập bằng ChatGPT.';link('Vào Thiệp của tôi','/studio');other.href='/account';other.textContent='Quản lý hồ sơ'}
async function start(){
 find('h1').textContent=register?'Đăng ký':'Đăng nhập';
 if(register){other.href='/login';other.textContent='Đã có tài khoản? Đăng nhập'}
 const r=await fetch('/api/customer/account');
 if(r.status===403){message.textContent='Dùng tài khoản ChatGPT được cấp quyền trên website riêng tư này.';link('Tiếp tục với ChatGPT','/signin-with-chatgpt?return_to='+encodeURIComponent(location.pathname));return}
 if(!r.ok)throw Error();
 const profile=await r.json();
 if(profile.displayName)return studio(profile.displayName);
 if(!register){message.textContent='Đã xác thực qua ChatGPT. Bạn có thể tiếp tục với tài khoản này hoặc đăng ký tên hiển thị.';link('Tiếp tục vào Thanh Mai','/studio');return}
 message.textContent='Tạo hồ sơ gắn với tài khoản ChatGPT đang đăng nhập. Bạn không cần thêm mật khẩu.';
 form.hidden=false;
}
form.onsubmit=async e=>{
 e.preventDefault();const submit=find('button');submit.disabled=true;
 try{const displayName=find('input').value.trim();
 if(!displayName){message.textContent='Hãy nhập tên hiển thị.';return}
 const res=await fetch('/api/customer/account',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({displayName})});
 if(!res.ok)throw Error();studio(displayName)
 }catch{message.textContent='Không thể lưu hồ sơ. Vui lòng thử lại.'}finally{submit.disabled=false}
};
start().catch(()=>message.textContent='Không thể kiểm tra phiên đăng nhập. Vui lòng tải lại trang.');
