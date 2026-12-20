/* Linqore site script */

/* soft light drifts after the pointer (mouse only, not with reduced motion) */
(function(){if(!matchMedia('(hover:hover) and (pointer:fine)').matches||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
var d=document.documentElement,tx=innerWidth/2,ty=-600,x=tx,y=ty,run=false;
function step(){x+=(tx-x)*.08;y+=(ty-y)*.08;d.style.setProperty('--mx',x.toFixed(1)+'px');d.style.setProperty('--my',y.toFixed(1)+'px');
if(Math.abs(tx-x)>.5||Math.abs(ty-y)>.5)requestAnimationFrame(step);else run=false;}
function go(){if(!run){run=true;requestAnimationFrame(step);}}
addEventListener('pointermove',function(e){var z=parseFloat(getComputedStyle(document.body).zoom)||1;tx=e.clientX/z;ty=e.clientY/z;go();},{passive:true});
document.addEventListener('pointerleave',function(){ty=-600;go();});})();
(function(){
(function(){var r=document.getElementById('rig');if(!r)return;var mq=matchMedia('all'); /* always the narrow framing; change the query to use the wide one on big screens */
function set(){var c=mq.matches;r.setAttribute('viewBox',c?r.dataset.vbNarrow:r.dataset.vbWide);[].forEach.call(r.querySelectorAll('.svl'),function(l){l.firstElementChild.setAttribute('transform','translate('+(c?l.dataset.in:l.dataset.out)+' '+(c&&l.dataset.yin?l.dataset.yin:l.dataset.y)+')')})}set();(mq.addEventListener?mq.addEventListener('change',set):mq.addListener(set))})();
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* mobile drawer */
var burger=$('.burger'),drawer=$('#drawer');
function closeDrawer(){drawer.classList.remove('open');burger.setAttribute('aria-expanded',false);burger.setAttribute('aria-label','Open menu')}
burger.addEventListener('click',function(){var o=drawer.classList.toggle('open');burger.setAttribute('aria-expanded',o);burger.setAttribute('aria-label',o?'Close menu':'Open menu')});
drawer.addEventListener('click',function(e){if(e.target.closest('a'))closeDrawer()});
addEventListener('keydown',function(e){if(e.key==='Escape'&&drawer.classList.contains('open')){closeDrawer();burger.focus()}});
addEventListener('resize',function(){if(innerWidth>980&&drawer.classList.contains('open'))closeDrawer()});

/* keep keyboard focus inside an open dialog */
function trapFocus(box,e){if(e.key!=='Tab')return;var f=$$('a[href],button:not([disabled]),input,select,textarea,iframe,[tabindex]:not([tabindex="-1"])',box).filter(function(x){return x.offsetParent!==null});if(!f.length)return;
 var first=f[0],lastEl=f[f.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();lastEl.focus()}else if(!e.shiftKey&&document.activeElement===lastEl){e.preventDefault();first.focus()}}

/* scroll spy */
var spyLinks=$$('[data-spy]');
var spySecs=['home','process','portfolio','about','contact'].map(function(id){return document.getElementById(id)}).filter(Boolean),spyCur=null,spyQueued=false;
function spy(){spyQueued=false;var y=scrollY+140,cur='home';spySecs.forEach(function(s){if(s.offsetTop<=y)cur=s.id});if(cur===spyCur)return;spyCur=cur;
 spyLinks.forEach(function(a){var on=a.dataset.spy===cur;a.classList.toggle('on',on);if(on)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')})}
addEventListener('scroll',function(){if(!spyQueued){spyQueued=true;requestAnimationFrame(spy)}},{passive:true});spy();

/* reveal on scroll */
var els=$$('.rv-in');
if('IntersectionObserver' in window&&!reduce){var io=new IntersectionObserver(function(es){es.forEach(function(en,i){if(en.isIntersecting){en.target.style.transitionDelay=(i%3)*90+'ms';en.target.classList.add('vis');io.unobserve(en.target)}})},{threshold:0,rootMargin:'0px 0px -10% 0px'});els.forEach(function(el){io.observe(el)})}
else els.forEach(function(el){el.classList.add('vis')});


/* 2D/3D: auto-switch every 2s; a click locks that card until reload */
var projs=$$('.proj');
function setV(p,v){p.classList.toggle('show3',v==='3');$$('.tog button',p).forEach(function(x){var on=x.dataset.v===v;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)})}
projs.forEach(function(p){$$('.tog button',p).forEach(function(b){b.addEventListener('click',function(e){e.stopPropagation();p.dataset.lock=1;setV(p,b.dataset.v)})})});
/* only animate while the portfolio is on screen and the tab is visible */
var showing3=false,pfVisible=true,pf=document.getElementById('portfolio');
if(pf&&'IntersectionObserver' in window){pfVisible=false;new IntersectionObserver(function(es){pfVisible=es[0].isIntersecting}).observe(pf)}
if(!reduce)setInterval(function(){if(document.hidden||!pfVisible)return;showing3=!showing3;projs.forEach(function(p){if(!p.dataset.lock&&p.querySelector('.tog'))setV(p,showing3?'3':'2')})},2000);
/* modal */
var modal=$('#modal'),mbody=$('#mbody'),last=null;
function openD(id,push){var t=document.getElementById('t-'+id);if(!t)return false;if(!modal.classList.contains('open'))last=document.activeElement;mbody.innerHTML='';mbody.appendChild(t.content.cloneNode(true));$$('video',mbody).forEach(function(v){if(reduce){v.removeAttribute('autoplay');v.pause()}});$$('img[data-ref]',mbody).forEach(function(im){if(im.getAttribute('src'))return;var s=$('img[data-k="'+im.dataset.ref+'"]');if(s)im.src=s.src});modal.classList.add('open');document.body.style.overflow='hidden';document.documentElement.style.overflow='hidden';$('#modal .mscroll').scrollTop=0;$('#modal .mclose').focus();if(push!==false)history.replaceState(null,'','#'+id);return true}
function closeD(){modal.classList.remove('open');$$('video',mbody).forEach(function(v){v.pause()});document.body.style.overflow='';document.documentElement.style.overflow='';if(location.hash.length>1&&document.getElementById('t-'+location.hash.slice(1)))history.replaceState(null,'',location.pathname+location.search);if(last&&last.focus)last.focus()}
document.addEventListener('click',function(e){var o=e.target.closest('[data-open]');if(o&&!e.target.closest('.tog')){e.preventDefault();openD(o.dataset.open)}});
$$('article[data-open]').forEach(function(a){a.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();openD(a.dataset.open)}})});
$('#modal .mclose').addEventListener('click',closeD);
$('[data-close]').addEventListener('click',closeD);
modal.addEventListener('click',function(e){if(e.target===modal)closeD()});
addEventListener('keydown',function(e){if(!modal.classList.contains('open'))return;if(e.key==='Escape')closeD();else trapFocus(modal,e)});
if(location.hash)openD(location.hash.slice(1),false);
addEventListener('hashchange',function(){var h=location.hash.slice(1);if(h==='book'){if(typeof openBook==='function')openBook();return}if(document.getElementById('t-'+h))openD(h,false)});

/* one FAQ open at a time */
$$('#faqs details').forEach(function(d){d.addEventListener('toggle',function(){if(d.open)$$('#faqs details').forEach(function(o){if(o!==d)o.open=false})})});

/* contact form -> email or WhatsApp, with a reference number and saved draft */
var form=$('#cf')||document.createElement('form'),ok=$('#ok')||document.createElement('div'),via='mail',PHONE='923412010948',MAIL='rahmat.uetm.edu@gmail.com',KEY='lq-draft';
$$('button[type=submit]',form).forEach(function(b){b.addEventListener('click',function(){via=b.dataset.via})});
try{var dr=JSON.parse(localStorage.getItem(KEY)||'{}');Object.keys(dr).forEach(function(k){var el=form.elements[k];if(!el)return;if(el.type==='checkbox')el.checked=!!dr[k];else el.value=dr[k]})}catch(e){}
form.addEventListener('input',function(e){var t=e.target;if(t.classList&&t.classList.contains('bad')&&t.value.trim()){t.classList.remove('bad');t.removeAttribute('aria-invalid');t.removeAttribute('aria-describedby')}try{var o={};['n','e','c','s','st','b','m'].forEach(function(k){o[k]=form.elements[k].value});localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}});
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function refNo(){var d=new Date();return 'LQ-'+String(d.getFullYear()).slice(2)+('0'+(d.getMonth()+1)).slice(-2)+('0'+d.getDate()).slice(-2)+'-'+Math.floor(1000+Math.random()*9000)}
var TZ=(function(){try{return Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){return ''}})();
function nowIn(tz){try{return new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:tz})}catch(e){return ''}}
/* live Islamabad time in the contact panel */
(function(){var el=document.getElementById('pktnow');if(!el)return;function tick(){var t=nowIn('Asia/Karachi');if(t)el.textContent=t+' in Islamabad right now (PKT, UTC+5)'}tick();setInterval(tick,30000)})();
function build(F,ref){
 var rows=[['Name',F.n.value],['Contact',F.e.value],['City / Country',F.c.value],['Service',F.s.value],['Stage',F.st.value],['Budget',F.b.value]].filter(function(r){return String(r[1]).trim()});
 var wa='*Linqore project enquiry*\nRef: '+ref+'\n\n'+rows.map(function(r){return '*'+r[0]+':* '+r[1]}).join('\n')+'\n\n*Project details:*\n'+F.m.value.trim();
 var mail='Hello Linqore team,\n\nPlease find my project enquiry below.\n\nReference: '+ref+'\n'+rows.map(function(r){return r[0]+': '+r[1]}).join('\n')+'\n\nProject details:\n'+F.m.value.trim()+'\n\nBest regards,\n'+F.n.value.trim();
 return {wa:wa,mail:mail,subject:'Project enquiry '+ref+' – '+F.s.value+' – '+F.n.value.trim()};
}
form.addEventListener('submit',function(e){e.preventDefault();var good=true;
 ['n','e','m'].forEach(function(k){var el=form.elements[k],v=el.value.trim().length>0;el.classList.toggle('bad',!v);el.setAttribute('aria-invalid',!v);if(!v)good=false});
 var ce=form.elements.e.value.trim();if(ce&&(ce.indexOf('@')>-1?!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(ce):ce.replace(/[^0-9]/g,'').length<7)){form.elements.e.classList.add('bad');form.elements.e.setAttribute('aria-invalid','true');good=false}
 ['n','e','m'].forEach(function(k){var el=form.elements[k];if(el.classList.contains('bad'))el.setAttribute('aria-describedby',k+'-err');else el.removeAttribute('aria-describedby')});
 if(!good){ok.classList.remove('show');var f=$('.bad',form);if(f)f.focus();return}
 var F=form.elements,ref=refNo(),m=build(F,ref),S=encodeURIComponent(m.subject),B=encodeURIComponent(m.mail);
 var waUrl='https://wa.me/'+PHONE+'?text='+encodeURIComponent(m.wa),mailUrl='mailto:'+MAIL+'?subject='+S+'&body='+B,
     gmail='https://mail.google.com/mail/?view=cm&fs=1&to='+MAIL+'&su='+S+'&body='+B,
     outlook='https://outlook.office.com/mail/deeplink/compose?to='+MAIL+'&subject='+S+'&body='+B;
 var touch=matchMedia('(pointer:coarse)').matches;if(via==='wa'){if(touch)location.href=waUrl;else window.open(waUrl,'_blank','noopener')}else location.href=mailUrl;
 ok.innerHTML='<span class="ref">REFERENCE '+ref+'</span><b>Almost done, '+esc(F.n.value.trim())+'.</b> '+(via==='wa'?'Your message is ready in WhatsApp. <b>Press Send</b> and we will reply within one working day. WhatsApp did not open? <a href="'+waUrl+'" target="_blank" rel="noopener">Open WhatsApp</a>, or send it by email instead:':'Your email is ready in your mail app. <b>Press Send</b> and we will reply within one working day. No mail app opened? Send it with Gmail or Outlook, or copy the message:')+
  '<div class="acts"><a class="btn btn-sm" target="_blank" rel="noopener" href="'+gmail+'">Gmail</a><a class="btn btn-sm" target="_blank" rel="noopener" href="'+outlook+'">Outlook</a><a class="btn-ghost btn-sm" href="'+mailUrl+'">Email app</a><button type="button" class="copyb" id="copyb">Copy message</button><a class="copyb" href="data:text/vcard;charset=utf-8;base64,QkVHSU46VkNBUkQNClZFUlNJT046My4wDQpGTjpMaW5xb3JlIEVuZ2luZWVyaW5nDQpPUkc6TGlucW9yZQ0KVElUTEU6UHJvZHVjdCBkZXNpZ24sIGVtYmVkZGVkIHN5c3RlbXMgJiBjdXN0b20gUENCIGRlc2lnbg0KVEVMO1RZUEU9Q0VMTCxWT0lDRTorOTIzNDEyMDEwOTQ4DQpFTUFJTDtUWVBFPUlOVEVSTkVUOnJhaG1hdC51ZXRtLmVkdUBnbWFpbC5jb20NCkFEUjtUWVBFPVdPUks6Ozs7SXNsYW1hYmFkOzs7UGFraXN0YW4NCk5PVEU6V2hhdHNBcHA6IGh0dHBzOi8vd2EubWUvOTIzNDEyMDEwOTQ4DQpFTkQ6VkNBUkQNCg==" download="Linqore.vcf">Save our contact</a></div>';
 ok.classList.add('show');ok.scrollIntoView({block:'nearest',behavior:'smooth'});
 $('#copyb').addEventListener('click',function(){var b=this;var txt='To: '+MAIL+'\nSubject: '+m.subject+'\n\n'+m.mail;navigator.clipboard.writeText(txt).then(function(){b.textContent='Copied ✓'},function(){b.textContent='Copy failed'})});
 try{localStorage.removeItem(KEY)}catch(e){}
});

/* service buttons pre-select the matching service in the form */
var svcMap={product:'Product design and development',embedded:'Embedded systems and firmware',pcb:'PCB design and electronics'},lastSvc=null;
document.addEventListener('click',function(e){var o=e.target.closest('[data-open]');if(o&&svcMap[o.dataset.open])lastSvc=svcMap[o.dataset.open];else if(o&&o.dataset.cat)lastSvc=/product|mech/.test(o.dataset.cat)?svcMap.product:svcMap.pcb;
 var sel=form.elements.s,sv=e.target.closest('[data-svc]'),want=sv?sv.dataset.svc:(e.target.closest('[data-close]')?lastSvc:null);
 if(want&&sel){sel.value=want}
 var go=e.target.closest('a[href]');if(want&&go&&!sel){var u=new URL(go.href,location.href);if(u.pathname.replace(/\.html$/,'')==='/contact'){u.searchParams.set('s',want);go.href=u.pathname+u.search+u.hash}}});
/* service chosen on another page arrives as ?s= */
(function(){var q;try{q=new URLSearchParams(location.search).get('s')}catch(e){}var sel=form.elements.s;if(!q||!sel)return;[].some.call(sel.options,function(o){if(o.value===q||o.text===q){sel.value=o.value;return true}})})();

/* floating WhatsApp */
var fab=$('#wafab'),wbtn=$('#wabtn'),wgo=$('#wago'),topic='a new product idea';
function waLink(){wgo.href='https://wa.me/'+PHONE+'?text='+encodeURIComponent('Hello Linqore 👋\nI would like to discuss '+topic+'.'+'\n\nPage: '+location.href.split('#')[0])}
waLink();
wbtn.addEventListener('click',function(){waLink();var o=fab.classList.toggle('open');wbtn.setAttribute('aria-expanded',o)});
$('.wax',fab).addEventListener('click',function(){fab.classList.remove('open');wbtn.setAttribute('aria-expanded',false)});
$$('.watopics button',fab).forEach(function(b){b.addEventListener('click',function(){$$('.watopics button',fab).forEach(function(x){x.classList.remove('on')});b.classList.add('on');topic=b.dataset.topic;waLink()})});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&fab.classList.contains('open')){fab.classList.remove('open');wbtn.setAttribute('aria-expanded',false)}});
/* video-call booking (Cal.com + Zoom). Paste the Cal.com booking link below to switch it on. */
var BOOKING_URL='';   // e.g. 'https://cal.com/linqore/consultation'
/* Your personal Zoom meeting link (Zoom > Profile > Personal Meeting ID > copy invite link). Every booked call uses it. */
var ZOOM_LINK='';
/* Booking emails: one to the owner, one (auto-reply) to the client, sent through FormSubmit.
   The very first time, FormSubmit emails the owner an "Activate" button: click it once. */
window.lqMail=function(fields){try{return fetch('https://formsubmit.co/ajax/rahmat.uetm.edu@gmail.com',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(Object.assign({_template:'table',_captcha:'false'},fields))}).catch(function(){})}catch(e){}};
var bookm=$('#bookm'),bframe=$('#bookframe'),bnote=$('#booknote'),bookLast=null;
function openBook(){
 bookLast=document.activeElement;
 if(BOOKING_URL){
  if(!bframe.querySelector('iframe')){var f=document.createElement('iframe');f.src=BOOKING_URL+(BOOKING_URL.indexOf('?')>-1?'&':'?')+'embed=true&theme=dark';f.title='Book a video call with Linqore';f.loading='lazy';f.allow='fullscreen';bframe.appendChild(f)}
  bnote.innerHTML='Calendar not loading? <a href="'+BOOKING_URL+'" target="_blank" rel="noopener">Open the booking page in a new tab</a>.';
 }else{
  if(!bframe.querySelector('#bkf')){
   var today=new Date(),pad=function(n){return ('0'+n).slice(-2)},iso=today.getFullYear()+'-'+pad(today.getMonth()+1)+'-'+pad(today.getDate());
   var ZONES=[['Pakistan',[['Asia/Karachi','Pakistan (PKT)']]],
    ['United Kingdom & Ireland',[['Europe/London','United Kingdom (London)'],['Europe/Dublin','Ireland (Dublin)']]],
    ['European Union',[['Europe/Berlin','Germany (Berlin)'],['Europe/Paris','France (Paris)'],['Europe/Madrid','Spain (Madrid)'],['Europe/Rome','Italy (Rome)'],['Europe/Amsterdam','Netherlands (Amsterdam)'],['Europe/Brussels','Belgium (Brussels)'],['Europe/Stockholm','Sweden (Stockholm)'],['Europe/Warsaw','Poland (Warsaw)'],['Europe/Lisbon','Portugal (Lisbon)'],['Europe/Athens','Greece (Athens)'],['Europe/Helsinki','Finland (Helsinki)']]],
    ['United States',[['America/New_York','USA Eastern (New York)'],['America/Chicago','USA Central (Chicago)'],['America/Denver','USA Mountain (Denver)'],['America/Phoenix','USA Arizona (Phoenix)'],['America/Los_Angeles','USA Pacific (Los Angeles)'],['America/Anchorage','USA Alaska'],['Pacific/Honolulu','USA Hawaii']]],
    ['Canada',[['America/St_Johns','Canada Newfoundland'],['America/Halifax','Canada Atlantic (Halifax)'],['America/Toronto','Canada Eastern (Toronto)'],['America/Winnipeg','Canada Central (Winnipeg)'],['America/Edmonton','Canada Mountain (Calgary)'],['America/Vancouver','Canada Pacific (Vancouver)']]],
    ['Australia & New Zealand',[['Australia/Sydney','Australia Eastern (Sydney)'],['Australia/Brisbane','Australia (Brisbane)'],['Australia/Adelaide','Australia Central (Adelaide)'],['Australia/Perth','Australia Western (Perth)'],['Pacific/Auckland','New Zealand (Auckland)']]],
    ['Middle East & Asia',[['Asia/Dubai','UAE (Dubai)'],['Asia/Riyadh','Saudi Arabia (Riyadh)'],['Asia/Qatar','Qatar (Doha)'],['Asia/Kolkata','India'],['Asia/Singapore','Singapore'],['Asia/Tokyo','Japan (Tokyo)']]]];
   var known=ZONES.some(function(g){return g[1].some(function(z){return z[0]===TZ})}),zopts=(TZ&&!known?'<optgroup label="Detected"><option value="'+esc(TZ)+'">'+esc(TZ.replace(/_/g,' '))+' (your device)</option></optgroup>':'')+
    ZONES.map(function(g){return '<optgroup label="'+g[0]+'">'+g[1].map(function(z){return '<option value="'+z[0]+'">'+z[1]+'</option>'}).join('')+'</optgroup>'}).join('');
   bframe.innerHTML='<form id="bkf" class="bkf" novalidate>'+
    '<div class="r2"><div class="fld"><label for="bk-n">Your name *</label><input id="bk-n" autocomplete="name" placeholder="Your name"></div>'+
    '<div class="fld"><label for="bk-e">Your email *</label><input id="bk-e" type="email" autocomplete="email" placeholder="name@company.com"></div></div>'+
    '<div class="fld"><label for="bk-z">Your country and time zone *</label><select id="bk-z">'+zopts+'</select></div>'+
    '<p class="bk-hrs" id="bk-hrs"></p>'+
    '<div class="bk-pick"><div class="fld"><span class="bk-step" id="bk-dl"><i>1</i><span>Pick a date<small>Monday to Friday</small></span></span><div class="bk-cal" id="bk-cal" aria-labelledby="bk-dl"></div></div>'+
    '<div class="fld bk-tw" id="bk-tw" hidden><span class="bk-step" id="bk-tl"><i>2</i><span>Pick a time<small id="bk-tsub"></small></span></span><div class="bk-slots" id="bk-slots" aria-labelledby="bk-tl"></div></div></div>'+
    '<p class="bk-pk" id="bk-pk" hidden></p>'+
    '<div class="fld"><label for="bk-s">Topic</label><select id="bk-s"><option>New product idea</option><option>Product design and development</option><option>Embedded systems and firmware</option><option>PCB design and electronics</option><option>Building the product</option><option>Review of an existing design</option></select></div>'+
    '<div class="fld"><label for="bk-m">What would you like to discuss?</label><textarea id="bk-m" rows="3" placeholder="A few lines about your product or question"></textarea></div>'+
    '<div class="fbtns one" id="bk-go"><button class="btn" type="submit" data-v="zoom"><svg class="cam" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7.5A2.5 2.5 0 0 1 5.5 5h8A2.5 2.5 0 0 1 16 7.5v9a2.5 2.5 0 0 1-2.5 2.5h-8A2.5 2.5 0 0 1 3 16.5v-9zM16 10l5-3v10l-5-3" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg><span class="lg">Book my Zoom call</span><span class="sm">Book my Zoom call</span></button></div>'+
    '<div id="bk-ok" class="bk-ok" role="status"></div></form>';
   var f=$('#bkf'),v='mail',zs=$('#bk-z'),selDay=null,selSlot=null;
   zs.value=TZ&&[].some.call(zs.options,function(o){return o.value===TZ})?TZ:'Europe/London';
   /* Linqore hours: Mon-Fri 9 am - 5 pm PKT (UTC+5, no daylight saving). Hourly calls 9:00 ... 14:00 PKT, at least 1 hour 30 minutes ahead, up to 60 days. */
   function slots(){var out=[],now=Date.now()+1.5*3600e3,d0=new Date();d0.setUTCHours(0,0,0,0);
    for(var i=0;i<62;i++){var day=new Date(d0.getTime()+i*864e5),pkMid=Date.UTC(day.getUTCFullYear(),day.getUTCMonth(),day.getUTCDate())-5*3600e3,pkd=day.getUTCDay();
     if(pkd===0||pkd===6)continue;
     for(var h=9;h<=14;h++){var t=pkMid+h*3600e3;if(t>now)out.push(t)}}return out}
   function fmt(t,o){return new Date(t).toLocaleString('en-GB',Object.assign({timeZone:zs.value},o))}
   function key(t){return new Date(t).toLocaleDateString('en-CA',{timeZone:zs.value,year:'numeric',month:'2-digit',day:'2-digit'})}
   function zname(){var o=zs.options[zs.selectedIndex];return o?o.text:zs.value}
   function hm(t){return fmt(t,{hour:'numeric',minute:'2-digit',hour12:true}).replace(':00','')}
   function hm2(t){return fmt(t,{hour:'numeric',minute:'2-digit',hour12:true})}
   var BOOKED={},lastLoad=0,flash='';function loadBooked(cb){fetch('/api/slots',{cache:'no-store'}).then(function(r){return r.ok?r.json():{booked:[]}}).then(function(d){BOOKED={};(d.booked||[]).forEach(function(t){BOOKED[t]=1});lastLoad=Date.now();cb()}).catch(function(){cb()})}
   var view=null,MN=['January','February','March','April','May','June','July','August','September','October','November','December'];
   function render(){var all=slots(),days={},free={};all.forEach(function(t){var k=key(t),d=new Date(k+'T00:00:00Z').getUTCDay();if(d===0||d===6)return;(days[k]=days[k]||[]).push(t);if(!BOOKED[t])free[k]=1});if(selSlot&&BOOKED[selSlot])selSlot=null;
    var ks=Object.keys(days).sort();if(selDay&&!free[selDay])selDay=null;
    var todayK=key(Date.now());if(!view){var b=(selDay||ks[0]||todayK).split('-');view=[+b[0],+b[1]-1]}
    var lastK=ks[ks.length-1]||todayK,fv=todayK.split('-'),lv=lastK.split('-');
    var minV=(+fv[0])*12+(+fv[1]-1),maxV=(+lv[0])*12+(+lv[1]-1),cur=view[0]*12+view[1];
    var d=new Date(all[0]+5*3600e3),pk9=Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate())+4*3600e3;
    $('#bk-hrs').innerHTML='We work Monday to Friday, 9 am – 5 pm Pakistan time. '+(zs.value==='Asia/Karachi'?'Calls start every hour from 9 am to 2 pm.':'For <b>'+esc(zname())+'</b> that is <b>'+hm2(pk9)+' – '+hm2(pk9+8*3600e3)+'</b> your time. The calendar and times below are in your local time.');
    var first=new Date(Date.UTC(view[0],view[1],1)),lead=(first.getUTCDay()+6)%7,n=new Date(Date.UTC(view[0],view[1]+1,0)).getUTCDate(),h='';
    for(var i=0;i<lead;i++)h+='<span class="bk-c e"></span>';
    for(var dd=1;dd<=n;dd++){var k=view[0]+'-'+('0'+(view[1]+1)).slice(-2)+'-'+('0'+dd).slice(-2),wd=(lead+dd-1)%7,we=wd>4,on=!!free[k],full=!!days[k]&&!free[k],cls='bk-c'+(we?' we':'')+(k===todayK?' td':'')+(k===selDay?' on':'');
     h+=on?'<button type="button" class="'+cls+'" data-k="'+k+'" aria-pressed="'+(k===selDay)+'" aria-label="'+dd+' '+MN[view[1]]+'">'+dd+'</button>':'<span class="'+cls+' off'+(full?' full':'')+'" aria-disabled="true"'+(full?' title="Fully booked"':'')+'>'+dd+'</span>'}
    $('#bk-cal').innerHTML='<div class="bk-ch"><button type="button" class="bk-nav" data-m="-1" aria-label="Previous month"'+(cur<=minV?' disabled':'')+'><svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg></button><b>'+MN[view[1]]+' '+view[0]+'</b><button type="button" class="bk-nav" data-m="1" aria-label="Next month"'+(cur>=maxV?' disabled':'')+'><svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></button></div>'+
     '<div class="bk-g">'+['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(function(x,i){return '<span class="bk-wd'+(i>4?' we':'')+'">'+x+'</span>'}).join('')+h+'</div>'+
     '<p class="bk-leg"><span><i class="a"></i>Available</span><span><i class="b"></i>Booked</span><span><i class="c"></i>Closed</span></p>';
    var list=selDay?days[selDay]:[];if(selSlot&&list.indexOf(selSlot)<0)selSlot=null;
    var tw=$('#bk-tw');tw.hidden=!selDay;
    if(selDay){$('#bk-tsub').textContent=fmt(list[0],{weekday:'long',day:'numeric',month:'long'})+' · your local time';
     $('#bk-slots').innerHTML=list.map(function(t){return BOOKED[t]?'<span class="bk-slot off" aria-disabled="true">'+hm2(t)+'<small>Booked</small></span>':'<button type="button" aria-pressed="'+(t===selSlot)+'" class="bk-slot'+(t===selSlot?' on':'')+'" data-t="'+t+'">'+hm2(t)+'</button>'}).join('')}
    var p=$('#bk-pk');if(selSlot){p.hidden=false;p.innerHTML='Your call: <b>'+fmt(selSlot,{weekday:'long',day:'numeric',month:'long'})+', '+hm2(selSlot)+'</b> your time'+(zs.value==='Asia/Karachi'?'':' · '+new Date(selSlot).toLocaleString('en-GB',{timeZone:'Asia/Karachi',weekday:'short',hour:'numeric',minute:'2-digit',hour12:true})+' in Islamabad')}else if(flash){p.hidden=false;p.innerHTML=flash}else{p.hidden=true;p.innerHTML=''}}
   render();loadBooked(render);window.__bkRefresh=function(){if(Date.now()-lastLoad>15e3&&$('#bk-go')&&!$('#bk-go').hidden)loadBooked(render)};
   zs.addEventListener('change',function(){selDay=null;selSlot=null;view=null;render()});
   $('#bk-cal').addEventListener('click',function(e){var nv=e.target.closest('.bk-nav');if(nv&&!nv.disabled){var m=view[1]+(+nv.dataset.m);view=[view[0]+Math.floor(m/12),(m+12)%12];render();return}
    var x=e.target.closest('button.bk-c');if(!x)return;selDay=x.dataset.k;selSlot=null;render();$('#bk-cal').classList.remove('bad');var s=$('#bk-slots .bk-slot');if(s)s.focus({preventScroll:true});$('#bk-tw').scrollIntoView({block:'nearest',behavior:'smooth'})});
   $('#bk-slots').addEventListener('click',function(e){var x=e.target.closest('button.bk-slot');if(!x)return;flash='';selSlot=+x.dataset.t;render();$('#bk-go').hidden=false;$('#bk-ok').classList.remove('show');$('#bk-slots').classList.remove('bad')});
   function when(){if(!selSlot)return null;var o={weekday:'short',day:'numeric',month:'short',hour:'numeric',minute:'2-digit',hour12:true};
    return {you:fmt(selSlot,o)+' ('+zname()+')',pk:new Date(selSlot).toLocaleString('en-GB',Object.assign({timeZone:'Asia/Karachi'},o))+' (Islamabad, PKT)'}}
   $$('button[type=submit]',f).forEach(function(x){x.addEventListener('click',function(){v=x.dataset.v})});
   f.addEventListener('submit',function(e){e.preventDefault();var ok=true;
    ['bk-n','bk-e'].forEach(function(id){var el=$('#'+id),g=el.value.trim().length>0;el.classList.toggle('bad',!g);if(!g)ok=false});
    var em=$('#bk-e');if(em.value.trim()&&!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em.value.trim())){em.classList.add('bad');ok=false}
    if(!selSlot){$(selDay?'#bk-slots':'#bk-cal').classList.add('bad');var p=$('#bk-pk');p.hidden=false;p.innerHTML='<span style="color:#fb7185">'+(selDay?'Please pick a time for the call.':'Please pick a date, then a time for the call.')+'</span>';ok=false}
    if(!ok){var fb=$('.bad',f);if(fb){if(fb.focus)fb.focus();fb.scrollIntoView({block:'center',behavior:'smooth'})}return}var w=when(),ref=refNo();
    var gob=$('#bk-go button');if(gob.disabled)return;gob.disabled=true;var gol=gob.innerHTML;gob.textContent='Reserving your time…';
    fetch('/api/book',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({t:selSlot,name:$('#bk-n').value.trim(),email:$('#bk-e').value.trim(),ref:ref})}).then(function(r){return r.json().then(function(d){return {s:r.status,d:d}},function(){return {s:r.status,d:{}}})},function(){return {s:0,d:{}}}).then(function(res){gob.disabled=false;gob.innerHTML=gol;
    if(res.s===409||res.s===400&&res.d.error==='slot'){BOOKED[selSlot]=1;selSlot=null;flash='<span style="color:#fb7185">Sorry, that time was just booked by someone else. Please pick another time.</span>';render();loadBooked(render);$('#bk-cal').scrollIntoView({block:'center',behavior:'smooth'});return}
    if(res.s===429){var p2=$('#bk-pk');p2.hidden=false;p2.innerHTML='<span style="color:#fb7185">You have already booked several calls today. Please message us on WhatsApp to arrange more.</span>';return}
    var token=res.d&&res.d.token,cancelUrl=res.d&&res.d.cancel;BOOKED[selSlot]=1;
    var nm=$('#bk-n').value.trim(),ce=$('#bk-e').value.trim(),tp=$('#bk-s').value,msg=$('#bk-m').value.trim(),end=selSlot+3600e3;
    var title='Zoom call: '+nm+' × Linqore ('+tp+')';
    var desc=(ZOOM_LINK?'Join the Zoom call: '+ZOOM_LINK:'Zoom call with Linqore')+'\n\nVideo call with Linqore, booked on lq.schoolsstudents.workers.dev\nReference: '+ref+'\nName: '+nm+'\nEmail: '+ce+'\nTopic: '+tp+'\nYour time: '+w.you+'\nIslamabad time: '+w.pk+(msg?'\n\nTo discuss:\n'+msg:'')+(cancelUrl?'\n\n———\nCancel this Zoom call (any time, one click): '+cancelUrl:'');
    function z(t){return new Date(t).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'')}
    var g='https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent(title)+'&dates='+z(selSlot)+'/'+z(end)+'&details='+encodeURIComponent(desc)+'&add='+encodeURIComponent(MAIL)+'&location='+encodeURIComponent(ZOOM_LINK||'Zoom');
    var o='https://outlook.office.com/calendar/0/deeplink/compose?path=%2Fcalendar%2Faction%2Fcompose&rru=addevent&subject='+encodeURIComponent(title)+'&startdt='+encodeURIComponent(new Date(selSlot).toISOString())+'&enddt='+encodeURIComponent(new Date(end).toISOString())+'&body='+encodeURIComponent(desc)+'&to='+encodeURIComponent(MAIL)+'&location='+encodeURIComponent(ZOOM_LINK||'Zoom');
    var ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Linqore//Booking//EN','METHOD:REQUEST','BEGIN:VEVENT','UID:'+ref+'@linqore','DTSTAMP:'+z(Date.now()),'DTSTART:'+z(selSlot),'DTEND:'+z(end),'SUMMARY:'+title.replace(/[,;]/g,' '),'DESCRIPTION:'+desc.replace(/\\/g,'\\\\').replace(/[,;]/g,' ').replace(/\n/g,'\\n'),'LOCATION:'+(ZOOM_LINK||'Zoom').replace(/[,;]/g,' '),(ZOOM_LINK?'URL:'+ZOOM_LINK:'X-LQ:1'),'ATTENDEE;CN=Linqore;RSVP=TRUE:mailto:'+MAIL,'ATTENDEE;CN='+nm.replace(/[,;:]/g,' ')+':mailto:'+ce,'END:VEVENT','END:VCALENDAR'].join('\r\n');
    var icsUrl='data:text/calendar;charset=utf-8,'+encodeURIComponent(ics);
    $('#bk-go').hidden=true;
    lqMail({_subject:'Zoom call booked: '+nm+' – '+w.pk,'Status':'BOOKED','Islamabad time':w.pk,'Client time':w.you,'Zoom link':ZOOM_LINK||'(set ZOOM_LINK on the website)','Name':nm,'email':ce,'Topic':tp,'To discuss':msg||'-','Reference':ref,'Cancel link':cancelUrl||'-',
     _autoresponse:'Hello '+nm+',\n\nYour Zoom call with Linqore is booked.\n\nYour time: '+w.you+'\nIslamabad time: '+w.pk+'\n\n'+(ZOOM_LINK?'Join the Zoom call at that time with this link:\n'+ZOOM_LINK:'Your Zoom link follows from Linqore.')+'\n\nNeed to cancel? One click, any time:\n'+(cancelUrl||'')+'\n\nReference: '+ref+'\n\nLinqore Engineering\n+92 341 2010948 (WhatsApp)'});
    $('#bk-ok').innerHTML='<div class="zsteps"><p class="zs-h"><span><b>Your call is booked:</b> '+esc(w.you)+'</span></p>'+
     '<div class="zs"><span class="zn">1</span><div><b>Your Zoom link</b><p>'+(ZOOM_LINK?'Join with this link at your time. No Zoom account is needed.':'The Zoom link is included in your calendar invite.')+'</p><div class="acts">'+(ZOOM_LINK?'<a class="btn btn-sm" href="'+ZOOM_LINK+'" target="_blank" rel="noopener">Join Zoom call</a><button type="button" class="copyb" id="zs-cp">Copy link</button>':'')+'</div></div></div>'+
     '<div class="zs"><span class="zn">2</span><div><b>Add it to your calendar</b><p>One tap saves the call with its Zoom link and reminds you before it starts. We get the invite too.</p><div class="acts"><a class="btn btn-sm" href="'+g+'" target="_blank" rel="noopener">Google Calendar</a><a class="btn btn-sm" href="'+o+'" target="_blank" rel="noopener">Outlook</a><a class="btn-ghost btn-sm" href="'+icsUrl+'" download="Linqore-call-'+ref+'.ics">Apple / other calendar</a></div></div></div>'+
     '<p class="zs-f">A confirmation with the Zoom link is on its way to '+esc(ce)+', and we get one too. Reference '+ref+'.'+(token?' Need to cancel? <button type="button" class="linkb" id="zs-x">Cancel this call</button> (the link is also in your calendar invite).':'')+'</p></div>';
    $('#bk-ok').classList.add('show');$('#bk-ok').scrollIntoView({block:'nearest',behavior:'smooth'});
    if($('#zs-cp'))$('#zs-cp').addEventListener('click',function(){var b=this;navigator.clipboard.writeText(ZOOM_LINK).then(function(){b.textContent='Copied ✓'},function(){b.textContent='Copy failed'})});
    var mine=selSlot;if(token&&$('#zs-x'))$('#zs-x').addEventListener('click',function(){fetch('/api/cancel',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({t:mine,token:token})}).finally(function(){delete BOOKED[mine];selSlot=null;$('#bk-ok').classList.remove('show');$('#bk-go').hidden=false;loadBooked(render)})});
    });
   });
  }
  bnote.textContent='';
 }
 if(window.__bkRefresh)window.__bkRefresh();bookm.classList.add('open');document.body.style.overflow='hidden';document.documentElement.style.overflow='hidden';$('[data-bookclose]').focus();
 if(fab)fab.classList.remove('open');
}
function closeBook(){bookm.classList.remove('open');document.body.style.overflow='';document.documentElement.style.overflow='';if(bookLast&&bookLast.focus)bookLast.focus()}
document.addEventListener('click',function(e){if(e.target.closest('[data-book]')){e.preventDefault();openBook()}});
$('[data-bookclose]').addEventListener('click',closeBook);
bookm.addEventListener('click',function(e){if(e.target===bookm)closeBook()});
document.addEventListener('keydown',function(e){if(!bookm.classList.contains('open'))return;if(e.key==='Escape')closeBook();else trapFocus(bookm,e)});
if(location.hash==='#book')openBook();

})();

/* ---- hero and service animations (needs GSAP) ---- */
(function(){
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
if(!window.gsap||reduce)return;
var K=2.6,rig=document.getElementById('rig'),stage=document.getElementById('stage');if(!rig||!stage)return;
var parts=[].slice.call(rig.querySelectorAll('.part'));
var Z=parts.map(function(p){return +p.dataset.z});
var assembled=[0,32,34.2,38];

/* 1. intro: parts start assembled, then the exploded view opens */
parts.forEach(function(p,i){gsap.set(p,{y:-Z[i]*K})});
var intro=gsap.timeline({delay:.25});
var DUR=2.2,GAP=.4,off=function(i){return (3-i)*GAP};   // lid moves first, base last
parts.forEach(function(p,i){intro.from(p,{y:-assembled[i]*K,opacity:i?0:1,duration:DUR,ease:'power3.out'},off(i))});

/* labels live inside each part group, so they move with it exactly; reveal each as its part lands */
var labs=parts.map(function(p){return p.querySelector('.svl')});
if(labs.some(Boolean))gsap.set(labs.filter(Boolean),{opacity:0});
parts.forEach(function(p,i){var l=labs[i];if(!l)return;
  var side=l.dataset.side==='right'?1:-1;
  intro.fromTo(l,{opacity:0,y:22},{opacity:1,y:0,duration:1.1,ease:'power3.out',immediateRender:false},off(i)+DUR*.45);
});

/* 2. breathing rhythm: parts gently close a little, pause, then glide back to their exploded positions */
intro.add(function(){
  var close=function(i){return -(Z[i]-(Z[i]-assembled[i])*.14)*K};
  gsap.to(parts,{y:close,duration:3.2,ease:'sine.inOut',delay:.6,repeat:-1,yoyo:true,repeatDelay:.6});
  var bm=rig.querySelectorAll('.beam');if(bm.length){gsap.set(bm,{opacity:.45});gsap.to(bm,{opacity:1,duration:3.2,ease:'sine.inOut',delay:.6,repeat:-1,yoyo:true,repeatDelay:.6})}
});

/* 6. hero: the whole device circles a fixed pivot, following the pointer */
(function(){
  var horb=rig.querySelector('.horb');if(!horb)return;
  var R=16;
  function hplace(a,d){
    gsap.to(horb,{x:Math.cos(a)*R,y:Math.sin(a)*R*.55,duration:d,ease:'power2.out',overwrite:'auto'});
    
  }
  if(matchMedia('(pointer:fine)').matches){
    stage.addEventListener('mousemove',function(e){var r=stage.getBoundingClientRect();hplace(Math.atan2(e.clientY-r.top-r.height*.55,e.clientX-r.left-r.width/2),1.2)});
    stage.addEventListener('mouseleave',function(){gsap.to(horb,{x:0,y:0,duration:1.4,ease:'power2.out',overwrite:'auto'})});
  }
})();

/* 5. service boxes: on hover the part orbits a fixed pivot, following the pointer */
[].slice.call(document.querySelectorAll('[data-orbit]')).forEach(function(box,n){
  var svg=box.querySelector('.psvg');if(!svg)return;
  var orb=svg.querySelector('.orb'),vb=svg.viewBox.baseVal;
  var cx=vb.x+vb.width/2,cy=vb.y+vb.height*.78,rx=vb.width*.36,ry=vb.width*.11;
  var R=rx*.16,ang={a:0};
  function place(a,d){
    gsap.to(orb,{x:Math.cos(a)*R,y:Math.sin(a)*R*.55,rotation:Math.cos(a)*1.2,svgOrigin:cx+' '+cy,duration:d,ease:'power3.out',overwrite:'auto'});
  }
  if(matchMedia('(pointer:fine)').matches){
    box.addEventListener('mousemove',function(e){var r=box.getBoundingClientRect();place(Math.atan2(e.clientY-r.top-r.height*.6,e.clientX-r.left-r.width/2),1.1)});
    box.addEventListener('mouseleave',function(){gsap.to(orb,{x:0,y:0,rotation:0,duration:1.2,ease:'power2.out',overwrite:'auto'})});
  }else{
    box.classList.add('auto');
    gsap.to(ang,{a:Math.PI*2,duration:7,repeat:-1,ease:'none',delay:n*.4,onUpdate:function(){place(ang.a,.3)}});
  }
});
})();

/* centre a short last row in any card grid (works for every screen and every pop-up) */
(function(){
  function fix(g){
    if(g.dataset.bal){g.style.removeProperty('grid-template-columns');delete g.dataset.bal}
    var cs=getComputedStyle(g);if(cs.display!=='grid'||!g.offsetParent)return;
    var kids=[].filter.call(g.children,function(k){return k.offsetParent!==null&&getComputedStyle(k).position!=='absolute'});
    kids.forEach(function(k){k.style.translate=''});
    if(kids.length<2)return;
    var cols=cs.gridTemplateColumns.split(' ').filter(Boolean).length;if(cols<2)return;
    var w=kids[0].getBoundingClientRect().width;
    if(!kids.every(function(k){return Math.abs(k.getBoundingClientRect().width-w)<1.5}))return;   // uniform card grids only
    var r=kids.length%cols;if(!r)return;
    if(cols>2&&kids.length<=4&&kids.length%(cols-1)===0){                       // e.g. 4 cards on 3 columns -> two rows of two
      g.style.setProperty('grid-template-columns','repeat('+(cols-1)+',minmax(0,1fr))','important');g.dataset.bal=1;return}
    var shift=(cols-r)*(w+(parseFloat(cs.columnGap)||0))/2,top=kids[kids.length-1].offsetTop;
    kids.slice(-r).forEach(function(k){if(k.offsetTop===top)k.style.translate=shift+'px 0'});
  }
  /* only containers with two or more child elements can be card grids */
  function cands(root){return [].filter.call(root.querySelectorAll('div,ul,ol'),function(g){return g.childElementCount>1&&!g.closest('svg')})}
  var page=null;
  function run(){if(!page)page=cands(document.body);page.forEach(fix);var mb=document.getElementById('mbody');if(mb&&mb.firstChild)cands(mb).forEach(fix)}
  var t;function later(){clearTimeout(t);t=setTimeout(run,80)}
  addEventListener('load',run);addEventListener('resize',later);
  var mb=document.getElementById('mbody');if(mb&&window.MutationObserver)new MutationObserver(later).observe(mb,{childList:true});
  run();
})();

/* the services menu never scrolls the page behind it */
[].forEach.call(document.querySelectorAll('.dd-m'),function(m){m.addEventListener('wheel',function(e){e.preventDefault()},{passive:false})});

/* Card videos: play muted in the card box while visible; small pause button */
(function(){var vs=[].slice.call(document.querySelectorAll('.cvid'));if(!vs.length)return;var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
function play(v){if(!v.src)v.src=v.dataset.src;var p=v.play();if(p&&p.catch)p.catch(function(){})}
vs.forEach(function(v){var b=v.parentNode.querySelector('.vpp');
 v.addEventListener('playing',function(){v.classList.add('on')});
 function sync(){var paused=v.paused;b.classList.toggle('paused',paused);b.setAttribute('aria-pressed',paused);b.setAttribute('aria-label',paused?'Play video':'Pause video')}
 v.addEventListener('play',sync);v.addEventListener('pause',sync);
 if(reduce){v.dataset.user='paused';b.classList.add('paused');b.setAttribute('aria-label','Play video')}
 b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();if(v.paused){v.dataset.user='';play(v)}else{v.dataset.user='paused';v.pause()}});
 b.addEventListener('keydown',function(e){e.stopPropagation()});
});
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(en){var v=en.target;if(en.isIntersecting){if(v.dataset.user!=='paused')play(v)}else if(!v.paused)v.pause()})},{rootMargin:'120px 0px'});vs.forEach(function(v){io.observe(v)})}
else if(!reduce)vs.forEach(play);
document.addEventListener('visibilitychange',function(){vs.forEach(function(v){if(document.hidden)v.pause();else if(v.dataset.user!=='paused'&&v.getBoundingClientRect().top<innerHeight&&v.getBoundingClientRect().bottom>0&&v.offsetParent)play(v)})});
})();

/* Smooth scrolling (desktop pointer only), card spotlight and header progress */
(function(){var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,fine=matchMedia('(pointer: fine)').matches,lenis=null,root=document.documentElement;
if(window.Lenis&&fine&&!reduce){lenis=new Lenis({lerp:.1,wheelMultiplier:1,smoothWheel:true});window.__lenis=lenis;
 (function raf(t){lenis.raf(t);requestAnimationFrame(raf)})(performance.now());
 var locks=[].slice.call(document.querySelectorAll('.modal,#drawer'));
 var sync=function(){var open=locks.some(function(el){return el.classList.contains('open')});open?lenis.stop():lenis.start()};
 if(window.MutationObserver)locks.forEach(function(el){new MutationObserver(sync).observe(el,{attributes:true,attributeFilter:['class']})});
 document.addEventListener('click',function(e){if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey)return;var a=e.target.closest('a[href*="#"]');if(!a)return;
  var u=new URL(a.href,location.href);if(u.pathname!==location.pathname||!u.hash||u.hash.length<2)return;var t=document.getElementById(decodeURIComponent(u.hash.slice(1)));
  if(!t||t.tagName==='TEMPLATE')return;e.preventDefault();lenis.scrollTo(u.hash==='#home'?0:t,{duration:1.2});history.pushState(null,'',u.hash)});
}
var bar=document.querySelector('.sprog');
if(bar){var tick=false,upd=function(){tick=false;var max=root.scrollHeight-innerHeight;bar.style.setProperty('--sp',max>0?Math.min(1,scrollY/max).toFixed(4):0)};
 addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(upd)}},{passive:true});upd()}
if(fine){var pend=null,ev=null;document.addEventListener('pointermove',function(e){ev=e;if(pend)return;pend=requestAnimationFrame(function(){pend=null;var c=ev.target.closest&&ev.target.closest('.glass.hov');if(!c)return;var r=c.getBoundingClientRect();var z=parseFloat(getComputedStyle(document.body).zoom)||1;c.style.setProperty('--mx',(ev.clientX-r.left)/z+'px');c.style.setProperty('--my',(ev.clientY-r.top)/z+'px')})},{passive:true})}
})();

/* links from the old one-page site (/#contact, /#process, /#dongle ...) */
(function(){var h=decodeURIComponent(location.hash.slice(1));if(!h||h==='book'||document.getElementById(h)||document.getElementById('t-'+h))return;
var p=location.pathname.replace(/\.html$/,'').replace(/\/index$/,'/');if(p!=='/')return;
var map={services:'/services',product:'/services#product',embedded:'/services#embedded',pcb:'/services#pcb',build:'/services#build',solutions:'/services#solutions',process:'/process',faq:'/process#faq',about:'/about',contact:'/contact',portfolio:'/services'};
location.replace(map[h]||'/services#'+h)})();


/* services side menu: shows once past the page top, highlights the service in view */
(function(){var r=document.querySelector('.srail');if(!r)return;var ind=document.createElement('span');ind.className='ind';ind.setAttribute('aria-hidden','true');r.insertBefore(ind,r.firstChild);var ls=[].slice.call(r.querySelectorAll('a')),hero=document.querySelector('.phero'),last=document.getElementById('pcb');
function upd(){var h=innerHeight,show=true,cur=null;
r.classList.toggle('show',show);ls.forEach(function(a){var s=document.getElementById(a.dataset.rail);if(s&&s.getBoundingClientRect().top<h*.45)cur=a});
ls.forEach(function(a){a.classList.toggle('on',a===cur);if(a===cur)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')});
r.classList.toggle('has',!!cur);if(cur){ind.style.width=cur.offsetWidth+'px';ind.style.height=cur.offsetHeight+'px';ind.style.transform='translate('+cur.offsetLeft+'px,'+cur.offsetTop+'px)'}}
var t=0;addEventListener('scroll',function(){if(!t)t=requestAnimationFrame(function(){t=0;upd()})},{passive:true});addEventListener('resize',upd);upd();})();

/* show our working hours in the visitor's own local time */
(function(){var els=document.querySelectorAll('[data-lhrs]');if(!els.length)return;try{var tz=Intl.DateTimeFormat().resolvedOptions().timeZone;if(!tz||tz==='Asia/Karachi')return;
 var n=new Date(),a=Date.UTC(n.getUTCFullYear(),n.getUTCMonth(),n.getUTCDate(),4),o={timeZone:tz,hour:'numeric',minute:'2-digit',hour12:true};
 var s='In your time ('+tz.split('/').pop().replace(/_/g,' ')+'): '+new Date(a).toLocaleTimeString('en-US',o)+' – '+new Date(a+8*3600e3).toLocaleTimeString('en-US',o);
 [].forEach.call(els,function(e){e.textContent=s})}catch(e){}})();


/* one-click cancel page: /contact?cancel=<time>&k=<token> (link from the confirmation email or the invite) */
(function(){var q=new URLSearchParams(location.search),t=q.get('cancel'),k=q.get('k');if(!t||!k)return;
 function esc(x){return String(x).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
 var m=document.createElement('div');m.className='modal open';m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');
 m.innerHTML='<div class="glass mbox bookbox cxbox"><button class="mclose" type="button" aria-label="Close">×</button><div class="mscroll"><span class="pill">VIDEO CONSULTATION</span><h2>Cancel your Zoom call</h2><div class="cxb" id="cxb"><p class="lead">Checking your booking…</p></div></div></div>';
 document.body.appendChild(m);document.documentElement.style.overflow='hidden';
 function close(){m.remove();document.documentElement.style.overflow='';history.replaceState(null,'',location.pathname)}
 m.querySelector('.mclose').addEventListener('click',close);m.addEventListener('click',function(e){if(e.target===m)close()});
 var box=m.querySelector('#cxb'),o={weekday:'long',day:'numeric',month:'long',hour:'numeric',minute:'2-digit',hour12:true};
 fetch('/api/booking?t='+encodeURIComponent(t)+'&k='+encodeURIComponent(k),{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).catch(function(){return null}).then(function(d){
  if(!d){box.innerHTML='<p class="lead">This call is already cancelled, or the link has expired. Nothing more to do.</p><div class="acts"><button type="button" class="btn" data-book>Book a new time</button></div>';return}
  var when=new Date(d.t).toLocaleString('en-GB',o);
  box.innerHTML='<p class="lead">Hello '+esc(d.name)+', your call is on <b>'+when+'</b> (your time). Cancel it here and the time is released straight away.</p><div class="acts"><button type="button" class="btn" id="cxgo">Yes, cancel my call</button><button type="button" class="btn-ghost" id="cxno">Keep my call</button></div>';
  box.querySelector('#cxno').addEventListener('click',close);
  box.querySelector('#cxgo').addEventListener('click',function(){var b=this;b.disabled=true;b.textContent='Cancelling…';
   fetch('/api/cancel',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({t:+t,token:k})}).then(function(r){return r.json()}).catch(function(){return null}).then(function(r){
    if(!r){b.disabled=false;b.textContent='Try again';return}
    if(r.found&&r.email)lqMail({_subject:'Zoom call cancelled: '+d.name+' – '+r.pk,'Status':'CANCELLED','Islamabad time':r.pk,'Name':d.name,'email':r.email,'Note':'The client cancelled. The time is free again on the website.',_autoresponse:'Hello '+d.name+',\n\nYour Zoom call with Linqore ('+r.pk+') is cancelled.\nYou can book a new time any time: '+location.origin+'/contact\n\nLinqore Engineering'});
    box.innerHTML='<p class="lead"><b>Your call is cancelled.</b> We have both been emailed, and the time is free again. Want another time?</p><div class="acts"><button type="button" class="btn" data-book>Book a new time</button></div>'})})});
 m.addEventListener('click',function(e){if(e.target.closest('[data-book]')){close()}});
})();
