"use strict";
const root=document.documentElement;
function imageFormat(img){
 if(!img?.naturalWidth)return;
 const wide=img.naturalWidth>img.naturalHeight*1.12;
 img.classList.toggle('is-wide',wide);
 const parent=img.closest('.story-shot,.folio,.first-layer,.gallery-item');
 if(parent)parent.classList.toggle('landscape-shot',wide);
}
document.addEventListener('load',e=>{if(e.target instanceof HTMLImageElement)imageFormat(e.target)},true);

const prefers=matchMedia("(prefers-reduced-motion: reduce)");
const phone=matchMedia("(max-width: 760px)");
const $=(s,p=document)=>p.querySelector(s), $$=(s,p=document)=>Array.from(p.querySelectorAll(s));
const clamp=(n,min=0,max=1)=>Math.max(min,Math.min(max,n));
const easing=(a,b,t)=>{let x=clamp((t-a)/(b-a));return x*x*(3-2*x)};
const theme=window.TM_THEME;
let state=theme?{...theme,album:[...theme.album],extra:[],motion:theme.motion||"cinematic"}:null;
let motionOverride=false,observer,frame=0,sceneElements=[],dots=[],objectUrls=[],coverUrl=null,openHandler=null;
const enableMotion=()=>!prefers.matches&&!motionOverride&&state?.motion!=="still";
const cinematic=()=>enableMotion()&&state?.motion==="cinematic";
function visibilityObserver(){
 if(observer)observer.disconnect();
 const active=enableMotion()&&"IntersectionObserver" in window;
 root.classList.toggle("reveal-live",active);
 if(!active){$$(".reveal").forEach(el=>el.classList.add("visible"));return}
 observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add("visible");observer.unobserve(e.target)}}),{threshold:.08,rootMargin:"0px 0px -2% 0px"});
 $$(".reveal:not(.visible)").forEach(el=>observer.observe(el));
}
function updateMotion(){
 root.classList.toggle("motion-live",!!cinematic());
 root.classList.toggle("motion-static",!cinematic());
 root.classList.toggle("motion-reduced",!enableMotion());
 const button=$("#motion-toggle");
 if(button){const disabled=prefers.matches;button.disabled=disabled;button.setAttribute("aria-pressed",String(!enableMotion()));button.setAttribute("aria-label",disabled?"Hệ thống đã giảm chuyển động":enableMotion()?"Giảm chuyển động":"Bật chuyển động");button.title=disabled?"Hệ thống đã giảm chuyển động":enableMotion()?"Giảm chuyển động":"Bật chuyển động";button.querySelector(".motion-text").textContent=enableMotion()?"Chuyển động":"Tĩnh"}
 if(button)button.querySelector(".motion-mobile").textContent=enableMotion()?"Hiệu ứng":"Đã giảm";
 if(!cinematic()){
  const hero=$(".hero-sequence");if(hero)hero.removeAttribute("style");
  sceneElements.forEach(el=>el.removeAttribute("style"));
  $$(".photo-frame,.custom-scene,.details-sequence").forEach(el=>{el.style.removeProperty("--float-y");el.style.removeProperty("--photo-scale")});
  $(".details-sequence")?.style.removeProperty("--detail-scale");
  $(".details-sequence")?.style.removeProperty("--detail-y")
 }
 visibilityObserver();schedule();
}
function schedule(){if(!frame)frame=requestAnimationFrame(tick)}
function progress(section,barHeight){const r=section.getBoundingClientRect();const stage=$(".sticky-scene",section);return clamp((barHeight-r.top)/Math.max(1,r.height-stage.offsetHeight))}
function tick(){
 frame=0;
 if(!state)return;
 const scrollTop=window.scrollY,docHeight=document.documentElement.scrollHeight-innerHeight;
 const bar=$(".scroll-progress i");if(bar)bar.style.transform="scaleX("+clamp(scrollTop/Math.max(1,docHeight))+")";
 if(!cinematic())return;
 const hero=$(".hero-sequence"),story=$(".story-sequence"),details=$(".details-sequence");
 const barHeight=$(".invite-bar").offsetHeight;const h=progress(hero,barHeight),s=story.hidden?0:progress(story,barHeight);
 const cross=easing(.28,.67,h),title=1-easing(.12,.43,h),second=easing(.46,.82,h);
 hero.style.setProperty("--travel",String(h));hero.style.setProperty("--hero-scale",String(1+h*.13));hero.style.setProperty("--hero-cross",String(cross));hero.style.setProperty("--hero-title",String(title));hero.style.setProperty("--hero-y",(-h*65)+"px");hero.style.setProperty("--second-scale",String(1.08-cross*.08));hero.style.setProperty("--hero-second",String(second));hero.style.setProperty("--second-y",((1-second)*30)+"px");
 // Each chapter has time to settle, then scrubs a soft blend into the next.
 const count=sceneElements.length,position=s*(count-1),active=Math.min(count-1,Math.round(position));
 sceneElements.forEach((el,i)=>{
 const diff=position-i,distance=Math.abs(diff),blend=1-easing(.22,.78,distance),effect=el.dataset.effect||"fade";
 let opacity=blend,transform="scale("+ (1+Math.min(.08,distance*.045))+")",clip="none";
 if(effect==="slide")transform="translateX("+(-diff*12)+"%) scale(1.03)";
 if(effect==="zoom")transform="scale("+(1+Math.min(.2,distance*.18))+")";
 if(effect==="wipe"){clip="inset(0 "+((1-blend)*100)+"% 0 0)";opacity=distance<1?1:0;transform="none"}
 if(effect==="static"){opacity=i===active?1:0;transform="none"}
 const v=easing(.15,1,distance),dir=diff<0?1:-1;
 if(effect!=='static'){
  const motion={
    TM01:'translateY('+dir*v*15+'%)',TM02:'rotate('+dir*v*7+'deg)',TM03:'translateY('+dir*v*38+'%)',
    TM04:'scale('+(1-v*.26)+')',TM05:'perspective(900px) rotateY('+dir*v*44+'deg)',
    TM06:'rotate('+dir*v*20+'deg) scale('+(1-v*.15)+')',TM07:'perspective(900px) rotateX('+dir*v*37+'deg)',
    TM08:'translateX('+dir*v*32+'%)',TM09:'perspective(800px) rotateY('+dir*v*63+'deg)',
    TM10:'scaleX('+(1-v*.12)+')',TM11:'translateY('+dir*v*23+'%) rotate('+dir*v*4+'deg)',
    TM12:'rotate('+dir*v*26+'deg)',TM13:'scale('+(1+v*.48)+')',TM14:'translate('+dir*v*17+'%,'+dir*v*22+'%)',
    TM15:'translateX('+dir*v*60+'%)',TM16:'translateY('+dir*v*51+'%) scale('+(1-v*.2)+')',TM17:'rotate('+dir*v*52+'deg) scale('+(1-v*.4)+')'
  }[state.code];
  if(motion)transform=motion+(transform==='none'?'':' '+transform);
 }
 el.style.opacity=String(opacity);el.style.transform=transform;el.style.clipPath=clip;el.style.zIndex=String(i===active?3:2);
 el.style.setProperty("--shot-y",(clamp(distance)*28)+"px");el.classList.toggle("current",i===active);dots[i]?.classList.toggle("active",i===active)
 });
 const detailRect=details.getBoundingClientRect(),detailProgress=clamp((innerHeight-detailRect.top)/(innerHeight+detailRect.height));
 if(detailRect.bottom>0&&detailRect.top<innerHeight){details.style.setProperty("--detail-scale",String(1+detailProgress*.08));details.style.setProperty("--detail-y",((1-detailProgress)*18-9)+"px")}
 // Only visible decorations move; no scroll interception or animated scroll-to loop.
 $$(".photo-frame[data-depth],.custom-scene").forEach(el=>{let rect=el.getBoundingClientRect();if(rect.bottom<0||rect.top>innerHeight)return;let factor=Number(el.dataset.depth||".10");el.style.setProperty("--float-y",clamp((rect.top+rect.height/2-innerHeight/2)*factor,-28,28)+"px");if(el.classList.contains("custom-scene"))el.style.setProperty("--photo-scale",String(1+clamp((innerHeight-rect.top)/(innerHeight+rect.height))*.10))});
}
function fmtDate(){const parts=state.date.split("-");return parts[2]+" · "+parts[1]+" · "+parts[0]}
function eventDate(){return new Date(state.date+"T"+state.time+":00+07:00")}
function fillCovers(){
 const template=Object.values(themes).find(item=>item.code===state.code);
 const current=state.coverMobile||state.cover;
 let mobile=current,desktop=current;
 if(template){
  const legacy=template.code==='TM01'?'assets/wedding-mobile.webp':template.cover;
  const path=current.replace(/^\//,'');
  // Existing default paths get the mobile export. Customer uploads keep their original references.
  if(path===legacy||path===template.coverMobile){
   mobile='/'+template.coverMobile;
   desktop='/'+legacy;
  }
 }
 const envelope=$('#envelope [data-image=coverMobile]');
 const hero=$('.first-layer [data-srcset=coverMobile]');
 envelope.src=phone.matches?mobile:desktop;
 hero.srcset=mobile;
}
function fillText(){
 const audio=$('#score'),music=state.music&&state.music!=='auto'?state.music:defaultSong(state.code);
 const src=music==='off'?'':music.startsWith('/')?music:'/assets/'+music+'.mp3';
 $('#music').hidden=!src;
 if(src!==(audio.dataset.src||'')){
  audio.dataset.src=src;
  audio.pause();
  if(audio.hasAttribute('src')){audio.removeAttribute('src');audio.load()}
 }
 document.body.dataset.type=state.typeStyle||'great-vibes';renderEvent();renderExtras();
 document.body.dataset.palette=state.palette||({wedding:"wine",birthday:"rose",house:"garden",baby:"sky"})[state.kind]||"wine";document.body.dataset.layout=state.layout||"cinema";
 document.body.dataset.theme=state.kind;
 const themeColor=$('meta[name="theme-color"]');
 if(themeColor)themeColor.content=getComputedStyle(document.body).getPropertyValue('--accent-dark').trim()||themeColor.content;
 document.title=state.title+" | "+state.name;
 if(state.serverMode){const f=state.features||{};$(".chapter-intro").hidden=f.story===false;$(".story-sequence").hidden=f.story===false;$(".gallery-section").hidden=f.gallery===false;$(".rsvp-section").hidden=f.rsvp===false;$(".countdown").hidden=f.countdown===false;$("#event-address").hidden=!state.address;
 const map=$("#map-link");map.hidden=true;map.removeAttribute("href");
 if(state.mapUrl){try{const u=new URL(state.mapUrl);if(u.protocol==="https:"&&!u.username&&!u.password&&(u.hostname==="maps.app.goo.gl"||u.hostname==="maps.google.com"||(u.hostname==="www.google.com"&&u.pathname.startsWith("/maps")))){map.href=u.href;map.hidden=false}}catch{}}
 }
 $$("[data-text]").forEach(el=>{const key=el.dataset.text;if(Object.hasOwn(state,key)&&typeof state[key]==="string")el.textContent=state[key].normalize("NFC")});
 $$("[data-date-display]").forEach(el=>el.textContent=fmtDate());
 const d=eventDate();const label=new Intl.DateTimeFormat("vi-VN",{dateStyle:"full",timeZone:"Asia/Ho_Chi_Minh"}).format(d);
 $$("[data-event-time]").forEach(el=>el.textContent=label+" · "+state.time);

 fillCovers();
 $$("[data-image]:not([data-image=coverMobile])").forEach(el=>{let key=el.dataset.image;if(state[key])el.src=state[key]});
 $$("[data-album-index]").forEach(el=>{let i=Number(el.dataset.albumIndex);el.src=state.album[i%state.album.length]});
}
function galleryItem(src,i){
 const b=document.createElement("button");
 b.type="button";b.className="gallery-item reveal";b.dataset.img=src;b.setAttribute("aria-label","Xem ảnh "+(i+1));
 const img=document.createElement("img");
 img.alt="Khoảnh khắc "+(i+1);img.loading="lazy";img.decoding="async";img.src=src;
 b.append(img);return b;
}
function buildScenes(){
 const shots=$("#story-shots"),ind=$("#scene-indicator");
 shots.replaceChildren();ind.replaceChildren();
 const content=state.scenes;
 content.forEach((s,i)=>{
  const article=document.createElement("article");article.className="story-shot";article.dataset.effect=s.effect||"fade";
  const img=document.createElement("img");img.alt="";img.loading="lazy";img.decoding="async";img.src=s.image;
  const copy=document.createElement("div");copy.className="shot-copy";
  const label=document.createElement("p");label.className="eyebrow";label.textContent=s.label;
  const heading=document.createElement("h2");heading.textContent=s.title;
  const desc=document.createElement("p");desc.textContent=s.text;
  copy.append(label,heading,desc);article.append(img,copy);shots.append(article);
  const dot=document.createElement("i");ind.append(dot);
 });
 sceneElements=$$(".story-shot",shots);$(".story-sequence").style.setProperty("--scene-length",String(1+Math.max(1,content.length-1)*.85));dots=$$("i",ind);sceneElements[0]?.classList.add("current");dots[0]?.classList.add("active");
 const gallery=$("#gallery-grid");gallery.replaceChildren(...[...state.album,...state.extra].map(galleryItem));
 const extra=$("#custom-scenes");extra.replaceChildren();
 state.extra.forEach((url,i)=>{const item=document.createElement("article");item.className="custom-scene reveal";item.dataset.depth=".10";const img=document.createElement("img");img.src=url;img.alt="Ảnh xem thử "+(i+1);img.loading="lazy";const text=document.createElement("h3");text.textContent="Khoảnh khắc của bạn";item.append(img,text);extra.append(item)});
 visibilityObserver();schedule();
}
function countdown(){
 const diff=Math.max(0,eventDate().getTime()-Date.now()),seconds=Math.floor(diff/1000);
 for(const [id,value] of Object.entries({days:Math.floor(seconds/86400),hours:Math.floor(seconds/3600)%24,minutes:Math.floor(seconds/60)%60,seconds:seconds%60})){document.getElementById(id).textContent=String(value).padStart(2,"0")}
 $("#event-past").hidden=diff>0||state.features?.countdown===false
}
function setupEnvelope(){
 const player=$('#player'),music=$('#music'),score=$('#score'),note=$('#play-note');
 let raf=0,last=0,y=0,ready=false,interrupted=false;
 const syncAudio=()=>{music.setAttribute('aria-label',score.paused?'Bật nhạc':'Tắt nhạc');music.setAttribute('aria-pressed',String(!score.paused));if(!score.paused)note.textContent=''};
 score.volume=.44;
 for(const event of ['play','pause','ended'])score.addEventListener(event,syncAudio);
 function play(){
  const src=score.dataset.src;
  if(!src)return;
  note.textContent='';
  if(score.getAttribute('src')!==src)score.setAttribute('src',src);
  else if(score.error)score.load();
  score.play().catch(error=>{
   if(error.name==='AbortError'||score.dataset.src!==src)return;
   syncAudio();
   music.setAttribute('aria-label','Bật lại nhạc');
   note.textContent='Chưa phát được nhạc. Chạm lại vào loa.';
  });
 }
 music.onclick=()=>score.paused?play():score.pause();
 function stop(){interrupted=true;cancelAnimationFrame(raf);raf=0;}
 function advance(t){
 const elapsed=last?Math.min(500,t-last):0;last=t;
 y+=elapsed*Math.max(36,Math.min(78,innerHeight/12))/1000;
 window.scrollTo({top:y,behavior:'instant'});
 if(scrollY+innerHeight>=document.documentElement.scrollHeight-2||document.hidden)return stop();
 raf=requestAnimationFrame(advance)
 }
 function start(){if(!ready||phone.matches)return;last=0;y=scrollY;if(y+innerHeight>=document.documentElement.scrollHeight-2)y=0;
 raf=requestAnimationFrame(advance)}
 document.addEventListener('keydown',e=>{if(ready&&!phone.matches&&e.code==='Space'&&!e.repeat&&[document.body,main].includes(e.target)){e.preventDefault();raf?stop():start()}});
 const interrupt=e=>{if(!player.contains(e.target))stop()};
 for(const evt of ['wheel','touchstart','pointerdown','focusin'])document.addEventListener(evt,e=>{if(e.target!==main)interrupt(e)},{passive:true});
 document.addEventListener('keydown',e=>{if(['ArrowDown','ArrowUp','PageDown','PageUp','Home','End','Escape','Tab'].includes(e.key))stop()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();score.pause()}});
 window.addEventListener('pagehide',()=>{stop();score.pause()});
 prefers.addEventListener?.('change',()=>{if(prefers.matches)stop()});
 phone.addEventListener?.('change',()=>{fillCovers();if(phone.matches)stop()});

 const envelope=$("#envelope"),main=$("#invitation-main");
 const immerse=()=>{document.body.classList.add('immersive');document.querySelector('.invite-bar').hidden=true;document.querySelector('.scroll-progress').hidden=true};

 if(state.features?.envelope===false||(state.serverMode==="preview"&&window.parent!==window)){immerse();envelope.hidden=true;ready=true;player.hidden=window.parent!==window;return}
 envelope.classList.add("active");main.inert=true;document.body.style.overflowY="hidden";
 let opened=false;
 function open(immediate=false){if(opened)return;opened=true;interrupted=false;immerse();if(!immediate)play();
 if(enableMotion()&&!immediate){
  const split=['TM10','TM03'].includes(state.code);
  if(split&&envelope.animate){
   const horizontal=state.code==='TM03';
   for(const side of [-1,1]){
    const panel=envelope.cloneNode(true);
    panel.removeAttribute('id');panel.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));
    panel.inert=true;panel.setAttribute('aria-hidden','true');panel.classList.add('cut-panel');
    panel.style.clipPath=horizontal?(side<0?'inset(0 0 50% 0)':'inset(50% 0 0 0)'):(side<0?'inset(0 50% 0 0)':'inset(0 0 0 50%)');
    envelope.after(panel);panel.scrollTop=envelope.scrollTop;
    panel.animate([{transform:'none'},{transform:'translate'+(horizontal?'Y':'X')+'('+side*56+'%)'}],{duration:1150,easing:'cubic-bezier(.72,0,.18,1)',fill:'forwards'}).onfinish=()=>panel.remove();
   }
   envelope.style.visibility='hidden';
  }else envelope.classList.add('opening')
 }
 setTimeout(()=>{envelope.classList.remove("active");envelope.hidden=true;main.inert=false;document.body.style.overflowY="";main.tabIndex=-1;main.focus({preventScroll:true});window.scrollTo({top:0,behavior:"instant"});updateMotion();ready=true;player.hidden=false;if(!immediate&&!interrupted&&enableMotion())start()},!immediate&&enableMotion()?1200:0)}
 openHandler=open;
 $("#open-invite").addEventListener("click",()=>open());
 $("#open-button").addEventListener("click",()=>open());
 $("#skip-envelope").addEventListener("click",()=>open(true));
 document.addEventListener("keydown",e=>{if(e.key==="Escape"&&envelope.classList.contains("active")&&!$("#editor")?.open)open(true)})
}
function setupFormViewport(){
 const forms=[$('#rsvp-form'),$('#book-form')];
 const viewport=window.visualViewport;
 let fullHeight=innerHeight,previousWidth=innerWidth,pending=0,ensureFocus=false;
 function update(){
  pending=0;
  const active=document.activeElement;
  const form=forms.find(item=>item.contains(active)&&active.matches('input:not([type=checkbox],[type=radio]),textarea,select'));
  if(Math.abs(previousWidth-innerWidth)>24){fullHeight=innerHeight;previousWidth=innerWidth}
  if(!form)fullHeight=innerHeight;
  else fullHeight=Math.max(fullHeight,innerHeight);
  const top=viewport?.offsetTop||0;
  const height=viewport?.height||innerHeight;
  const bottom=top+height;
  const keyboard=phone.matches&&form&&(viewport?.scale||1)<=1.01&&fullHeight-height>105;
  forms.forEach(item=>item.toggleAttribute('data-keyboard',Boolean(keyboard&&item===form)));
  root.style.setProperty('--keyboard-inset',keyboard?Math.max(0,innerHeight-bottom)+'px':'0px');
  if(keyboard&&ensureFocus){
   const field=active.getBoundingClientRect();
   const submit=$('button[type=submit]',form);
   const upper=top+14;
   const lower=bottom-(submit?.offsetHeight||44)-22;
   const delta=field.top<upper?field.top-upper:field.bottom>lower?field.bottom-lower:0;
   if(delta)window.scrollBy({top:delta,behavior:'instant'});
  }
  ensureFocus=false;
 }
 function schedule(keepField=false){
  ensureFocus ||= keepField;
  if(!pending)pending=requestAnimationFrame(update);
 }
 for(const form of forms){
  form.addEventListener('focusin',()=>schedule(true));
  form.addEventListener('focusout',()=>schedule());
 }
 viewport?.addEventListener('resize',()=>schedule(true),{passive:true});
 viewport?.addEventListener('scroll',()=>schedule(),{passive:true});
 window.addEventListener('resize',()=>schedule(true),{passive:true});
}
function showMobileFormResult(result,outcome){
 if(!phone.matches)return;
 result.dataset.result=outcome;
 result.tabIndex=-1;
 result.focus({preventScroll:true});
 requestAnimationFrame(()=>result.scrollIntoView({block:'center',behavior:'instant'}));
}
function setupRSVP(){
 const form=$("#rsvp-form"),party=$("#party"),result=$("#rsvp-result"),name=$("#guest");
 function sync(){const yes=form.elements.attending.value==="yes";party.options[0].disabled=yes;for(let i=1;i<party.options.length;i++)party.options[i].disabled=!yes;party.value=yes?(Number(party.value)>0?party.value:"1"):"0";party.disabled=!yes}
 $$("[name=attending]",form).forEach(e=>e.addEventListener("change",sync));
 name.addEventListener("input",()=>name.setCustomValidity(""));
 let key=crypto.randomUUID(),sending=false;
 if(state.serverMode==="published"){ $("#guest-label").textContent="Tên khách mời";name.placeholder="Tên của bạn";$("#rsvp-intro").textContent="Cho chúng mình biết bạn có thể tham dự không nhé.";$("#rsvp-notice").textContent="Thông tin phản hồi được lưu để người tổ chức theo dõi số lượng khách. Không công khai tên hay lời chúc.";$("#consent-row").hidden=false;$("#consent").required=true;$("#rsvp-submit").textContent="Gửi xác nhận"; }
 form.addEventListener("submit",async e=>{e.preventDefault();if(sending)return;if(!name.value.trim()){name.setCustomValidity("Vui lòng nhập tên.");name.reportValidity();return}
 const yes=form.elements.attending.value==="yes",count=Number(party.value);if(yes&&(!Number.isInteger(count)||count<1||count>5))return;
 let outcome='success';
 if(state.serverMode==="published"){sending=true;$("#rsvp-submit").disabled=true;try{const r=await fetch("/api/rsvp/"+state.slug,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({guest:name.value,attending:yes,party:yes?count:0,wish:$("#wish").value,consent:$("#consent").checked,requestKey:key})});const out=await r.json();if(!r.ok)throw Error(out.error||"Không gửi được phản hồi.");result.textContent="Cảm ơn bạn! Phản hồi của bạn đã được lưu.";form.reset();sync();key=crypto.randomUUID()}catch(err){outcome='error';result.textContent=err.message||"Vui lòng thử lại."}finally{sending=false;$("#rsvp-submit").disabled=false}
 }else{result.textContent=yes?"Đã mô phỏng xác nhận tham dự cho "+count+" người. Không có dữ liệu nào được gửi hoặc lưu.":"Đã mô phỏng phản hồi không tham dự.";form.reset();sync()}
 result.hidden=false;
 if(phone.matches)showMobileFormResult(result,outcome);
 else result.scrollIntoView({block:"nearest",behavior:enableMotion()?"smooth":"auto"});
 });
 $("#demo-fields").disabled=false;sync()
}
function setupCalendar(){
 $("#calendar-download").addEventListener("click",()=>{
 const start=eventDate(),end=new Date(start.getTime()+3*3600000);
 const fmt=d=>d.toISOString().replace(/[-:]/g,"").replace(/\.\d{3}/,"");
 const escape=s=>s.replace(/\\/g,"\\\\").replace(/\r?\n/g,"\\n").replace(/,/g,"\\,").replace(/;/g,"\\;");
 const real=state.serverMode==="published";const text=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Thanh Mai//Invitation//VI","BEGIN:VEVENT","UID:tm-"+(state.slug||state.code)+"-"+state.date+"@thanhmai.local","DTSTAMP:"+fmt(new Date()),"DTSTART:"+fmt(start),"DTEND:"+fmt(end),"SUMMARY:"+escape((real?"":"Thiệp mẫu - ")+state.title),"LOCATION:"+escape(state.venue+(state.address?" · "+state.address:"")),"DESCRIPTION:"+escape(real?state.eventTitle:"Su kien minh hoa - khong phai lich that."),"END:VEVENT","END:VCALENDAR"].join("\r\n")+"\r\n";
 const url=URL.createObjectURL(new Blob([text],{type:"text/calendar;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download=real?"thanh-mai-su-kien.ics":"thanh-mai-lich-mau.ics";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500)
 })
}
function setupLightbox(){
 const d=$('#lightbox'),img=$('#lightbox-img'),close=$('#close-lightbox');
 let opener=null,current=null,returnY=0,touch=null;
 function showImage(button){current=button;img.src=button.dataset.img;img.alt=$('img',button).alt}
 const cycle=delta=>{const list=$$('#gallery-grid .gallery-item');if(list.length)showImage(list[(list.indexOf(current)+delta+list.length)%list.length])};
 $('#previous').onclick=()=>cycle(-1);$('#next').onclick=()=>cycle(1);
 d.onkeydown=e=>{if(e.key==='ArrowLeft')cycle(-1);if(e.key==='ArrowRight')cycle(1)};
 d.addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null},{passive:true});
 d.addEventListener('touchcancel',()=>{touch=null},{passive:true});
 d.addEventListener('touchend',e=>{
  const start=touch;touch=null;
  if(!start)return;
  const end=[...e.changedTouches].find(point=>point.identifier===start.identifier);
  if(!end)return;
  const dx=end.clientX-start.clientX,dy=end.clientY-start.clientY;
  if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.4)cycle(dx<0?1:-1);
 },{passive:true});
 $('#gallery-grid').addEventListener('click',e=>{
  const button=e.target.closest('.gallery-item');
  if(!button||d.open)return;
  opener=button;returnY=scrollY;
  showImage(button);d.showModal();
  if(phone.matches)close.focus({preventScroll:true});
  else close.focus();
 });
 close.addEventListener('click',()=>d.close());
 d.addEventListener('click',e=>{if(e.target===d)d.close()});
 d.addEventListener('close',()=>{
  img.removeAttribute('src');touch=null;
  if(phone.matches){
   opener?.focus({preventScroll:true});
   if(scrollY!==returnY)window.scrollTo({top:returnY,behavior:'instant'});
  }else current?.focus();
 });
}
function setupEditor(){
 const editor=$("#editor"),form=$("#editor-form"),error=$("#editor-error"),note=$("#file-note"),title=$("#edit-title"),date=$("#edit-date"),time=$("#edit-time"),venue=$("#edit-venue"),motion=$("#edit-motion"),cover=$("#cover-files"),files=$("#scene-files"),fields=$("#editor-fields");
 let lastTrigger=null,busy=false;
 function formValues(){title.value=state.title;date.value=state.date;time.value=state.time;venue.value=state.venue;motion.value=state.motion;cover.value="";files.value="";error.hidden=true;note.textContent=state.extra.length+" ảnh bổ sung trong phiên · tối đa 6 · JPG/PNG/WebP ≤ 8 MB/ảnh"}
 function open(e){lastTrigger=e.currentTarget;formValues();editor.showModal();title.focus()}
 $("#edit-open").textContent="Dùng mẫu";$("#edit-open").setAttribute("aria-label","Tạo thiệp từ mẫu này");$("#edit-open").addEventListener("click",()=>location.assign('/create?theme='+encodeURIComponent(new URLSearchParams(location.search).get('theme')||'wedding')));$("#gallery-add").addEventListener("click",open);$("#edit-close").addEventListener("click",()=>editor.close());
 editor.addEventListener("close",()=>lastTrigger?.focus());editor.addEventListener("click",e=>{if(e.target===editor)editor.close()});
 function releaseAll(){objectUrls.forEach(url=>URL.revokeObjectURL(url));objectUrls=[];coverUrl=null}
 async function validUrl(file){
 if(!["image/jpeg","image/png","image/webp"].includes(file.type)||file.size>8*1024*1024||!file.size)throw Error("Ảnh phải là JPG, PNG hoặc WebP không quá 8 MB.");
 const url=URL.createObjectURL(file);
 try{const img=new Image();img.src=url;await img.decode();if(!img.naturalWidth||!img.naturalHeight||img.naturalWidth*img.naturalHeight>24e6)throw Error("Ảnh vượt quá 24 MP. Vui lòng chọn ảnh nhỏ hơn.");return url}catch(err){URL.revokeObjectURL(url);throw Error("Không thể đọc ảnh hoặc ảnh quá lớn (tối đa 24 MP).")}
 }
 form.addEventListener("submit",async e=>{
  e.preventDefault();if(busy)return;error.hidden=true;
  if(!title.value.trim()||!venue.value.trim()||!date.value||!time.value){error.textContent="Vui lòng nhập đủ tên, ngày, giờ và địa điểm.";error.hidden=false;return}
  if(state.extra.length+files.files.length>6){error.textContent="Chỉ có thể thêm tổng cộng 6 ảnh. Khôi phục mẫu nếu muốn bắt đầu lại.";error.hidden=false;return}
  let generated=[],newCover=null;
  try{
   busy=true;fields.disabled=true;
   if(cover.files[0]){newCover=await validUrl(cover.files[0]);generated.push(newCover)}
   const additions=[];for(const f of files.files){const u=await validUrl(f);generated.push(u);additions.push(u)}
   // Commit only if every file passed validation. Names inserted as text, never HTML.
   if(newCover){if(coverUrl){URL.revokeObjectURL(coverUrl);objectUrls=objectUrls.filter(u=>u!==coverUrl)}coverUrl=newCover;state.cover=newCover;state.coverMobile=newCover}
   objectUrls.push(...generated);state.extra.push(...additions);
   state.title=title.value.trim();state.initials=state.kind==="wedding"?state.title.split(/&| và /i).slice(0,2).map(part=>Array.from(part.trim())[0]||"").filter(Boolean).join(" & "):Array.from(state.title.trim()).slice(0,3).join("").toUpperCase();state.date=date.value;state.time=time.value;state.venue=venue.value.trim();state.motion=motion.value;motionOverride=false;
   fillText();buildScenes();countdown();editor.close();openHandler?.(true);updateMotion();
   if(!$("#envelope").classList.contains("active"))window.scrollTo({top:0,behavior:"instant"});
  }catch(err){generated.forEach(u=>URL.revokeObjectURL(u));error.textContent=err.message||"Không thể đọc ảnh.";error.hidden=false}
  finally{busy=false;fields.disabled=false}
 });
 $("#edit-reset").addEventListener("click",()=>{if(busy)return;releaseAll();state={...theme,album:[...theme.album],extra:[],motion:"cinematic"};motionOverride=false;formValues();fillText();buildScenes();countdown();updateMotion()});
 fields.disabled=false;
 window.addEventListener("pagehide",e=>{if(!e.persisted)releaseAll()});
}
function setupLanding(){
 $$('[data-topic]').forEach(a=>a.onclick=()=>$('.filter-chip[data-filter="'+a.dataset.topic+'"]').click());
 const menu=$(".menu-button"),nav=$(".site-header nav");
 menu?.addEventListener("click",()=>{const active=nav.classList.toggle("open");menu.setAttribute("aria-expanded",String(active));menu.setAttribute("aria-label",active?"Đóng điều hướng":"Mở điều hướng")});
 $$("a",nav||document).forEach(a=>a.addEventListener("click",()=>{nav?.classList.remove("open");menu?.setAttribute("aria-expanded","false")}));
 $$(".filter-chip").forEach(chip=>chip.addEventListener("click",()=>{const type=chip.dataset.filter;$$(".filter-chip").forEach(c=>{c.classList.toggle("active",c===chip);c.setAttribute("aria-pressed",String(c===chip))});$$(".sample-card").forEach(card=>card.hidden=type!=="all"&&card.dataset.category!==type)}))
}
if(state){
 fillText();buildScenes();setupBook();setupEnvelope();setupRSVP();setupFormViewport();setupCalendar();setupLightbox();
 if(state.serverMode){$("#edit-open").hidden=true;$("#gallery-add").hidden=true;$("#editor").remove();const back=$(".back-link");if(state.serverMode==="preview"){back.href=state.previewBack||"/studio";back.textContent=state.previewBack==="/admin"?"‹ Admin":"‹ Thiệp của tôi";$(".mini-footer").textContent="Bản nháp riêng tư · Nhà Hàng Thanh Mai";$("#closing-link").hidden=true}else{back.hidden=true;$(".invite-brand").textContent="THANH MAI · THIỆP MỜI";$("#closing-link").hidden=true;$(".mini-footer").textContent="Thiệp mời · Nhà Hàng Thanh Mai";$("#calendar-download").textContent="Lưu sự kiện vào lịch"}document.body.classList.add("server-ready")}else{setupEditor();
 const use=document.createElement('a');use.className='btn light';use.textContent='Dùng mẫu này';use.href='/create?theme='+encodeURIComponent(new URLSearchParams(location.search).get('theme')||'wedding');$('#closing-link').after(use)
 }
 if(state.serverMode==="preview"&&window.parent!==window){
 let priorSceneSignature=JSON.stringify([state.scenes,state.album]);
 window.addEventListener("message",ev=>{
 if(ev.origin!==location.origin||ev.source!==window.parent||ev.data?.type!=="tm:live-preview"||ev.data.id!==location.pathname.slice(9))return;
 const next=ev.data.config;if(!next||typeof next!=="object"||!Array.isArray(next.scenes)||!next.scenes.length||!Array.isArray(next.album)||!next.album.length)return;
 const prevMode=state.motion;
 const {serverMode,slug,previewBack,extra,...content}=next;
 if(!/^20[2-9]\d-\d\d-\d\d$/.test(content.date)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(content.time)||isNaN(new Date(content.date+"T"+content.time+":00+07:00"))){content.date=state.date;content.time=state.time}
 state={...state,...content,extra:[]};fillText();
 const signature=JSON.stringify([state.scenes,state.album]);if(signature!==priorSceneSignature){priorSceneSignature=signature;buildScenes()}
 countdown();if(prevMode!==state.motion)updateMotion();else schedule();
 });
 }
 countdown();setInterval(countdown,1000);
 $("#motion-toggle").addEventListener("click",()=>{if(state.motion==="still"){state.motion="cinematic";motionOverride=false}else{motionOverride=!motionOverride}updateMotion()});
 prefers.addEventListener?.("change",updateMotion);window.addEventListener("scroll",schedule,{passive:true});window.addEventListener("resize",schedule,{passive:true});updateMotion();
}else{setupLanding()}

function renderEvent(){
 const c=state,w=c.kind==='wedding';
 if(w&&!c.serverMode&&!c.groom)Object.assign(c,{groom:({TM10:'Nguyễn Quốc Bảo',TM11:'Nguyễn Hải Đăng'})[c.code]||'Nguyễn Hoàng Minh',bride:({TM10:'Trần Thu Hà',TM11:'Trần Bích Ngọc'})[c.code]||'Trần Ngọc Lan',groomRank:'Trưởng nam',brideRank:'Út nữ',groomFather:'Nguyễn Văn Sơn',groomMother:'Lê Mai Hương',brideFather:'Trần Đức Hải',brideMother:'Phạm Thu Hà',groomHome:'Biên Hòa, Đồng Nai',brideHome:'Thủ Dầu Một, Bình Dương',announcement:'Hai gia đình trân trọng báo tin lễ thành hôn của',ceremonyTime:'09:00',ceremonyVenue:'Tư gia nhà trai',hall:'Sảnh Hoa Mai',dinner:'18:30',agenda:'19:00 Nghi thức thành hôn\n19:30 Cắt bánh và nâng ly\n20:30 Chụp ảnh cùng gia đình',dress:'Mời bạn chọn sắc đỏ vang, hồng phấn hoặc kem.',colors:'#752135,#D7A6A2,#F2E7CE',guestName:'Bạn và gia đình'});
 const add=(parent,tag,txt,cls='')=>{const el=document.createElement(tag);el.className=cls;el.textContent=String(txt||'').normalize("NFC");parent.append(el);return el};
 const v=$('#vows'),r=$('#reception'),p=$('#program'),m=$('#month');
 for(const root of [v,r,p,m])root.replaceChildren();
 const dateText=d=>new Date(d+'T12:00:00').toLocaleDateString('vi-VN',{dateStyle:'full'});
 v.hidden=!w||!['groom','bride','announcement','ceremonyDate','ceremonyTime','ceremonyAddress','ceremonyVenue','ceremonyLunar',...['bride','groom'].flatMap(k=>['Father','Mother','Home','Family','Rank'].map(s=>k+s))].some(k=>c[k]);
 if(!v.hidden){
 add(v,'p','LỄ THÀNH HÔN','eyebrow');const fam=add(v,'div','','houses');
 for(const side of ['groom','bride']){
 if(!['Father','Mother','Home','Family'].some(x=>c[side+x]))continue;
 const box=add(fam,'div');add(box,'h3',side==='groom'?'Nhà trai':'Nhà gái');
 for(const [k,prefix] of [['Father','Ông '],['Mother','Bà '],['Family',''],['Home','']])if(c[side+k])add(box,'p',prefix+c[side+k],k==='Home'?'home':'');
 }
 if(c.announcement)add(v,'p',c.announcement,'announce');
 for(const side of ['groom','bride']){if(side==='bride'&&c.groom&&c.bride)add(v,'em','&');if(c[side])add(v,'h2',c[side]);if(c[side+'Rank'])add(v,'small',c[side+'Rank'])}
 if(c.ceremonyDate||c.ceremonyTime||c.ceremonyVenue||c.ceremonyAddress||c.ceremonyLunar){
 const rite=add(v,'div','','rite');add(rite,'b',[c.ceremonyTime,dateText(c.ceremonyDate||c.date)].filter(Boolean).join(' · '));add(rite,'p',c.ceremonyLunar||lunarVN(c.ceremonyDate||c.date));if(c.ceremonyVenue)add(rite,'h3',c.ceremonyVenue);if(c.ceremonyAddress)add(rite,'p',c.ceremonyAddress)}
 }
 const [y,mo,day]=c.date.split('-').map(Number);
 add(m,'h3','Tháng '+mo+' · '+y);const grid=add(m,'div','','dates');
 for(const label of ['T2','T3','T4','T5','T6','T7','CN'])add(grid,'small',label);
 for(let n=1;n<=new Date(y,mo,0).getDate();n++){let el=add(grid,n===day?'b':'span',n);if(n===1)el.style.gridColumnStart=(new Date(y,mo-1,1).getDay()+6)%7+1}
 if(w&&!c.lunar)add(r,'p',lunarVN(c.date));for(const k of ['hall','lunar','notes'])if(c[k])add(r,'p',c[k]);
 p.hidden=!(c.agenda||c.dinner||c.dress||c.colors);
 if(!p.hidden){
 if(c.agenda||c.dinner){add(p,'h2','Lịch trình');const entries=[c.time+' Đón khách',c.dinner&&c.dinner+' Khai tiệc',...(c.agenda||'').split('\n')];
 for(const entry of entries.filter(Boolean)){const row=add(p,'div','','moment'),parts=entry.match(/^(\d\d?:\d\d)\s+(.+)$/);if(parts)add(row,'b',parts[1]);add(row,'span',parts?parts[2]:entry)}}
 if(c.dress||c.colors){add(p,'h3','Trang phục dự tiệc');const colors=add(p,'div','','swatches');for(const color of (c.colors||'').split(',').map(x=>x.trim()).slice(0,6))if(/^#[a-f0-9]{6}$/i.test(color))add(colors,'i').style.backgroundColor=color;if(c.dress)add(p,'p',c.dress)}
 }
}

function renderExtras(){
 const c=state;
 document.body.dataset.long=(c.title||'').length>23?'yes':'no';document.body.dataset.design=c.code;artDirection(c.code);
 const caption={TM02:'HẸN NHAU GIỮA VƯỜN',TM03:'NGÀY THÀNH ĐÔI',TM10:'HẸN NGÀY CHUNG ĐÔI',TM11:'LỜI HẸN BÊN BIỂN',TM13:'ĐÊM SINH NHẬT',TM15:'HẸN NHAU BÊN BẾP',TM17:'ĐÊM TRĂNG CỦA BÉ'};
 $('.date-card .eyebrow').textContent=caption[c.code]||({birthday:'HẸN BẠN ĐẾN TIỆC',house:'TIỆC MỪNG NHÀ MỚI',baby:'TIỆC THÔI NÔI'})[c.kind]||'SAVE THE DATE';
 const main=$('#invitation-main'),nodes={a:$('.invitation-intro'),f:$('#vows'),s:$('.chapter-intro'),t:$('.story-sequence'),g:$('.gallery-section'),d:$('#details'),p:$('#program'),r:$('#rsvp'),b:$('#book'),q:$('#gifts')};
 const flow={TM01:'fastgdprbq',TM02:'afgdps trbq',TM03:'stfadpgrbq',TM04:'adpgstrbqf',TM05:'dpa gstrbqf',TM06:'astgdprbqf',TM07:'gadpstrbqf',TM08:'adp stgrbqf',TM09:'gstadprbqf',TM10:'fadpstgrbq',TM11:'afstgdprbq',TM12:'agdpstrbqf',TM13:'stadpgrbqf',TM14:'dagpstrbqf',TM15:'astdpgrbqf',TM16:'gas tdprbqf',TM17:'stgadprbqf'}[c.code];
 if(flow&&main.dataset.flow!==flow){main.dataset.flow=flow;for(const k of flow.replaceAll(' ',''))main.insertBefore(nodes[k],$('.closing'))}
 nodes.b.hidden=c.serverMode?!c.features?.guestbook:false;
 const codes=$('#codes');codes.replaceChildren();
 if(!c.serverMode&&c.kind==='wedding')$('#gifts>p').textContent='Mã minh họa chỉ chứa văn bản, không dùng để chuyển tiền.';
 for(const [key,label] of [['qrGroom','Chú rể'],['qrBride','Cô dâu']]){
 if(c.kind!=='wedding')continue;
 if(c.serverMode&&(!c[key]||!/^\/(api\/(admin|customer)\/media|m)\//.test(c[key])))continue;
 const d=document.createElement('details'),summary=document.createElement('summary'),img=document.createElement('img'),a=document.createElement('a');
 summary.textContent=label;img.loading='lazy';img.src=c.serverMode?c[key]:"/assets/"+key+".png";img.alt='QR mừng cưới · '+label;a.href=img.src;a.download=key;a.textContent='Tải ảnh QR';d.append(summary,img,a);codes.append(d)
 }
 nodes.q.hidden=!codes.childElementCount
}
function setupBook(){
 const form=$('#book-form'),out=$('#book-status'),list=$('#wishes'),live=state.serverMode==='published';
 const show=(guest,message)=>{const el=document.createElement('article'),name=document.createElement('b'),text=document.createElement('p');name.textContent=guest;text.textContent=message;el.append(name,text);list.prepend(el)};
 const path='/api/book/'+state.slug;
 if(live&&state.features?.guestbook)fetch(path).then(r=>r.json()).then(rows=>rows.reverse().forEach(x=>show(x.guest,x.message))).catch(()=>out.textContent='Chưa tải được lời chúc.');
 if(!state.serverMode){show('Hà My',state.kind==='wedding'?'Chúc hai bạn luôn tìm thấy niềm vui trong từng ngày bên nhau!':'Chúc cả nhà có một ngày thật nhiều tiếng cười!');out.textContent='Lời chúc minh họa · bản xem thử không lưu dữ liệu.'}
 let key=crypto.randomUUID();
 form.onsubmit=async e=>{e.preventDefault();const data=new FormData(form),guest=data.get('author').trim(),message=data.get('message').trim(),btn=$('button',form);if(btn.disabled)return;if(!guest||!message){out.textContent='Hãy điền tên và lời chúc.';showMobileFormResult(out,'error');return}
 btn.disabled=true;
 let outcome='success';
 try{if(live){const res=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({guest,message,consent:true,requestKey:key})});if(!res.ok)throw Error((await res.json()).error);out.textContent='Đã gửi lời chúc, chờ chủ thiệp duyệt.'}
 else{show(guest,message);out.textContent='Chỉ xem thử trên thiết bị này.'}key=crypto.randomUUID();form.reset()}catch(err){outcome='error';out.textContent=err.message||'Vui lòng thử lại.'}finally{btn.disabled=false;showMobileFormResult(out,outcome)}}
}

function defaultSong(code){return ['TM01','TM03'].includes(code)?'loi-hen':['TM10','TM05','TM15'].includes(code)?'tra':['TM02','TM11','TM17','TM08'].includes(code)?'bien':'vui'}
// Cover action, exit motion, narrative layout, photo shape, album, end panel, reveal.
function artDirection(code){
 const designs={
 TM01:['Mở thư','translateY(-108%) rotate(-6deg)','letter','2px','prints','center','0 0 100% 0'],
 TM02:['Hé vườn hoa','scale(1.45) rotate(10deg)','garden','50% 50% 0 0','arch','arch','100% 0 0 0'],
 TM03:['Chiếu phim','scaleY(.015) scaleX(1.3)','film','0','strip','credit','49.9% 0'],
 TM04:['Thổi nến','scale(.15) rotate(35deg)','candle','50%','round','circle','50% round 50%'],
 TM05:['Mở cửa','perspective(900px) rotateY(-95deg)','door','110px 110px 0 0','wide','left','0 100% 0 0'],
 TM06:['Bóc tem','translate(65%,-85%) rotate(42deg)','stamp','36% 36% 8% 8%','prints','stamp','0 0 100% 100%'],
 TM07:['Mở hộp quà','perspective(650px) rotateX(95deg)','gift','6px','strip','center','0 49.9%'],
 TM08:['Ghé thăm nhà','translateX(-110%) skewX(12deg)','green','0 80px','arch','right','0 0 0 100%'],
 TM09:['Lật trang đầu','perspective(850px) rotateY(125deg)','book','70px 0 70px 0','round','right','0 100% 100% 0'],
 TM10:['Mở song cửa','scaleX(.01)','seal','0','wide','seal','0 50%'],
 TM11:['Đón sóng','translateY(106%) rotate(8deg)','sea','0 0 50% 50%','strip','wave','0 0 100% 0 round 48%'],
 TM12:['Mở cánh hoa','rotate(-65deg) scale(.08)','petal','50%','arch','circle','50% 16% round 50%'],
 TM13:['Bật đèn tiệc','scale(2.2) rotate(-12deg)','disco','12px','prints','credit','50% 0 0 50%'],
 TM14:['Đón nắng','translate(90%,-40%) rotate(26deg)','sun','48% 48% 4px 4px','arch','left','100% 0 0 0 round 50%'],
 TM15:['Kéo cửa gỗ','translateX(112%)','maple','0 0 75px 0','wide','right','0 0 0 100% round 20%'],
 TM16:['Thả khinh khí cầu','translateY(-130%) scale(.6)','balloon','50% 50% 45% 45%','round','arch','100% 35% 0 round 50%'],
 TM17:['Chạm trăng','translate(38%,-30%) rotate(80deg) scale(.02)','moon','50%','wide','circle','0 0 100% 85% round 50%']
 };
 const [label,exit,edition,shape,album,end,mask]=designs[code]||designs.TM01;
 const b=document.body;Object.assign(b.dataset,{edition,album,end});
 for(const [key,val] of Object.entries({exit,shape,mask}))b.style.setProperty('--'+key,val);
 const btn=$('#open-button');btn.textContent=label;btn.setAttribute('aria-label','Mở thiệp · '+label);
 const closing=$('.closing-content');closing.classList.add('reveal');
 for(const el of $$('.details-card,#program,#gifts'))el.classList.add('reveal');
 const sign=$('.closing .eyebrow');
 sign.textContent=({wedding:'THƯƠNG MẾN',house:'HẸN GẶP Ở NHÀ MỚI',birthday:'HẸN BẠN Ở BỮA TIỆC',baby:'CẢM ƠN CÔ CHÚ'})[state.kind];
}
