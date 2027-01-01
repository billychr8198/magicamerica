/* Data, dates and the reward rules. Everything is worked out from the lists themselves. */
(function(){
const KEY='magic-of-america-2027',KEYP=KEY+'-practice',YEAR=2027,DAYS=365,PRICE=60,HABIT=2,TPRICE=120,TMAX=20,RPRICE=150,SPRICE=60,HOURG=5,DUEG=5,FULL=3,PRIZES={'gift-open':50,'uurwerk-84':168,'precinct60-84':168,'rodeorush-90':180};
const p2=n=>String(n).padStart(2,'0');
const D=i=>new Date(Date.UTC(YEAR,0,1+i));
const iso=i=>D(i).toISOString().slice(0,10);
const idx=s=>Math.round((Date.parse(s+'T00:00:00Z')-Date.UTC(YEAR,0,1))/864e5);
const fmt=(i,o)=>new Intl.DateTimeFormat('en-US',{timeZone:'UTC',...o}).format(D(i));
const MLEN=[31,28,31,30,31,30,31,31,30,31,30,31],MST=MLEN.reduce((a,l,i)=>(a.push(i?a[i-1]+MLEN[i-1]:0),a),[]);
const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
const realToday=()=>{const n=new Date();return Math.round((Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())-Date.UTC(YEAR,0,1))/864e5)};
const blank=()=>({v:2,su:0,w:0,last:0,lastP:0,lastU:0,lastN:0,lastR:0,pics:{},out:{days:{},head:false,pics:{}},start:null,days:{},buys:[],cats:[],subs:[],rem:[],wish:[],own:{},bell:null,set:{sound:true,vol:.6,tune:'america-the-beautiful',name:''}});
let practice=false,S,mem={},cache=null,cacheT=null;
/* Each task, note and finish mark carries the time of its last change (u, ju, fu), and deleted tasks leave a mark (del).
   Two devices can then change the same day, and mergeDay puts both versions together. */
/* m is the answer in the Private tab: 0 none, 1 yes, 2 no */
/* q holds the journal answers (question number to {x: text, u}), z the meditations (id to {k: which one, m: minutes, x: removed, u}) */
/* w holds the rounds of the focus timer: s and e minutes, x name, c category, p course, k the task on this day,
   g general focus (kept, but not counted), r removed, u last change. One round with a pause in it has several parts: id-0, id-1. */
const EMPTY=()=>({t:[],f:false,j:'',m:0,fu:0,ju:0,mu:0,del:{},q:{},z:{},w:{}});
const mapOf=(o,f)=>Object.fromEntries(Object.entries(o||{}).sort((a,b)=>a[0]<b[0]?-1:1).map(([k,v])=>[k,f(v)]));
const ans=v=>({x:v.x||'',u:v.u||1}),sat=v=>({k:v.k||'',m:v.m||0,x:!!v.x,u:v.u||1}),foc=v=>({s:v.s,e:v.e,x:v.x||'',c:v.c||'study',p:v.p||'',k:v.k||'',g:!!v.g,r:!!v.r,u:v.u||1});
const norm=d=>({t:[...d.t].sort((a,b)=>a.o-b.o||(a.id<b.id?-1:1)).map(t=>({id:t.id,x:t.x,s:t.s,e:t.e,c:t.c,p:t.p||'',...(t.r?{r:t.r}:{}),d:t.d,u:t.u||1,o:t.o||1})),f:d.f,j:d.j,m:d.m||0,fu:d.fu||0,ju:d.ju||0,mu:d.mu||0,del:Object.fromEntries(Object.entries(d.del||{}).sort((a,b)=>a[0]<b[0]?-1:1)),q:mapOf(d.q,ans),z:mapOf(d.z,sat),w:mapOf(d.w,foc)});
const str=d=>JSON.stringify(norm(d||EMPTY()));
const NONE=JSON.stringify(EMPTY());
const later=(a,b,k)=>{const x=a[k]||0,y=b[k]||0;return x>y||(x===y&&JSON.stringify(a)>=JSON.stringify(b))};
function mergeDay(a,b,w=0){a=norm(a||EMPTY());b=norm(b||EMPTY());const del={},m=new Map();
  for(const q of [a,b]){for(const k in q.del)if(q.del[k]>w)del[k]=Math.max(del[k]||0,q.del[k]);for(const t of q.t){const h=m.get(t.id);if(!h||later(t,h,'u'))m.set(t.id,t)}}
  const pick=(v,k)=>{const p=a[k]>b[k]?a:b[k]>a[k]?b:String(a[v])>=String(b[v])?a:b;return p[k]>w?[p[v],p[k]]:[v==='f'?false:v==='m'?0:'',0]};
  const [f,fu]=pick('f','fu'),[j,ju]=pick('j','ju'),[m2,mu]=pick('m','mu');
  const both=v=>{const o={};for(const d of [a,b])for(const k in d[v]){const e=d[v][k];if(e.u>w&&(!o[k]||later(e,o[k],'u')))o[k]=e}return o};
  return norm({t:[...m.values()].filter(t=>t.u>w&&!(del[t.id]>=t.u)),f,j,m:m2,fu,ju,mu,del,q:both('q'),z:both('z'),w:both('w')})}
/* Categories (cats) and courses, projects and assignments (subs). Removing one only hides it (x), so that old days keep its name. */
const items=a=>(a||[]).map(q=>({id:q.id,t:q.t,k:q.k,h:!!q.h,c:q.c||'',x:!!q.x,u:q.u||1,o:q.o||1})).sort((x,y)=>x.o-y.o||(x.id<y.id?-1:1));
const mergeItems=(a,b,w)=>{const m=new Map();for(const q of [...items(a),...items(b)]){if(q.u<=w)continue;const h=m.get(q.id);if(!h||later(q,h,'u'))m.set(q.id,q)}return items([...m.values()])};
/* Reminders: k type, d date, s and e minutes, l place or link, n note, p course, a when to notify, h minutes of work needed,
   r repeat with rm the day of the month, dn when it was done, x removed. A removed one keeps only its mark. */
/* y: the days (1 is January 1) on which finishing this one in time brought gems */
const paid=q=>q.y?.length?{y:[...new Set(q.y)].sort((a,b)=>a-b)}:{};
const rems=a=>(a||[]).map(q=>q.x?{id:q.id,x:true,...paid(q),u:q.u||1,o:q.o||1}:{id:q.id,t:q.t,k:q.k,...paid(q),d:q.d,s:q.s??null,e:q.e??null,l:q.l||'',n:q.n||'',p:q.p||'',a:[...(q.a||[])],h:q.h||0,r:q.r||'',rm:q.rm||0,dn:q.dn||0,x:false,u:q.u||1,o:q.o||1}).sort((x,y)=>x.o-y.o||(x.id<y.id?-1:1));
const mergeRems=(a,b,w)=>{const m=new Map();for(const q of [...rems(a),...rems(b)]){if(q.u<=w)continue;const h=m.get(q.id);if(!h||later(q,h,'u'))m.set(q.id,q)}return rems([...m.values()])};
/* bell: the address of the reminder server, the secret name of this person's list there, and the hour of morning reminders */
const bellOf=b=>b&&b.r?{s:b.s||'',r:b.r,m:b.m??540,u:b.u||1}:null;
const mergeBell=(a,b)=>{a=bellOf(a);b=bellOf(b);return!a?b:!b?a:later(a,b,'u')?a:b};
/* What was bought: g is the price at that time, x means taken back */
const buyOf=b=>({id:b.id,on:b.on,a:b.a||1,...(b.g!=null?{g:b.g}:{}),...(b.x?{x:1}:{})});
/* wish: the user's own rewards with their price. own: single choices that follow the account: open (the opening was seen),
   vow (the promise for the year), timer (the timer that was committed to, b its hours at that moment), wear (the eagle's outfit). */
const wishes=a=>(a||[]).map(q=>({id:q.id,t:q.t,g:q.g,x:!!q.x,u:q.u||1,o:q.o||1})).sort((x,y)=>x.o-y.o||(x.id<y.id?-1:1));
const mergeWish=(a,b,w)=>{const m=new Map();for(const q of [...wishes(a),...wishes(b)]){if(q.u<=w)continue;const h=m.get(q.id);if(!h||later(q,h,'u'))m.set(q.id,q)}return wishes([...m.values()])};
const OWN=['open','timer','vow','wear'],owns=o=>{const r={};for(const k of OWN)if(o?.[k])r[k]={v:o[k].v||'',b:o[k].b||0,at:o[k].at||1,u:o[k].u||1};return r};
const mergeOwn=(a,b,w)=>{a=owns(a);b=owns(b);const r={};for(const k of OWN)for(const e of [a[k],b[k]])if(e&&e.u>w&&(!r[k]||later(e,r[k],'u')))r[k]=e;return r};
function mergeHead(a,b){const w=Math.max(a.w||0,b.w||0),m=new Map(),st=(a.su||0)===(b.su||0)?((a.start??999)<=(b.start??999)?a:b):(a.su||0)>(b.su||0)?a:b;
  for(const x of [...(a.buys||[]),...(b.buys||[])]){if((x.a||1)<=w)continue;const h=m.get(x.id);if(!h||(x.a||1)>h.a||((x.a||1)===h.a&&x.on<h.on))m.set(x.id,buyOf(x))}
  const ok=(st.su||0)>w||(!st.su&&!w);return{start:ok?st.start??null:null,su:ok?st.su||0:0,buys:[...m.values()].sort((x,y)=>x.on-y.on||(x.id<y.id?-1:1)),cats:mergeItems(a.cats,b.cats,w),subs:mergeItems(a.subs,b.subs,w),rem:mergeRems(a.rem,b.rem,w),wish:mergeWish(a.wish,b.wish,w),own:mergeOwn(a.own,b.own,w),bell:mergeBell(a.bell,b.bell),w}}
const head=o=>({start:o.start??null,su:o.su||0,buys:(o.buys||[]).map(buyOf).sort((x,y)=>x.on-y.on||(x.id<y.id?-1:1)),cats:items(o.cats),subs:items(o.subs),rem:rems(o.rem),wish:wishes(o.wish),own:owns(o.own),bell:bellOf(o.bell),w:o.w||0});
const get=k=>{try{return localStorage.getItem(k)}catch(e){return mem[k]||null}};
const put=(k,v)=>{try{localStorage.setItem(k,v);return true}catch(e){mem[k]=v;return false}};
const del=k=>{try{localStorage.removeItem(k)}catch(e){}delete mem[k]};
const okId=v=>typeof v==='string'&&/^[\w-]{1,24}$/.test(v);
const okRound=v=>/^[\w-]{1,48}$/.test(v);
const cleanItems=(a,cat)=>(Array.isArray(a)?a:[]).filter(q=>q&&okId(q.id)&&String(q.t||'').trim()).slice(0,400).map((q,i)=>({id:q.id,t:String(q.t).trim().slice(0,60),k:cat?(COLORS[q.k]?+q.k:0):(SUBTYPES[q.k]?q.k:'course'),h:!!q.h,c:okId(q.c)?q.c:'',x:!!q.x,u:+q.u||1,o:+q.o||i+1}));
const okDate=v=>typeof v==='string'&&/^20\d\d-\d\d-\d\d$/.test(v)&&!isNaN(Date.parse(v+'T00:00:00Z'));
const mins=v=>v==null||v===''||!isFinite(+v)?null:Math.max(0,Math.min(1439,Math.round(+v)));
const cleanY=q=>{const y=(Array.isArray(q.y)?q.y:[]).filter(n=>Number.isInteger(n)&&n>0&&n<366).slice(0,400);return y.length?{y}:{}};
const cleanWish=a=>(Array.isArray(a)?a:[]).filter(q=>q&&okId(q.id)&&String(q.t||'').trim()).slice(0,300).map((q,i)=>({id:q.id,t:String(q.t).trim().slice(0,80),g:Math.max(1,Math.min(99999,Math.round(+q.g)||1)),x:!!q.x,u:+q.u||1,o:+q.o||i+1}));
const cleanOwn=o=>{const r={};for(const k of OWN){const e=o?.[k];if(e&&typeof e==='object')r[k]={v:String(e.v||'').slice(0,k==='vow'?1000:40),b:Math.max(0,+e.b||0),at:+e.at||1,u:+e.u||1}}return r};
const cleanRem=a=>(Array.isArray(a)?a:[]).filter(q=>q&&okId(q.id)&&(q.x||(okDate(q.d)&&String(q.t||'').trim()))).slice(0,1500).map((q,i)=>q.x?{id:q.id,x:true,...cleanY(q),u:+q.u||1,o:+q.o||i+1}:{id:q.id,...cleanY(q),t:String(q.t).trim().slice(0,140),k:REMTYPES[q.k]?q.k:'todo',d:q.d,s:mins(q.s),e:mins(q.e),l:String(q.l||'').slice(0,300),n:String(q.n||'').slice(0,2000),p:okId(q.p)?q.p:'',a:(Array.isArray(q.a)?q.a:[]).filter(k=>ALERTS[k]),h:Math.max(0,Math.min(60000,Math.round(+q.h)||0)),r:REPEATS[q.r]?q.r:'',rm:Math.max(0,Math.min(31,+q.rm||0)),dn:+q.dn||0,x:false,u:+q.u||1,o:+q.o||i+1});
const cleanBell=b=>b&&typeof b.r==='string'&&/^[\w-]{20,64}$/.test(b.r)?{s:/^https:\/\/[\w.-]+(:\d+)?$|^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(b.s||'')?b.s:'',r:b.r,m:mins(b.m)??540,u:+b.u||1}:null;
const clean=o=>{const b=blank();if(!o||typeof o!=='object')return b;
  b.start=Number.isInteger(o.start)?Math.max(0,Math.min(364,o.start)):null;b.set={...b.set,...(o.set||{})};b.sim=Number.isInteger(o.sim)?o.sim:undefined;
  for(const [k,d] of Object.entries(o.days||{})){if(!/^2027-\d\d-\d\d$/.test(k)||!d)continue;
    b.days[k]={t:(Array.isArray(d.t)?d.t:[]).map(t=>({id:String(t.id||uid()),x:String(t.x||'').slice(0,300),s:t.s==null?null:+t.s,e:t.e==null?null:+t.e,c:okId(t.c)?t.c:'work',p:okId(t.p)?t.p:'',...(okId(t.r)?{r:t.r}:{}),d:!!t.d,u:+t.u||1,o:+t.o||0})).map((t,i)=>({...t,o:t.o||i+1})),f:!!d.f,j:String(d.j||'').slice(0,20000),m:d.m===1||d.m===2?d.m:0,fu:+d.fu||(d.f?1:0),ju:+d.ju||(d.j?1:0),mu:+d.mu||(d.m?1:0),del:Object.fromEntries(Object.entries(d.del||{}).filter(x=>+x[1]>0).map(([k,v])=>[k,+v])),
      q:Object.fromEntries(Object.entries(d.q||{}).filter(([n,v])=>/^\d{1,3}$/.test(n)&&v&&typeof v==='object').map(([n,v])=>[n,{x:String(v.x||'').slice(0,20000),u:+v.u||1}])),
      z:Object.fromEntries(Object.entries(d.z||{}).filter(([n,v])=>okId(n)&&v&&typeof v==='object').map(([n,v])=>[n,{k:String(v.k||'').slice(0,80),m:Math.max(0,Math.min(600,Math.round(+v.m)||0)),x:!!v.x,u:+v.u||1}])),
      w:Object.fromEntries(Object.entries(d.w||{}).filter(([n,v])=>okRound(n)&&v&&mins(v.s)!=null&&+v.e>+v.s).map(([n,v])=>[n,{s:mins(v.s),e:Math.min(1440,Math.round(+v.e)),x:String(v.x||'').slice(0,300),c:okId(v.c)?v.c:'study',p:okId(v.p)?v.p:'',k:okId(v.k)?v.k:'',g:!!v.g,r:!!v.r,u:+v.u||1}]))}}
  b.su=+o.su||(b.start==null?0:1);b.w=+o.w||0;b.last=+o.last||0;b.lastP=+o.lastP||0;b.lastU=+o.lastU||0;b.lastN=+o.lastN||0;b.lastR=+o.lastR||0;b.pics=Object.fromEntries(Object.entries(o.pics||{}).map(([k,v])=>[k,+v||0]));b.out={days:{...(o.out?.days||{})},head:!!o.out?.head,pics:{...(o.out?.pics||{})}};
  b.buys=(Array.isArray(o.buys)?o.buys:[]).filter(x=>x&&typeof x.id==='string').map(x=>buyOf({id:x.id.slice(0,80),on:+x.on||0,a:+x.a||1,...(x.g!=null&&isFinite(+x.g)?{g:Math.max(0,Math.round(+x.g))}:{}),x:x.x}));b.cats=cleanItems(o.cats,true);b.subs=cleanItems(o.subs,false);b.rem=cleanRem(o.rem);b.wish=cleanWish(o.wish);b.own=cleanOwn(o.own);b.bell=cleanBell(o.bell);return b};
const uid=()=>Math.random().toString(36).slice(2,9);
/* Which year is open: practice, an account's copy on this device, or the plain one */
let acct=null;try{acct=JSON.parse(get(KEY+'-account'))}catch(e){}
const slotKey=()=>practice?KEYP:acct?KEY+'-u-'+acct.uid:KEY;
const read=k=>{let o=null;try{o=JSON.parse(get(k))}catch(e){}return clean(o)};
let seen={},seenHead='';
const remember=()=>{seen={};for(const k in S.days)seen[k]=str(S.days[k]);seenHead=JSON.stringify(head(S))};
const load=()=>{S=read(slotKey());cache=null;remember()};
const persist=()=>{cache=null;const ok=put(slotKey(),JSON.stringify(S));if(!ok&&!persist.warned){persist.warned=true;window.dispatchEvent(new CustomEvent('moa-nosave'))}};
/* Find what changed since the last save and give it the current time. A change always beats the version it was made from. */
function stamp(){const now=Date.now(),w=S.w;
  for(const k of new Set([...Object.keys(S.days),...Object.keys(seen)])){const d=S.days[k]||(S.days[k]=EMPTY()),n=str(d);if(n===(seen[k]||NONE))continue;const b=JSON.parse(seen[k]||NONE),old=new Map(b.t.map(t=>[t.id,t]));d.del??={};
    d.t.forEach((t,i)=>{const q=old.get(t.id);if(!q||['x','s','e','c','p','r','d'].some(z=>t[z]!==q[z]))t.u=Math.max(now,(q?.u||0)+1,(d.del[t.id]||0)+1,w+1);t.o||=now+i;old.delete(t.id)});
    for(const [id,q] of old)d.del[id]=Math.max(now,q.u+1);
    if(d.f!==b.f)d.fu=Math.max(now,b.fu+1,w+1);if(d.j!==b.j)d.ju=Math.max(now,b.ju+1,w+1);if((d.m||0)!==b.m)d.mu=Math.max(now,b.mu+1,w+1);
    for(const [v,f] of [['q',ans],['z',sat],['w',foc]]){d[v]??={};for(const n in d[v]){const e=d[v][n],o=b[v][n],same=o&&JSON.stringify({...f(e),u:0})===JSON.stringify({...o,u:0});if(!o&&v==='q'&&!e.x)delete d[v][n];else if(!same&&!(v==='w'&&e.u>(o?.u||0)&&e.u>w))e.u=Math.max(now,(o?.u||0)+1,w+1)}}
    S.out.days[k]=1;seen[k]=str(d)}
  const h=JSON.parse(seenHead);if((S.start??null)!==h.start&&(S.su||0)===h.su)S.su=Math.max(now,h.su+1,w+1);S.buys.forEach(x=>{x.a||=Math.max(now,w+1)});const nh=JSON.stringify(head(S));if(nh!==seenHead){S.out.head=true;seenHead=nh}}
const save=()=>{if(!practice)stamp();persist();if(!practice)window.dispatchEvent(new CustomEvent('moa-save'))};
/* Bring in a version from the account or from another tab. Tells the page only when something is really different. */
function absorb(days,hd,from){if(practice)return false;stamp();let ch=false;if(hd){const m=mergeHead(head(S),head(hd));const ms=JSON.stringify(m);if(ms!==JSON.stringify(head(S))){const nw=m.w>S.w;Object.assign(S,m);ch=true;if(nw)for(const k in S.days){const q=mergeDay(S.days[k],null,S.w);if(str(q)!==str(S.days[k])){S.days[k]=q;seen[k]=str(q)}}}if(from==='cloud')S.out.head=ms!==JSON.stringify(head(hd));seenHead=ms}
  for(const k in days){const m=mergeDay(S.days[k],days[k],S.w),ms=str(m);if(ms!==str(S.days[k])){S.days[k]=m;ch=true}seen[k]=ms;if(from==='cloud'){if(ms===str(days[k]))delete S.out.days[k];else S.out.days[k]=1}}
  if(ch||from)persist();if(ch)window.dispatchEvent(new CustomEvent('moa-remote'));return ch}
/* A wipe has to be later than every change it removes, also those from a device whose clock runs ahead */
const newest=()=>{let m=Math.max(Date.now(),S.w+1,S.su||0);S.buys.forEach(b=>m=Math.max(m,b.a||0));[...S.cats,...S.subs,...S.rem,...S.wish,...Object.values(S.own)].forEach(q=>m=Math.max(m,q.u||0));for(const k in S.days){const d=S.days[k];m=Math.max(m,d.fu||0,d.ju||0,d.mu||0,...d.t.map(t=>t.u||0),...Object.values(d.q||{}).map(e=>e.u||0),...Object.values(d.z||{}).map(e=>e.u||0),...Object.values(d.w||{}).map(e=>e.u||0),...Object.values(d.del||{}))}return m};
practice=get(KEY+'-mode')==='practice';load();
const today=()=>practice?Math.min(364,S.sim||0):realToday();
const day=i=>S.days[iso(i)]||EMPTY();
const edit=i=>S.days[iso(i)]||(S.days[iso(i)]={...EMPTY()});
const pct=i=>{const t=day(i).t;return t.length?t.filter(x=>x.d).length/t.length*100:0};
/* Compare whole numbers, so 3 of 4 is exactly 75% and never 74.999 */
/* A perfect day needs a list of at least three tasks. This rule started on January 2. */
const isShort=(all,i)=>i>0&&all>0&&all<FULL;
const tier=(done,all,i=0)=>{if(!all)return TIERS[0];const v=done*100;return v>=100*all?TIERS[isShort(all,i)?3:4]:v>=75*all?TIERS[3]:v>=50*all?TIERS[2]:v>=30*all?TIERS[1]:TIERS[0]};
const tierOf=i=>{const t=day(i).t;return tier(t.filter(x=>x.d).length,t.length,i)};
const startDay=()=>S.start==null?Math.max(0,Math.min(364,firstUse())):S.start;
const firstUse=()=>{const k=Object.keys(S.days).filter(k=>S.days[k].t.length).sort()[0];const t=Math.max(0,today());return k?Math.min(idx(k),t):t};
const counts=i=>{const t=today();return i>=startDay()&&(i<t||(i===t&&day(i).f))};
const byDay=[];CARDS.forEach(c=>byDay[c.day]=c);const byId=Object.fromEntries(CARDS.map(c=>[c.id,c]));
/* The six first categories are in words.js. What the user changes is stored on top of them. */
const DEF=Object.entries(KINDS).map(([id,t],i)=>({id,t,k:i,h:HOURKINDS.includes(id),c:'',x:false,u:0,o:i+1}));
const allCats=()=>{const m=new Map(DEF.map(q=>[q.id,q]));S.cats.forEach(q=>m.set(q.id,q));return[...m.values()].sort((a,b)=>a.o-b.o)};
const cats=()=>allCats().filter(q=>!q.x),cat=id=>S.cats.find(q=>q.id===id)||DEF.find(q=>q.id===id)||{id,t:'Other',k:5,h:false,x:true};
const subs=()=>S.subs.filter(q=>!q.x).sort((a,b)=>a.t.localeCompare(b.t)),sub=id=>S.subs.find(q=>q.id===id)||null;
/* Reminders */
const rem=()=>S.rem.filter(q=>!q.x),oneRem=id=>S.rem.find(q=>q.id===id&&!q.x)||null;
function setRem(id,patch){let q=S.rem.find(x=>x.id===id);if(!q){q={id:id||uid(),t:'',k:'todo',d:iso(Math.max(0,today())),s:null,e:null,l:'',n:'',p:'',a:[],h:0,r:'',rm:0,dn:0,x:false,u:0,o:Date.now()};S.rem.push(q)}
  Object.assign(q,patch);q.u=Math.max(Date.now(),(q.u||0)+1,S.w+1);save();return q}
/* the next date of something that repeats */
function nextDate(q){const t=new Date(q.d+'T00:00:00Z');if(q.r==='month'){const m=t.getUTCMonth()+1,y=t.getUTCFullYear()+(m>11?1:0),n=new Date(Date.UTC(y,m%12+1,0)).getUTCDate();return new Date(Date.UTC(y,m%12,Math.min(q.rm||t.getUTCDate(),n))).toISOString().slice(0,10)}
  return new Date(+t+(q.r==='week2'?14:7)*864e5).toISOString().slice(0,10)}
const setBell=patch=>{S.bell={s:'',r:[...crypto.getRandomValues(new Uint8Array(20))].map(v=>v.toString(16).padStart(2,'0')).join(''),m:540,...S.bell,...patch,u:Math.max(Date.now(),(S.bell?.u||0)+1)};save();return S.bell};
function setItem(list,id,patch){const L=S[list];let q=L.find(x=>x.id===id);if(!q){const d=list==='cats'&&DEF.find(x=>x.id===id);q=d?{...d}:{id:id||uid(),t:'',k:list==='cats'?0:'course',h:false,c:'',x:false,u:0,o:Date.now()};L.push(q)}
  Object.assign(q,patch);q.u=Math.max(Date.now(),(q.u||0)+1,S.w+1);save();return q}
/* ---- Rounds of the focus timer ---- */
const partOf=id=>id.replace(/-\d+$/,'');
/* the parts of a round on the calendar of 2027, in whole minutes and cut at midnight */
function parts(seg){const L=[];for(let i=0;i+1<seg.length;i+=2){let a=Math.round(seg[i]/6e4)*6e4;const b=Math.round(seg[i+1]/6e4)*6e4;
  while(a<b){const d=new Date(a),m=new Date(a);m.setHours(24,0,0,0);const z=Math.min(b,+m),k=d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate()),s=d.getHours()*60+d.getMinutes(),e=z===+m?1440:Math.min(1440,s+Math.round((z-a)/6e4)),q=L[L.length-1];
    if(q&&q.k===k&&q.e>=s)q.e=Math.max(q.e,e);else if(d.getFullYear()===YEAR&&e>s)L.push({k,s,e});a=z}}return L}
/* Take over new and changed rounds. The newest change wins, also when the change was made here. Returns the rounds that are new. */
function focusIn(log){if(practice)return[];const have=new Map(),fresh=[];let ch=false;
  for(const k in S.days)for(const id in S.days[k].w||{}){const r=partOf(id),h=have.get(r)||{u:0,at:[]};h.u=Math.max(h.u,S.days[k].w[id].u);h.at.push([k,id]);have.set(r,h)}
  for(const e of log){if(!e||!okRound(e.id||'')||!Array.isArray(e.seg)||!(e.u>S.w))continue;const h=have.get(e.id);if(h&&h.u>=e.u)continue;const P=parts(e.seg);if(!P.length&&!h)continue;const keep=new Set();ch=true;
    P.forEach((q,j)=>{const id=e.id+'-'+j,d=S.days[q.k]??=EMPTY();keep.add(q.k+id);(d.w??={})[id]={s:q.s,e:q.e,x:String(e.x||'').slice(0,300),c:okId(e.c)?e.c:'study',p:okId(e.p)?e.p:'',k:okId(e.k)?e.k:'',g:!!e.g,r:false,u:e.u}});
    h?.at.forEach(([k,id])=>{if(!keep.has(k+id))Object.assign(S.days[k].w[id],{r:true,u:e.u})});
    if(!h)fresh.push({id:e.id,g:!!e.g,x:e.x||'',k:P[0].k,s:P[0].s,e:P[P.length-1].e,end:e.seg[e.seg.length-1]})}
  if(ch){save();window.dispatchEvent(new CustomEvent('moa-remote'))}return fresh}
/* Commitment: while one timer is chosen and not finished, rounds that are started in another one wait. They count once that one is free. */
const timerOf=id=>id.startsWith('p6_')?'precinct60':id.startsWith('rr_')?'rodeorush':'uurwerk';
const committed=()=>{const c=S.own.timer;return c?.v&&!won(c.v)?c.v:''};
const waits=(i,id,v)=>{const c=committed();return!!c&&timerOf(id)!==c&&+new Date(YEAR,0,1+i,0,v.s)>S.own.timer.at};
/* the rounds of a day, with the parts of one round together */
function rounds(i){const m=new Map(),d=day(i);for(const [id,v] of Object.entries(d.w||{})){if(v.r)continue;const r=partOf(id),h=m.get(r)||{id:r,s:v.s,e:v.e,m:0,g:v.g,x:v.x,c:v.c,p:v.p,k:v.k};h.s=Math.min(h.s,v.s);h.e=Math.max(h.e,v.e);h.m+=v.e-v.s;h.wait||=waits(i,id,v);m.set(r,h)}
  return[...m.values()].map(h=>{const t=h.k&&d.t.find(t=>t.id===h.k);return t?{...h,x:t.x,c:t.c,p:t.p||'',t}:{...h,k:''}}).sort((a,b)=>a.s-b.s)}
function setRound(id,patch){let u=0;const L=[];for(const k in S.days)for(const n in S.days[k].w||{})if(partOf(n)===id){const v=S.days[k].w[n];L.push(v);u=Math.max(u,v.u)}if(!L.length||practice)return null;
  u=Math.max(Date.now(),u+1,S.w+1);L.forEach(v=>Object.assign(v,patch,{u}));save();return{...patch,u}}
/* All hours of a timer: two gems for every hour, one time for each timer */
const prizeOf=id=>PRIZES[id]?id:Object.keys(PRIZES).find(k=>k.startsWith(id+'-'));
/* National strength: 0 is the hard start, 100 is the goal, among the best figures of the real country. A full day brings one whole step,
   other days a part of it (w in TIERS). The step is set so that a consistent year, 90% of all possible steps, ends at 100.
   Someone who starts later has fewer days, so their steps are larger. A perfect year ends at 111: new records. */
const CONSIST=.9;
const daysLeft0=()=>Math.max(30,365-startDay()),STEP=()=>100/(CONSIST*daysLeft0());
const pts=(k,off)=>STEP()*(off?Math.max(0,TIERS[k].w):TIERS[k].w);
const won=id=>S.buys.some(b=>b.id===prizeOf(id)&&!b.x);
function reward(id,at){if(practice||!prizeOf(id)||!(at>S.w)||won(id))return false;S.buys.push({id:prizeOf(id),on:Math.max(0,Math.min(364,today()))});save();return true}
/* Hours: rounds of the focus timer, and ticked tasks with a start and an end, in a category that counts.
   Two blocks at the same time are counted once. When a task was planned and also focused on, the longer of the two counts. */
function blocks(i,all){const d=day(i),out=[],on=[],spent={};
  const add=(s,e)=>{let m=0,a=s;for(const q of on){if(q[1]<=a||q[0]>=e)continue;m+=Math.max(0,q[0]-a);a=Math.max(a,q[1])}m+=Math.max(0,e-a);on.push([s,e]);on.sort((x,y)=>x[0]-y[0]);return m};
  Object.entries(d.w||{}).filter(([id,v])=>!v.r&&!v.g&&!waits(i,id,v)).map(([id,v])=>{const t=v.k&&d.t.find(t=>t.id===v.k);return{id:'f:'+id,x:t?t.x:v.x||'Focus',s:v.s,e:v.e,c:t?t.c:v.c,p:t?t.p||'':v.p,k:t?t.id:'',d:true,foc:true,o:0}}).filter(t=>cat(t.c).h).sort((a,b)=>a.s-b.s||(a.id<b.id?-1:1)).forEach(t=>{const m=add(t.s,t.e);if(t.k)spent[t.k]=(spent[t.k]||0)+m;out.push({t,m})});
  d.t.filter(t=>t.s!=null&&t.e>t.s&&(all||t.d)&&cat(t.c).h).sort((a,b)=>a.s-b.s||a.o-b.o).forEach(t=>{const m=add(t.s,t.e);out.push({t,m:Math.min(m,Math.max(0,t.e-t.s-(spent[t.id]||0)))})});
  return out.sort((a,b)=>a.t.s-b.t.s||a.t.o-b.t.o)}
function calc(){
  const t=today();if(cache&&cacheT===t)return cache;
  let index=0,gems=0,streak=0,best=0,hab=0,min=0;const got=new Map(),log=[],rare=new Map(),town=[];let run7=0,wks=0,slip=false,tg=0,foc=0,fg=0,due=0,spent=0;const rest=restDays(),dues={};S.rem.forEach(q=>q.y?.forEach(n=>dues[n-1]=(dues[n-1]||0)+1));
  const buys={};S.buys.forEach(b=>b.x||(buys[b.on]??=[]).push(b));const cost=n=>{spent+=n;gems=Math.max(0,gems-n)};
  const pay=i=>(buys[i]||[]).sort((a,b)=>!!PRIZES[b.id]-!!PRIZES[a.id]).forEach(b=>{if(PRIZES[b.id])gems+=PRIZES[b.id];else if(b.id.startsWith('town-')){if(town.length<TOWN.length){cost(b.g??30);town.push({on:i,how:'gems',g:0})}}else if(byId[b.id]&&!got.has(b.id)){cost(b.g??24);got.set(b.id,{on:i,how:'gems'})}else if(!byId[b.id])cost(b.g||0)});
  const answer=i=>{const m=day(i).m;if(!m)return;const g0=gems;gems=Math.max(0,gems+(m===2?HABIT:-HABIT));hab+=gems-g0};
  for(let i=0;i<=Math.min(364,t);i++){
    answer(i);
    /* The town: seven clean days in a row build one house. The gems grow with every week in a row, and start again after a slip. */
    {const m=day(i).m;if(m===2){if(++run7===7){const g=Math.min(TMAX,++wks*2);run7=0;gems+=g;tg+=g;if(town.length<TOWN.length)town.push({on:i,how:'week',g,back:slip});slip=false}}else if(m===1||i<t){run7=0;wks=0;if(m===1)slip=true}}
    for(const b of blocks(i)){min+=b.m;if(b.t.foc)foc+=b.m}{const g=(foc/60|0)*HOURG-fg;fg+=g;gems+=g;const n=Math.min(3,dues[i]||0)*DUEG;due+=n;gems+=n}while(rare.size<RARE.length&&min>=RARE[rare.size].h*60)rare.set(RARE[rare.size].id,{on:i});
    if(counts(i)){const r=tierOf(i),g0=gems,off=rest.has(i),x0=index;index=Math.max(0,index+pts(r.k,off));gems=Math.max(0,gems+(off?Math.max(0,r.gems):r.gems));
      if(r.k===4){got.set(byDay[i].id,{on:i,how:'day'});streak++;best=Math.max(best,streak)}else if(!off)streak=0;
      log.push({i,k:r.k,off,p:pct(i),index,di:index-x0,gems,dg:gems-g0,n:day(i).t.length,done:day(i).t.filter(x=>x.d).length})}
    pay(i)}
  if(t>364)for(const k in buys)if(+k>364)pay(+k);
  cacheT=t;return cache={index,gems,got,log,streak,best,hab,min,rare,town,run7,wks,tg,rest,fg,due,spent}}
/* Every purchase keeps its price, so a later change of prices never touches it */
const pay1=(id,g)=>{const o=S.buys.find(b=>b.id===id),n={id,on:Math.max(0,Math.min(364,today())),a:Math.max(Date.now(),(o?.a||0)+1,S.w+1),g};if(o)S.buys.splice(S.buys.indexOf(o),1,n);else S.buys.push(n);save()};
const has=id=>S.buys.some(b=>b.id===id&&!b.x);
const spend=(id,g)=>{if(today()<0||has(id)||calc().gems<g)return false;pay1(id,g);return true};
const refund=id=>{const b=S.buys.find(b=>b.id===id&&!b.x);if(!b)return;const a=Math.max(Date.now(),b.a+1);for(const k in b)delete b[k];Object.assign(b,{id,on:Math.max(0,today()),a,x:1});save()};
/* A day off: nothing is lost on that day and the row goes on. Two in a month, for today or one of the last three days. */
const restDays=()=>new Set(S.buys.filter(b=>!b.x&&/^rest-\d+$/.test(b.id)).map(b=>+b.id.slice(5)));
const monthAt=i=>MST.findLastIndex(m=>m<=i),restLeft=i=>2-[...restDays()].filter(d=>monthAt(d)===monthAt(i)).length;
const canRest=i=>{const t=today();return i>=startDay()&&i<=t&&i>=t-3&&i<365&&!restDays().has(i)&&restLeft(i)>0&&(i===t&&!day(i).f||tierOf(i).k<2)};
const setWish=(id,patch)=>{let q=S.wish.find(x=>x.id===id);if(!q){q={id:uid(),t:'',g:100,x:false,u:0,o:Date.now()};S.wish.push(q)}Object.assign(q,patch);q.u=Math.max(Date.now(),(q.u||0)+1,S.w+1);save();return q};
const own=k=>S.own[k]||null;
const setOwn=(k,v,b=0)=>{const n=Date.now();S.own[k]={v,b,at:n,u:Math.max(n,(S.own[k]?.u||0)+1,S.w+1)};save()};
const buy=id=>{const c=byId[id],r=calc();if(!c||r.got.has(id)||r.gems<PRICE||!missed(c))return false;pay1(id,PRICE);return true};
const canBuild=()=>{const r=calc();return today()>=0&&r.town.length<TOWN.length&&r.gems>=TPRICE};
const build=()=>{if(!canBuild())return false;const n=S.buys.filter(b=>b.id.startsWith('town-')).length;pay1('town-'+(n+1),TPRICE);return true};
const missed=c=>c.day<today()||(c.day===today()&&day(c.day).f&&tierOf(c.day).k<4);
/* Photos that the user adds are kept in the browser's own database */
const db=new Promise(r=>{try{const q=indexedDB.open('magic-of-america-photos',1);q.onupgradeneeded=()=>q.result.createObjectStore('p');q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)}catch(e){r(null)}});
const pre=k=>practice||!acct?k:acct.uid+'/'+k;
const raw={get:async k=>{const d=await db;if(!d)return null;return new Promise(r=>{const q=d.transaction('p').objectStore('p').get(k);q.onsuccess=()=>r(q.result||null);q.onerror=()=>r(null)})},
 set:async(k,v)=>{const d=await db;if(!d)return false;return new Promise(r=>{const t=d.transaction('p','readwrite');v?t.objectStore('p').put(v,k):t.objectStore('p').delete(k);t.oncomplete=()=>r(true);t.onerror=()=>r(false)})},
 all:async()=>{const d=await db;if(!d)return{};return new Promise(r=>{const o={},q=d.transaction('p').objectStore('p').openCursor();q.onsuccess=()=>{const c=q.result;if(c){o[c.key]=c.value;c.continue()}else r(o)};q.onerror=()=>r(o)})}};
/* The user's own meditation videos: only on this device, never sent anywhere, and in a database of their own because they are large */
const mdb=()=>new Promise((r,x)=>{const q=indexedDB.open('magic-of-america-media',1);q.onupgradeneeded=()=>q.result.createObjectStore('v',{keyPath:'id'});q.onsuccess=()=>r(q.result);q.onerror=()=>x(q.error)});
const mdo=async(mode,f)=>{const d=await mdb();try{return await new Promise((r,x)=>{const t=d.transaction('v',mode),q=f(t.objectStore('v'));t.oncomplete=()=>r(q.result);t.onerror=t.onabort=()=>x(t.error)})}finally{d.close()}};
const media={list:()=>mdo('readonly',s=>s.getAll()).catch(()=>[]),add:v=>mdo('readwrite',s=>s.put(v)),remove:id=>mdo('readwrite',s=>s.delete(id))};
const photo={get:k=>raw.get(pre(k)),
 set:async(k,v)=>{const ok=await raw.set(pre(k),v);if(ok&&!practice){S.pics[k]=Math.max(Date.now(),(S.pics[k]||0)+1);S.out.pics[k]=1;persist();window.dispatchEvent(new CustomEvent('moa-save'))}return ok},
 all:async()=>{const o=await raw.all(),p=pre('');return Object.fromEntries(Object.entries(o).filter(([k])=>p?k.startsWith(p):!k.includes('/')).map(([k,v])=>[k.slice(p.length),v]))},
 fromCloud:async(k,v,m)=>{if(m<=(S.pics[k]||0))return false;const ok=await raw.set(pre(k),v);if(ok){S.pics[k]=m;delete S.out.pics[k];persist()}return ok}};
const used=o=>Object.values(o.days).filter(d=>d.t.length||d.j||d.m||Object.values(d.q||{}).some(e=>e.x)||Object.values(d.z||{}).some(e=>!e.x)||Object.values(d.w||{}).some(e=>!e.r)).length;
window.Store={mergeDay,mergeHead,head,str,absorb,persist,used,get acct(){return acct},
 guest:()=>read(KEY),
 /* Open an account's copy, or the plain year when u is null */
 open(u){const set=S.set,first=u&&!get(KEY+'-u-'+u.uid);acct=u;u?put(KEY+'-account',JSON.stringify(u)):del(KEY+'-account');load();if(first){S.set={...set};persist()}},
 declined(){acct={...acct,apart:true};put(KEY+'-account',JSON.stringify(acct))},
 /* The first finished day fixes where the year starts. A date chosen in Settings is stronger than this one. */
 begin(){if(S.start==null){S.start=startDay();S.su=S.w+1}},
 /* Move the plain year of this device into the open account */
 async adopt(){const g=read(KEY),w=S.w,up=v=>Math.max(v||1,w+1),days={};for(const k in g.days){const d=g.days[k];days[k]={...d,t:d.t.map(t=>({...t,u:up(t.u)})),fu:d.fu?up(d.fu):0,ju:d.ju?up(d.ju):0,mu:d.mu?up(d.mu):0,del:{},q:mapOf(d.q,e=>({...e,u:up(e.u)})),z:mapOf(d.z,e=>({...e,u:up(e.u)})),w:mapOf(d.w,e=>({...e,u:up(e.u)}))}}
  const hd={start:g.start,su:g.start==null?0:up(g.su),buys:g.buys.map(b=>({...b,a:up(b.a)})),cats:g.cats.map(q=>({...q,u:up(q.u)})),subs:g.subs.map(q=>({...q,u:up(q.u)})),rem:g.rem.map(q=>({...q,u:up(q.u)})),wish:g.wish.map(q=>({...q,u:up(q.u)})),own:mapOf(g.own,e=>({...e,u:up(e.u)})),bell:g.bell,w};absorb(days,hd,'guest');for(const k in days)S.out.days[k]=1;S.out.head=true;
  const all=await raw.all();for(const k in all)if(!k.includes('/')){if(!S.pics[k])await photo.set(k,all[k]);await raw.set(k,null)}del(KEY);persist();window.dispatchEvent(new CustomEvent('moa-save'))},
 /* Remove an account's copy from this device */
 async forget(uid){del(KEY+'-u-'+uid);const all=await raw.all();for(const k in all)if(k.startsWith(uid+'/'))await raw.set(k,null)},
 PRICE,HABIT,prize:id=>PRIZES[prizeOf(id)]||0,won,focusIn,rounds,setRound,reward,PRIZES,STEP,pts,startDay,TPRICE,TMAX,RPRICE,SPRICE,HOURG,DUEG,FULL,isShort,committed,has,spend,refund,restLeft,canRest,setWish,own,setOwn,wish:()=>S.wish.filter(q=>!q.x),canBuild,build,DAYS,MLEN,MST,MONTHS,iso,idx,fmt,uid,today,realToday,day,edit,pct,tier,tierOf,startDay,counts,calc,buy,missed,byDay,byId,photo,save,clean,cats,cat,subs,sub,setItem,blocks,media,rem,oneRem,setRem,nextDate,setBell,
 get S(){return S},get practice(){return practice},
 setPractice(on){practice=on;queueMicrotask(()=>window.dispatchEvent(new CustomEvent('moa-mode')));const c0=S.cats,s0=S.subs;on?put(KEY+'-mode','practice'):del(KEY+'-mode');load();cache=null;if(on&&S.sim==null){S.sim=0;S.start=0;S.cats=structuredClone(c0);S.subs=structuredClone(s0);save()}},
 endPractice(){del(KEYP);this.setPractice(false)},
 skip(n){S.sim=Math.max(0,Math.min(364,(S.sim||0)+n));save()},
 replace(o){const n=clean(o),old=S,w=newest(),v=w+1;if(practice){S=n;S.sim??=0;persist();return}
  for(const k in n.days){const d=n.days[k];d.t.forEach(t=>t.u=v);d.del={};d.fu=d.f?v:0;d.ju=d.j?v:0;d.mu=d.m?v:0;for(const e of [...Object.values(d.q),...Object.values(d.z),...Object.values(d.w)])e.u=v}
  old.buys.filter(b=>PRIZES[b.id]&&!n.buys.some(x=>x.id===b.id)).forEach(b=>n.buys.push({...b}));n.buys.forEach(b=>b.a=v);[...n.cats,...n.subs,...n.rem,...n.wish,...Object.values(n.own)].forEach(q=>q.u=v);this._swap(n,old,w,v)},
 wipe(){if(practice){S=blank();S.sim=0;S.start=0;persist();return}const w=newest();this._swap({...blank(),set:S.set},S,w,w+1)},
 _swap(n,old,w,v){n.bell=mergeBell(n.bell,old.bell);n.w=w;n.su=n.start==null?0:v;n.last=old.last;n.lastP=old.lastP;n.lastU=old.lastU;n.lastN=old.lastN;n.lastR=old.lastR;n.pics=old.pics;n.out={days:{},head:true,pics:old.out.pics};for(const k of [...Object.keys(old.days),...Object.keys(n.days)])n.out.days[k]=1;S=n;remember();persist();window.dispatchEvent(new CustomEvent('moa-save'))}};
/* The same site open in another tab */
addEventListener('storage',e=>{if(e.key===KEY+'-account'||e.key===KEY+'-mode')location.reload();else if(e.key===slotKey()&&e.newValue&&!practice){const o=clean(JSON.parse(e.newValue));Object.assign(S.out.days,o.out.days);S.out.head||=o.out.head;absorb(o.days,o)}});
})();
