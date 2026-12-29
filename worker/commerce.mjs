const PLANS={basic:{name:'Basic',price:99000,days:180},premium:{name:'Premium',price:199000,days:365},cinematic:{name:'Cinematic',price:399000,days:730}};
const orderPublic=r=>({id:r.id,invitationId:r.invitation_id,ownerId:r.owner_id,plan:r.plan,price:r.price,days:r.days,status:r.status,createdAt:r.created_at,confirmedAt:r.confirmed_at,expires:r.activation_expires});
async function commerce(req,env,url,actor,p,isAdmin){
 const method=req.method;if(method!=='GET')sameOrigin(req,url);
 if(p==='/api/admin/plans'&&method==='GET')return json({mode:'manual',plans:PLANS});
 if(p==='/api/admin/account'&&method==='GET'){const profile=await one(env,'SELECT display_name FROM customer_profiles WHERE owner_id=?',actor);return json({displayName:profile?.display_name||'',auth:(await one(env,'SELECT username FROM member_access WHERE owner_id=?',actor))?'Thanh Mai':'ChatGPT',admin:isAdmin})}
 if(p==='/api/admin/account'&&method==='PUT'){const b=await readJSON(req,4000),name=str(b.displayName,80,'tên hiển thị',true);await run(env,'INSERT INTO customer_profiles VALUES (?,?,?,?) ON CONFLICT(owner_id) DO UPDATE SET display_name=excluded.display_name,updated_at=excluded.updated_at',actor,name,now(),now());return json({displayName:name,auth:(await one(env,'SELECT username FROM member_access WHERE owner_id=?',actor))?'Thanh Mai':'ChatGPT',admin:isAdmin})}
 if(p==='/api/admin/accounts'&&method==='GET'&&isAdmin){const rows=await all(env,'SELECT i.owner_id AS id, COALESCE(p.display_name,\'\') AS displayName, COUNT(*) AS invitations, MAX(i.updated_at) AS updatedAt FROM invitations i LEFT JOIN customer_profiles p ON p.owner_id=i.owner_id GROUP BY i.owner_id ORDER BY updatedAt DESC LIMIT 500');return json(rows)}
 if(p==='/api/admin/orders'&&method==='GET'){const rows=isAdmin?await all(env,'SELECT * FROM orders ORDER BY created_at DESC LIMIT 500'):await all(env,'SELECT * FROM orders WHERE owner_id=? ORDER BY created_at DESC LIMIT 100',actor);return json(rows.map(orderPublic))}
 if(p==='/api/admin/orders'&&method==='POST'){
  const b=await readJSON(req,5000);if(!Object.hasOwn(PLANS,b.plan)||!UUID.test(b.requestKey??''))fail(400,'Gói hoặc mã yêu cầu không hợp lệ.');
  const inv=await owned(env,b.invitationId,actor,isAdmin);if(inv.status==='archived')fail(409,'Thiệp đang lưu trữ.');
  const old=await one(env,'SELECT * FROM orders WHERE owner_id=? AND request_key=?',inv.owner_id,b.requestKey);if(old){if(old.invitation_id!==inv.id||old.plan!==b.plan)fail(409,'Mã yêu cầu đã dùng.');return json(orderPublic(old))}
  const pending=await one(env,"SELECT id FROM orders WHERE invitation_id=? AND status='pending'",inv.id);if(pending)fail(409,'Thiệp đã có đơn chờ xử lý. Hủy hoặc hoàn tất đơn trước.');
  const n=await one(env,'SELECT COUNT(*) AS n FROM orders WHERE owner_id=?',inv.owner_id);if(n.n>=100)fail(409,'Đã đạt giới hạn đơn.');
  const id=uuid(),plan=PLANS[b.plan];try{await run(env,'INSERT INTO orders (id,invitation_id,owner_id,plan,price,days,status,created_at,request_key) VALUES (?,?,?,?,?,?,\'pending\',?,?)',id,inv.id,inv.owner_id,b.plan,plan.price,plan.days,now(),b.requestKey)}catch(e){const retry=await one(env,'SELECT * FROM orders WHERE owner_id=? AND request_key=?',inv.owner_id,b.requestKey);if(retry&&retry.invitation_id===inv.id&&retry.plan===b.plan)return json(orderPublic(retry));fail(409,'Không thể tạo đơn. Kiểm tra đơn đang chờ.')}
  return json(orderPublic(await one(env,'SELECT * FROM orders WHERE id=?',id)),201)
 }
 const m=p.match(/^\/api\/admin\/orders\/([a-f0-9-]+)\/(activate|cancel)$/);
 if(m&&method==='POST'){
  const o=isAdmin?await one(env,'SELECT * FROM orders WHERE id=?',m[1]):await one(env,'SELECT * FROM orders WHERE id=? AND owner_id=?',m[1],actor);if(!o)fail(404,'Không tìm thấy đơn.');
  const action=m[2];if(action==='cancel'){if(o.status==='cancelled')return json(orderPublic(o));if(o.status!=='pending')fail(409,'Đơn đã hoàn tất.');await run(env,"UPDATE orders SET status='cancelled' WHERE id=? AND status='pending'",o.id);return json(orderPublic(await one(env,'SELECT * FROM orders WHERE id=?',o.id)))}
  if(!isAdmin)fail(403,'Chỉ quản trị viên được kích hoạt.');if(o.status==='active')return json(orderPublic(o));if(o.status!=='pending')fail(409,'Đơn không còn chờ duyệt.');
  const inv=await owned(env,o.invitation_id,actor,isAdmin);if(inv.status==='archived')fail(409,'Thiệp đang lưu trữ.');
  const exp=new Date(Date.now()+o.days*86400000).toISOString().slice(0,10),stamp=now();
  // D1 batch is transactional. Update entitlement only when the same order is pending;
  // version increment prevents an editor from overwriting activation with a stale draft.
  await env.DB.batch([
   query(env,"UPDATE invitations SET draft_expires=MAX(draft_expires,?),live_expires=CASE WHEN status='published' THEN MAX(COALESCE(live_expires,?),?) ELSE live_expires END,version=version+1,updated_at=? WHERE id=? AND status!='archived' AND EXISTS (SELECT 1 FROM orders WHERE id=? AND status='pending')",exp,exp,exp,stamp,inv.id,o.id),
   query(env,"UPDATE orders SET status='active',confirmed_at=?,activation_expires=(SELECT draft_expires FROM invitations WHERE id=?) WHERE id=? AND status='pending' AND EXISTS (SELECT 1 FROM invitations WHERE id=? AND status!='archived')",stamp,inv.id,o.id,inv.id)
  ]);
  const result=await one(env,'SELECT * FROM orders WHERE id=?',o.id);if(result.status!=='active')fail(409,'Đơn không thể kích hoạt.');return json(orderPublic(result))
 }
 fail(404,'Không tìm thấy chức năng.')
}
