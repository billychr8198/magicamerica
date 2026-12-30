/* When each reminder should ring, and the way it reaches this device: from the reminder server while the app is closed,
   or from the page itself while it is open. */
(function(){
const S=Store,K='moa-bell',MIN=6e4,p2=n=>String(n).padStart(2,'0');
const dev=()=>{try{return JSON.parse(localStorage.getItem(K))||{}}catch(e){return{}}},keep=o=>{try{localStorage.setItem(K,JSON.stringify({...dev(),...o}))}catch(e){}};
const at=(d,m)=>{const [y,a,b]=d.split('-').map(Number);return+new Date(y,a-1,b,0,m)};
const back=(d,n)=>{const t=new Date(d+'T00:00:00Z');return new Date(+t-n*864e5).toISOString().slice(0,10)};
const due=q=>at(q.d,q.s??1439),morn=()=>S.S.bell?.m??540,hm=m=>p2(m/60|0)+'.'+p2(m%60);
/* the moments for one reminder. Without a time of day everything happens in the morning. */
function times(q){const L=[];for(const c of q.a){const [,m,d]=ALERTS[c];if(d)L.push([c,at(back(q.d,d),morn())]);else if(q.s!=null)L.push([c,due(q)-m*MIN]);else if(c==='0')L.push([c,at(q.d,morn())])}
  return L.sort((a,b)=>a[1]-b[1]).filter((x,i,A)=>!i||x[1]!==A[i-1][1])}
const dayOf=t=>{const d=new Date(t);return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5};
function words(q,t){const n=Date.parse(q.d+'T00:00:00Z')/864e5-dayOf(t),w=new Intl.DateTimeFormat('en-US',{weekday:'long',month:'long',day:'numeric',timeZone:'UTC'}).format(new Date(q.d+'T00:00:00Z')),k=REMTYPES[q.k],left=Math.round((due(q)-t)/MIN);
  const day=n<=0?'today':n===1?'tomorrow':n<7?'on '+w.split(',')[0]:'on '+w,tm=q.s==null?'':` at ${hm(q.s)}`;
  const when=q.s!=null&&left<=1?'now':q.s!=null&&left<=185?`in ${left>=60?(left/60===Math.round(left/60)?left/60+(left===60?' hour':' hours'):Math.floor(left/60)+' h '+left%60+' min'):left+' minutes'}, at ${hm(q.s)}`:day+tm;
  return`${k[0]}${k[2]?' '+k[2]:''} ${when}.${q.p&&S.sub(q.p)?` ${S.sub(q.p).t}.`:''}${q.k==='appointment'&&q.l&&!/^https?:/.test(q.l)?` ${q.l}.`:''}`}
/* everything that still has to ring, soonest first */
function list(now=Date.now()){const O=S.rem().filter(q=>!q.dn),out=[],url=new URL('./#today',location.href).href,badge=t=>O.filter(q=>q.k!=='appointment'&&Date.parse(q.d+'T00:00:00Z')/864e5<=dayOf(t)).length;
  for(let q of O){for(let k=0;k<(q.r?6:1);k++){for(const [c,t] of times(q))if(t>now)out.push({at:t,title:q.t,body:words(q,t),tag:q.id+'-'+c+(k?'-'+q.d:''),url,badge:badge(t)});
      if(q.k!=='appointment'&&q.a.length&&!k){const t=at(back(q.d,-1),morn());if(t>now)out.push({at:t,title:q.t,body:'Still open. It was due yesterday. Do it now, or give it a new date.',tag:q.id+'-late',url,badge:badge(t)})}
      if(!q.r)break;q={...q,d:S.nextDate(q)}}}
  return out.sort((a,b)=>a.at-b.at).slice(0,200)}
const ios=()=>/iPhone|iPad|iPod/.test(navigator.userAgent)||(/Mac/.test(navigator.platform)&&navigator.maxTouchPoints>1),app=()=>matchMedia('(display-mode:standalone)').matches||navigator.standalone===true;
const can=()=>'Notification'in window&&'serviceWorker'in navigator&&isSecureContext,push=()=>can()&&'PushManager'in window;
const state=()=>ios()&&!app()?'home':!can()?'no':Notification.permission==='denied'?'blocked':dev().on&&Notification.permission==='granted'?'on':'off';
const server=()=>S.S.bell?.s||'',ring=()=>S.S.bell?.r;
async function call(method,path,body,base=server()){const c=new AbortController,t=setTimeout(()=>c.abort(),15000);try{const r=await fetch(base+path,{method,signal:c.signal,cache:'no-store',headers:body?{'content-type':'application/json'}:{},body:body?JSON.stringify(body):undefined});const j=await r.json().catch(()=>({}));if(!r.ok)throw Error(j.error||'http '+r.status);return j}finally{clearTimeout(t)}}
const un64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)),b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const reg=async()=>{const r=await navigator.serviceWorker.register('sw.js');await navigator.serviceWorker.ready;return r};
/* this device's own address at Apple, Google or Mozilla. It belongs to one server, so another server needs a new one. */
async function subscribe(){if(!push())return null;const r=await reg(),{key}=await call('GET','/key'),k=un64(key);let s=await r.pushManager.getSubscription();if(s){const o=s.options?.applicationServerKey;if(!o||b64(o)!==b64(k)){await s.unsubscribe();s=null}}
  s??=await r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:k});const j=s.toJSON();return{endpoint:s.endpoint,p256dh:j.keys.p256dh,auth:j.keys.auth}}
const B=window.Bell={times,words,list,due,at,state,server,app,ios,info:null,err:'',on:()=>state()==='on',
 async enable(){const p=await Notification.requestPermission();if(p!=='granted')return false;await reg();keep({on:true,last:Date.now(),hash:''});if(server())await B.sync(true);B.badge();return true},
 async disable(){const s=await navigator.serviceWorker.getRegistration().then(r=>r?.pushManager?.getSubscription()).catch(()=>null);if(s){if(server()&&ring())await call('DELETE','/ring/'+ring(),{ep:s.endpoint}).catch(()=>{});await s.unsubscribe().catch(()=>{})}keep({on:false,hash:''});navigator.clearAppBadge?.().catch(()=>{});await B.sync(true)},
 /* accept what people paste, and make sure that it is this kind of server */
 async connect(text){const t=text.trim().replace(/\/+$/,'');let u;try{u=new URL(/^https?:/.test(t)?t:'https://'+t).origin}catch(e){throw Error('That is not a complete address. It ends in workers.dev.')}
  const j=await call('GET','/key',null,u).catch(e=>{throw Error(e.message==='site'?'That server belongs to another website.':'There is no answer from that address. A new server can need a minute. Then try again.')});if(j.app!=='magic-reminders')throw Error('That address is not a reminder server.');
  S.setBell({s:u});keep({hash:''});await B.sync(true)},
 async test(){if(server()){const s=await subscribe();await call('PUT','/ring/'+ring(),{sub:s});await call('POST','/ring/'+ring()+'/test',{ep:s.endpoint,url:new URL('./#today',location.href).href});return'push'}
  const r=await reg();setTimeout(()=>r.showNotification('Notifications work',{body:'Your reminders will look like this.',tag:'test',icon:'assets/icon-192.png'}),5000);return'page'},
 /* the number on the app icon: what is late or due today */
 badge(){if(S.practice||!dev().on)return;const n=S.rem().filter(q=>!q.dn&&q.k!=='appointment'&&Date.parse(q.d+'T00:00:00Z')/864e5<=dayOf(Date.now())).length;(n?navigator.setAppBadge?.(n):navigator.clearAppBadge?.())?.catch?.(()=>{})},
 /* send the list when it has changed. Wait until the account has brought in what other devices did. */
 async sync(now){if(S.practice||!server()||!ring()||!navigator.onLine)return;if(S.acct&&['loading','syncing','offline'].includes(Cloud.state)&&!now)return;if(B.busy){B.again=true;return}
  const items=list(),ver=Math.max(0,...S.S.rem.map(q=>q.u||0)),h=JSON.stringify([server(),ring(),ver,morn(),new Date().getTimezoneOffset(),B.on(),items.map(i=>i.tag+i.at+i.body+i.badge)]),hash=String([...h].reduce((a,c)=>(a*31+c.charCodeAt(0))|0,7))+h.length,d=dev();
  if(d.hash===hash&&Date.now()-(d.sent||0)<6*36e5&&!now)return;B.busy=true;
  try{const sub=B.on()&&push()?await subscribe():null;B.info=await call('PUT','/ring/'+ring(),{ver,items,...(sub?{sub}:{})});B.err='';keep({hash,sent:Date.now()})}catch(e){B.err=e.name==='NotAllowedError'?'This device did not allow notifications.':e.message==='devices'?'Too many devices are connected.':'The reminder server did not answer. It is tried again later.';keep({hash:''})}
  finally{B.busy=false;window.dispatchEvent(new CustomEvent('moa-bell'));if(B.again){B.again=false;later()}}}};
let tm;const later=(ms=2500)=>{clearTimeout(tm);tm=setTimeout(()=>{B.badge();B.sync()},ms)};
for(const e of ['moa-save','moa-remote','moa-cloud','moa-mode','online'])addEventListener(e,()=>later());
document.addEventListener('visibilitychange',()=>{if(!document.hidden){later(800);ring_()}});
/* while the page is open: a message on the page, or a notification when it is in the background and no server does that */
function ring_(){if(S.practice)return;const now=Date.now(),was=Math.max(dev().last||now,now-15*MIN);keep({last:now});for(const i of list(was).filter(i=>i.at<=now)){if(!document.hidden)window.dispatchEvent(new CustomEvent('moa-due',{detail:i}));else if(B.on()&&!server())navigator.serviceWorker.getRegistration().then(r=>r?.showNotification(i.title,{body:i.body,tag:i.tag,icon:'assets/icon-192.png',data:{url:i.url}})).catch(()=>{})}}
setInterval(ring_,20000);if(can())navigator.serviceWorker.addEventListener('message',e=>{if(e.data?.open&&e.data.open.startsWith(new URL('./',location.href).href))location.href=e.data.open});
if(can()&&dev().on)reg().catch(()=>{});later(4000);
})();
