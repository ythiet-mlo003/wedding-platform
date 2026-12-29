'use strict';
const $=s=>document.querySelector(s), admin=location.pathname==='/admin/orders', account=location.pathname==='/account', prefix=admin?'/api/admin':'/api/customer';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>new Intl.NumberFormat('vi-VN',{style:'currency',currency:'VND'}).format(n);
const date=v=>v?new Date(v.length===10?v+'T12:00:00+07:00':v).toLocaleDateString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'}):'—';
async function api(path,method='GET',data){const r=await fetch(prefix+path,{method,credentials:'same-origin',...(data===undefined?{}:{headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})});const b=await r.json();if(!r.ok)throw Error(b.error||'Không thể kết nối.');return b}
let orders=[],invs=[],plans={},busy=false;
function notice(s,error=false){$('#notice').hidden=false;$('#notice').classList.toggle('error',error);$('#notice').textContent=s;$('#notice').scrollIntoView({block:'nearest'})}
async function act(fn){if(busy)return;busy=true;document.querySelectorAll('button').forEach(b=>b.disabled=true);try{await fn()}catch(e){notice(e.message,true)}finally{busy=false;document.querySelectorAll('button').forEach(b=>b.disabled=false)}}
function render(){
 const labels={pending:'Đang chờ',paid_test:'Đơn thử cũ',active:'Đã kích hoạt',cancelled:'Đã hủy'};
 $('#orders').innerHTML=orders.length?orders.map(o=>'<article class="order-row"><div><strong>'+esc(invs.find(i=>i.id===o.invitationId)?.title||'Thiệp lưu trữ')+' · '+esc(plans[o.plan]?.name||o.plan)+'</strong><p>Mã '+esc(o.id.slice(0,8))+' · '+esc(date(o.createdAt))+(o.expires?' · Hạn '+esc(date(o.expires)):'')+'</p></div><div><b>'+money(o.price)+'</b><p class="test-'+(o.status==='active'?'paid':'pending')+'">'+labels[o.status]+'</p></div><div class="order-actions">'+(o.status==='pending'?(admin?'<button class="button primary mini" data-activate="'+esc(o.id)+'">Duyệt và kích hoạt</button>':'')+'<button class="button secondary mini" data-cancel="'+esc(o.id)+'">Hủy đơn</button>':'')+'</div></article>').join(''):'<p class="empty-msg">Chưa có đơn hàng.</p>';
 document.querySelectorAll('[data-activate]').forEach(b=>b.onclick=()=>{if(confirm('Kích hoạt gói này và cập nhật hạn thiệp? Thao tác này không thu tiền.'))act(async()=>{await api('/orders/'+b.dataset.activate+'/activate','POST',{});notice('Đã kích hoạt gói. Hạn thiệp được cập nhật.');await refresh()})});
 document.querySelectorAll('[data-cancel]').forEach(b=>b.onclick=()=>{if(confirm('Hủy đơn đang chờ?'))act(async()=>{await api('/orders/'+b.dataset.cancel+'/cancel','POST',{});notice('Đã hủy đơn.');await refresh()})});
 if(admin){const paid=orders.filter(o=>o.status==='active');$('#metrics').hidden=false;$('#metrics').innerHTML='<div class="plan-card"><p>Đơn đã tạo</p><strong>'+orders.length+'</strong></div><div class="plan-card"><p>Đơn đã kích hoạt</p><strong>'+paid.length+'</strong></div><div class="plan-card"><p>Giá niêm yết của các gói đã kích hoạt</p><strong>'+money(paid.reduce((s,o)=>s+o.price,0))+'</strong></div>'}
}
async function refresh(){[orders,invs]=await Promise.all([api('/orders'),api('/invitations')]);const eligible=invs.filter(i=>i.status!=='archived');const selected=$('#invitation-select').value||new URLSearchParams(location.search).get('invitation');$('#invitation-select').innerHTML=eligible.length?eligible.map(i=>'<option value="'+esc(i.id)+'">'+esc(i.title)+'</option>').join(''):'<option value="">Chưa có thiệp</option>';if(eligible.some(i=>i.id===selected))$('#invitation-select').value=selected;render()}
(async()=>{try{
 if(account){$('#account-panel').hidden=false;const p=await api('/account');$('#name').value=p.displayName;
 if(p.auth==='Thanh Mai'){
  const logout=$('#profile-form a');
  logout.href='/login';
  logout.onclick=e=>{e.preventDefault();act(async()=>{
   const r=await fetch('/api/member',{method:'POST',headers:{'Content-Type':'application/json'},body:'{"action":"logout"}'});
   if(!r.ok)throw Error('Đăng xuất chưa thành công.');
   location.replace('/login')
  })}
 }else $('#account-panel .intro').insertAdjacentHTML('beforeend',' <a href="/register">Tạo mật khẩu Thanh Mai</a>');
 $('#profile-form').onsubmit=e=>{e.preventDefault();act(async()=>{await api('/account','PUT',{displayName:$('#name').value});notice('Đã lưu thông tin tài khoản.')})};return}
 $('#orders-panel').hidden=false;const d=await api('/plans');plans=d.plans;
 $('#plans').innerHTML=Object.entries(plans).map(([k,p])=>'<article class="plan-card"><h3>'+esc(p.name)+'</h3><strong>'+money(p.price)+'</strong><p>Hạn dùng tối thiểu '+p.days+' ngày</p><button data-plan="'+k+'" class="button primary">Gửi yêu cầu</button></article>').join('');
 document.querySelectorAll('[data-plan]').forEach(b=>b.onclick=()=>act(async()=>{const id=$('#invitation-select').value;if(!id)throw Error('Tạo thiệp trước khi chọn gói.');await api('/orders','POST',{invitationId:id,plan:b.dataset.plan,requestKey:crypto.randomUUID()});notice('Đã gửi yêu cầu. Vui lòng chờ nhà hàng duyệt.');await refresh()}));
 if(admin){$('#order-title').textContent='Quản trị kinh doanh';$('#create-order').hidden=true;$('#back').href='/admin';$('#back').textContent='Quản trị thiệp';$('#studio-link').href='/admin';$('#studio-link').textContent='Quản trị';$('#accounts-panel').hidden=false;const a=await api('/accounts');$('#accounts').innerHTML=a.length?a.map((u,i)=>'<article class="order-row"><div><strong>'+esc(u.displayName||'Khách hàng '+(i+1))+'</strong><p>Cập nhật '+esc(date(u.updatedAt))+'</p></div><b>'+u.invitations+' thiệp</b></article>').join(''):'<p class="empty-msg">Chưa có khách hàng.</p>'}
 await refresh()
 }catch(e){notice(e.message,true)}})();
