/* The Magic of America - pages and behaviour */
(function(){
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const p2=n=>String(n).padStart(2,'0');
const hm=m=>p2(m/60|0)+'.'+p2(m%60);
const pc=(v,d=2)=>(v>0?'+':v<0?'\u2212':'')+Math.abs(v).toFixed(d)+'%';
const nf=(v,d=0)=>v.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});
const S=Store,view=$('#view'),dlg=$('#dlg');
const holiday=i=>HOLIDAYS[S.iso(i).slice(5)];
const long=i=>S.fmt(i,{weekday:'long',month:'long',day:'numeric'});
const short=i=>S.fmt(i,{month:'short',day:'numeric'});
const imgURL=c=>`assets/img/${c.cat}/${c.id}.jpg`;
const wiki=n=>'https://en.wikipedia.org/w/index.php?search='+encodeURIComponent(n);
const commons=f=>'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(f);
let cur=0,prevIndex={};

/* ---------- small things ---------- */
function toast(t,act,fn){const d=document.createElement('div');d.className='toast';d.innerHTML=`<span>${esc(t)}</span>`;
  if(act){const b=document.createElement('button');b.type='button';b.textContent=act;b.onclick=()=>{fn();d.remove()};d.append(b)}
  $('#toasts').append(d);setTimeout(()=>d.remove(),act?7000:3600)}
const snd={};
function play(n,v=1){if(!S.S.set.sound)return;try{const a=snd[n]??=new Audio(`assets/audio/${n}.mp3`);a.volume=Math.min(1,S.S.set.vol*v);a.currentTime=0;a.play().catch(()=>{})}catch(e){}}
let tune=null;
function music(on){const b=$('#music');if(on){if(tune)tune.pause();tune=new Audio(`assets/audio/${S.S.set.tune}.mp3`);tune.loop=true;tune.volume=S.S.set.vol*.7;tune.play().catch(()=>{toast('Your browser blocked the music. Press the note again.');music(false)})}else if(tune){tune.pause();tune=null}
  b.setAttribute('aria-pressed',!!on);b.setAttribute('aria-label',on?'Stop music':'Play music');b.title=on?'Stop music':'Play music'}
function openDlg(h,slim){dlg.className='dlg'+(slim?' slim':'');dlg.innerHTML=`<button class="x close" type="button" data-close aria-label="Close">×</button>`+h;if(!dlg.open)dlg.showModal();dlg.scrollTop=0;$('#toasts').innerHTML=''}
dlg.addEventListener('click',e=>{if(e.target===dlg||e.target.closest('[data-close]'))dlg.close()});
let gemsWas=null;
function chrome(){const r=S.calc(),turn=gemsWas!==null&&gemsWas!==r.gems;gemsWas=r.gems;$('#gems').className='gems'+(turn?' turn':'');$('#gems').innerHTML=Art.gem+`<span>${r.gems}</span>`;$('#gems').setAttribute('aria-label',r.gems+' gems');
  const p=$('#practice');p.hidden=!S.practice;if(S.practice)p.innerHTML=`<span>Practice year. Today is ${long(Math.max(0,S.today()))}. Nothing here touches your real year.</span><button class="btn dark small" data-skip="1">Next day</button><button class="btn dark small" data-skip="7">Skip a week</button><button class="btn dark small" data-endp>Leave practice</button>`}
/* fireworks */
function fireworks(){if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;const c=$('#sky'),x=c.getContext('2d'),W=c.width=innerWidth,H=c.height=innerHeight;
  if(dlg.open)dlg.append(c);c.style.display='block';let P=[],t0=performance.now(),n=0;const C=['#fff','#E8405F','#7FB2F0','#F4B831'];
  const boom=()=>{const X=W*(.15+Math.random()*.7),Y=H*(.12+Math.random()*.4),k=C[n%4];for(let i=0;i<64;i++){const a=i/64*6.283,s=2.4+Math.random()*2.6;P.push({x:X,y:Y,u:Math.cos(a)*s,v:Math.sin(a)*s,l:1,k:i%3?k:C[(n+1)%4]})}n++};
  const step=t=>{const e=t-t0;if(n<7&&e>n*330)boom();x.clearRect(0,0,W,H);P=P.filter(p=>p.l>0);for(const p of P){p.x+=p.u;p.y+=p.v;p.v+=.035;p.u*=.985;p.v*=.985;p.l-=.0125;x.globalAlpha=Math.max(0,p.l);x.fillStyle=p.k;x.fillRect(p.x-1.5,p.y-1.5,3,3)}x.globalAlpha=1;
    if(e<4300)requestAnimationFrame(step);else{x.clearRect(0,0,W,H);c.style.display='none';document.body.append(c)}};requestAnimationFrame(step)}

/* ---------- wooden friends ---------- */
const friend=(n,cls='',alt='')=>`<img class="friend ${cls}" src="assets/friends/${n}.webp" alt="${alt}" decoding="async">`;
const pickOne=a=>a[Math.floor(Math.random()*a.length)];
const age=()=>{const n=S.calc().got.size;return EAGLE.ages.filter(a=>n>=a[1]).at(-1)[0]};
const eagle=(m,a=age())=>friend(`eagle-${a}-${EAGLE.have[a].includes(m)?m:'steady'}`,'bird mood-'+m);
/* the mood follows the list: while the day is open it never looks sad, because the day is not over */
const mood=i=>{const t=S.day(i).t,k=S.tierOf(i).k,st=status(i),d=t.filter(x=>x.d).length;if(!t.length)return st==='past'?'tired':'steady';if(st==='past'||st==='closed')return EAGLE.moods[k];return !d?'steady':k===4?'flying':k>=2?'proud':'steady'};
let lineNo=0,birdNow='';
const hop=b=>{b.classList.remove('hop');void b.offsetWidth;b.classList.add('hop')};
function bird(say){const b=$('#bird');if(!b)return;const h=eagle(mood(cur));if(h!==birdNow){b.innerHTML=h;if(birdNow)hop(b);birdNow=h}if(say)$('#say').textContent=say}
function cheer(){const t=S.day(cur).t,n=t.length,d=t.filter(x=>x.d).length;return pickOne(d===n?EAGLE.all:d===n-1?EAGLE.last:d>=n/2?EAGLE.half:EAGLE.first)}
/* the scene of a month */
const LENS='<span class="lens" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21M10.5 7.8v5.4M7.8 10.5h5.4"/></svg></span>';
const ANIMAL={Northeast:'The moose of the Northeast',South:'The alligator of the South',Midwest:'The bison of the Midwest',West:'The grizzly of the West'};
const zoomer=(n,cap)=>`<button class="zoomable" type="button" data-zoomsrc="assets/friends/${n}.webp" data-cap="${esc(cap)}" data-cut="1" aria-label="Zoom in: ${esc(cap)}">${friend(n)}</button>`;
const sceneBtn=m=>`<button class="scene-zoom" type="button" data-zoomsrc="assets/scenes/month-${p2(m+1)}.webp" data-cap="${S.MONTHS[m]}, carved in wood" aria-label="See the whole picture of ${S.MONTHS[m]}" title="See the whole picture">${LENS}</button>`;
const monthOf=i=>S.MST.findLastIndex(m=>m<=i);
const scene=(m,h,cls='')=>`<section class="scene ${cls}"><img class="bg" src="assets/scenes/month-${p2(m+1)}.webp" alt="">${h}${sceneBtn(m)}</section><div class="plank"></div>`;
/* six toys roll past after a full day. The numbers are the height of each picture and the height of its axles. */
const TOYS=[['6-star',419,373],['5-moose',447,401],['4-alligator',434,389],['3-bear',447,401],['2-bison',423,377.5],['1-train',347,301.5]];
function parade(){if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;$('.parade')?.remove();const d=document.createElement('div');d.className='parade';d.setAttribute('aria-hidden','true');
  d.innerHTML='<div class="run">'+TOYS.map(([n,h,y],i)=>`<span class="toy" style="animation-delay:-${(i*.17).toFixed(2)}s">${friend('parade-'+n)}${[70.5,176,283,389].map(x=>`<i style="left:${((x-43)/4.6).toFixed(2)}%;top:${((y-43)/h*100).toFixed(2)}%"></i>`).join('')}</span>`).join('')+'</div>';
  d.t0=performance.now();(dlg.open?dlg:document.body).append(d);$('.run',d).onanimationend=e=>{if(e.target===e.currentTarget)d.remove()}}
/* closing the window does not stop the parade */
dlg.addEventListener('close',()=>{const p=$('.parade',dlg);if(p){$('.run',p).style.animationDelay=(p.t0-performance.now())+'ms';document.body.append(p)}});

/* ---------- pictures ---------- */
const urls={};
async function mine(k){if(k in urls)return urls[k];const b=await S.photo.get(k);return urls[k]=b?URL.createObjectURL(b):null}
const people=c=>(window.PORTRAITS||{})[c.id]||[];
/* athletes and presidents show the person, all other cards show the place or the thing. Every picture is shown whole. */
const pic=c=>{const p=['athletes','presidents'].includes(c.cat)&&people(c)[0];if(p)return (c.cat==='athletes'?Art.ground(c):'')+`<img class="${c.cat==='athletes'?'cut':''}" src="assets/portraits/small/${p[0]}.webp" alt="${esc(p[1])}" loading="lazy" decoding="async">`;
  return c.cat==='athletes'?Art.poster(c):c.file?`<img src="${imgURL(c)}" alt="${esc(c.cap||c.name)}" loading="lazy" decoding="async">`:Art.emblem(c.cat)};
const original=(f,w)=>`https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(f)}?width=${w}`;
/* all pictures of a card, in the order in which its window shows them */
async function gallery(c){const P=people(c).map(([f,cap])=>({src:`assets/portraits/${f}.webp`,small:`assets/portraits/small/${f}.webp`,cap,cut:c.cat==='athletes'})),place=c.file?[{src:imgURL(c),small:imgURL(c),cap:c.cap||c.name,file:c.file}]:[],u=c.slot&&await mine(c.id);
  const own=u?[{src:u,small:u,cap:`Your picture of ${c.slot==='portrait'?c.who:c.name}`}]:c.slot&&(window.MY_PICTURES||[]).includes(c.id)?[{src:`assets/portraits/${c.id}.jpg`,small:`assets/portraits/${c.id}.jpg`,cap:c.slot==='portrait'?c.who:c.name}]:[];
  return ['athletes','presidents'].includes(c.cat)?[...own,...P,...place]:[...place,...P,...own]}
const front=(c,tag='button')=>`<${tag} class="card front c-${c.cat}" ${tag==='button'?`type="button" data-card="${c.id}"`:''}><span class="pic${c.cat==='athletes'?' sport':''}" ${['athletes','presidents'].includes(c.cat)?`data-mine="${c.id}"`:''}>${pic(c)}</span><span class="cap"><b>${esc(c.name)}</b><span>${esc(c.sub)}</span></span></${tag}>`;
const back=(c,line,tag='button')=>`<${tag} class="card back" ${tag==='button'?`type="button" data-card="${c.id}"`:''}>${Art.emblem(c.cat)}<b>${CATS[c.cat].one[0].toUpperCase()+CATS[c.cat].one.slice(1)}</b><span>${line}</span></${tag}>`;
/* a photo that the user added, or a file in assets/portraits, replaces the drawn poster */
async function hydrate(root){for(const e of $$('[data-mine]',root)){const u=await mine(e.dataset.mine);if(u)e.innerHTML=`<img src="${u}" alt="">`;else tryFile(e.dataset.mine,src=>e.innerHTML=`<img src="${src}" alt="">`)}}
const files={};
function tryFile(id,ok){if(!window.MY_PICTURES||!MY_PICTURES.includes(id))return;const s=`assets/portraits/${id}.jpg`;if(files[id])return ok(s);const i=new Image();i.onload=()=>{files[id]=1;ok(s)};i.src=s}

/* ---------- flag of the year ---------- */
/* 13 stripes. Rows 1 to 7 start after the canton, rows 8 to 13 are full width. 365 days in all. */
const ROWS=(()=>{const s=[21,21,21,21,21,21,21],l=[36,36,36,36,37,37];return [...s,...l]})();
function flag(){const t=S.today();let i=0,h='';ROWS.forEach((n,r)=>{h+=`<div class="stripe ${r%2?'w':'r'} ${r<7?'short':''}">`;for(let k=0;k<n;k++,i++){const c=S.counts(i),q=c?S.tierOf(i).k:-1;h+=`<button class="day${q>=0?' t'+q:''}${i===t?' now':''}" data-day="${i}" tabindex="${i===cur?0:-1}" aria-label="${esc(long(i))}${c?', '+Math.round(S.pct(i))+'% done':''}"></button>`}h+='</div>'});
  const got=S.calc().got,st=CARDS.filter(c=>c.cat==='states').map(c=>got.has(c.id));let s='',k=0;for(let r=0;r<9;r++){const m=r%2?5:6;for(let c=0;c<m;c++,k++){const x=(r%2?18:9.2)+c*17.6,y=11+r*11.2;s+=`<path class="s${st[k]?' on':''}" d="${Art.starPath(x,y,5)}"/>`}}
  return `<div class="flag" id="flag">${h}<a class="canton" href="#collection/states" aria-label="${st.filter(Boolean).length} of 50 states collected"><svg viewBox="0 0 106.5 111.5" preserveAspectRatio="none">${s}</svg></a></div>`}

/* ---------- Today ---------- */
const tm=(n,v,l)=>`<span class="tm" role="group" aria-label="${l}"><input data-t="${n}h" inputmode="numeric" maxlength="2" value="${v==null?'':p2(v/60|0)}" placeholder="--" aria-label="${l}, hours">.<input data-t="${n}m" inputmode="numeric" maxlength="2" value="${v==null?'':p2(v%60)}" placeholder="--" aria-label="${l}, minutes"></span>`;
const kinds=v=>Object.entries(KINDS).map(([k,t])=>`<option value="${k}"${k===v?' selected':''}>${t}</option>`).join('');
/* an hour alone means .00; anything past 24.00 becomes 24.00 */
function readT(root,n){const h=$(`[data-t=${n}h]`,root).value.trim(),m=$(`[data-t=${n}m]`,root).value.trim();if(h==='')return null;const v=(parseInt(h)||0)*60+Math.min(59,parseInt(m)||0);return Math.max(0,Math.min(1440,v))}
const status=i=>{const t=S.today();return i>t?'future':i===t?(S.day(i).f?'closed':'open'):i<S.startDay()?'before':'past'};
function pageToday(){const t=S.today();const d=S.day(cur),st=status(cur),h=holiday(cur);
  let note='';if(t<0)note=`<p class="note">Your year starts in ${-t} ${t===-1?'day':'days'}. You can already write lists for 2027. To see how the rewards work before that, <button class="link" data-startp>try a practice year</button>.</p>`;
  else if(t>364&&cur===364)note=`<p class="note">2027 is complete. Your flag is finished, and your full report is on the <a href="#progress">Progress page</a>.</p>`;
  const lineI=(cur*7+3)%LINES.length;
  birdNow='';view.innerHTML=scene(monthOf(cur),`<div class="wrap"><div class="sign"><h1>The Magic <br>of America</h1></div><div class="perch"><p class="say" id="say" aria-live="polite">${esc(LINES[lineI])}</p><button class="bird-btn" id="bird" type="button" data-bird aria-label="The eagle. Press it for another thought."></button></div></div>`,'tall')+`
  <section class="planner"><div class="wrap">${note}<div class="day-head"><div><h2>${esc(long(cur))}</h2>${h?`<div class="hol">${esc(h)}</div>`:''}</div>
  <div class="day-nav"><button class="btn" data-go="-1" ${cur<=0?'disabled':''}>Day before</button>${cur!==Math.max(0,Math.min(364,t))?'<button class="btn main" data-go="0">Today</button>':''}<button class="btn" data-go="1" ${cur>=364?'disabled':''}>Day after</button></div></div>
  <div class="plan-grid"><div><h3 style="margin-bottom:12px">To-do list</h3>
   <form class="composer" id="add"><input class="what" name="x" placeholder="What will you do?" aria-label="New task" maxlength="300" autocomplete="off"><button class="btn main">Add task</button>
   <div class="when"><span>From</span>${tm('s',null,'Start time')}<span>to</span>${tm('e',null,'End time')}<select name="c" aria-label="Kind of task">${kinds('work')}</select></div></form>
   <ul class="todo" id="todo"></ul><div id="score"></div>
   <label class="field" style="margin-top:22px"><span>Notes for the day</span><textarea class="journal" id="j" placeholder="What went well? What did you learn?">${esc(d.j)}</textarea></label></div>
  <div><div class="tl-head"><h3>Time blocks, 00.00 to 24.00</h3></div><p style="color:var(--mute);margin-bottom:10px">Click an empty hour to add a block. Drag a block to move it, or pull its edge to change the length.</p><div class="tl" id="tl" tabindex="0" aria-label="Time blocks"><div class="tl-in" id="tlin"></div></div></div></div></div></section>
  <div class="plank"></div><section class="year"><div class="wrap"><div><h2>Your year</h2><div class="frame">${flag()}</div><p class="flag-cap" id="flagcap"></p></div><div class="sleeve" id="sleeve"></div></div></section>`;
  bird();list();timeline();score();sleeve();flagCap();
  const now=nowMin();const ft=d.t.filter(x=>x.s!=null).map(x=>x.s).sort((a,b)=>a-b)[0];$('#tl').scrollTop=Math.max(0,(cur===t&&!S.practice?now:ft??420)*52/60-120)}
function flagCap(){const r=S.calc(),t=S.today();const n=r.log.filter(l=>l.k===4).length;$('#flagcap').textContent=r.log.length?`${n} full ${n===1?'day':'days'} so far. Each piece of a stripe is one day, and each star is a state that you have collected.`:'This is your year. Each piece of a stripe is one day, and each star is a state. Both fill in as you go.'}
const nowMin=()=>{const n=new Date();return n.getHours()*60+n.getMinutes()};
const sorted=ts=>[...ts].sort((a,b)=>(a.s??9999)-(b.s??9999));
const starBtn=t=>`<button class="star" role="checkbox" aria-checked="${t.d}" data-tick="${t.id}" aria-label="${t.d?'Mark as not done':'Mark as done'}: ${esc(t.x)}"><svg viewBox="0 0 32 32"><path d="${Art.starPath(16,17,14)}"/></svg></button>`;
function list(){const ts=sorted(S.day(cur).t);$('#todo').innerHTML=ts.length?ts.map(t=>`<li data-id="${t.id}" class="${t.d?'done':''}">${starBtn(t)}<input class="title" value="${esc(t.x)}" aria-label="Task" maxlength="300"><button class="x" data-del="${t.id}" aria-label="Delete ${esc(t.x)}">×</button>
  <div class="meta"><i class="dot k-${t.c}"></i><select data-kind aria-label="Kind of task">${kinds(t.c)}</select>${tm('s',t.s,'Start time')}<span>to</span>${tm('e',t.e,'End time')}</div></li>`).join(''):`<li class="empty" style="display:block">No tasks yet. Add the first one above. Three to five is a good number.</li>`}
function score(){const d=S.day(cur),n=d.t.length,k=d.t.filter(x=>x.d).length,p=n?k/n*100:0,r=S.tier(k,n),st=status(cur);let v='';
  if(!n)v=st==='past'?'No list was written, so this day counts as 0%.':'Add a task to begin.';
  else{const next=TIERS[r.k+1];const need=next?[...Array(n+1).keys()].find(q=>S.tier(q,n).k>r.k)-k:0;
    v=`<b>${k} of ${n} done</b><br>${st==='past'||st==='closed'?'This day counts for':'If you finish the day now, it counts for'} ${pc(r.boost)} and ${r.gems>0?'+'+r.gems:'\u2212'+-r.gems} ${Math.abs(r.gems)===1?'gem':'gems'}${r.k===4?', plus the card of the day':''}.${next&&st==='open'?` ${need} more ${need===1?'task takes':'tasks take'} you to ${TIERS[S.tier(k+need,n).k].t}.`:''}`}
  const btn=st==='open'?`<button class="btn main" data-finish ${n?'':'disabled'}>Finish the day</button><span style="color:var(--mute)">or let it finish by itself at midnight</span>`:st==='closed'?`<button class="btn" data-reopen>Open the day again</button>`:st==='future'?'<span style="color:var(--mute)">You can tick tasks once this day arrives.</span>':st==='before'?'<span style="color:var(--mute)">This day is before your first day, so it does not count.</span>':'';
  $('#score').innerHTML=`<div class="meter${r.k===4?' full':''}" role="img" aria-label="${Math.round(p)}% done"><i style="width:${p}%"></i><b style="left:30%"></b><b style="left:50%"></b><b style="left:75%"></b></div><div class="ticks"><span style="left:0;transform:none">0%</span><span style="left:30%">30%</span><span style="left:50%">50%</span><span style="left:75%">75%</span><span style="left:100%">100%</span></div><p class="verdict">${v}</p><div class="row">${btn}</div>`}
/* lay out overlapping blocks side by side */
function lanes(ts){const b=ts.filter(t=>t.s!=null).map(t=>({t,s:t.s,e:t.e!=null&&t.e>t.s?t.e:Math.min(1440,t.s+30)})).sort((a,b)=>a.s-b.s||b.e-a.e);let g=[],end=-1;const out=[];const flush=()=>{const L=[];g.forEach(x=>{let k=L.findIndex(e=>e<=x.s);if(k<0){k=L.length;L.push(0)}L[k]=x.e;x.l=k});g.forEach(x=>{x.n=L.length;out.push(x)});g=[]};
  for(const x of b){if(x.s>=end&&g.length)flush();g.push(x);end=g.length===1?x.e:Math.max(end,x.e)}flush();return out}
const PX=52/60;
function timeline(){let h='';for(let i=0;i<=24;i++)h+=`<span class="tl-h" style="top:${i*52}px">${p2(i)}.00</span>`;
  h+='<div class="tl-area" id="area">'+lanes(S.day(cur).t).map(({t,s,e,l,n})=>`<div class="blk k-${t.c}${t.d?' done':''}" data-blk="${t.id}" style="top:${s*PX}px;height:${Math.max(17,(e-s)*PX)}px;left:${l/n*100}%;width:calc(${100/n}% - 2px)" tabindex="0" role="button" aria-label="${esc(t.x)}, ${hm(s)} to ${hm(e)}. Arrow keys move it by 5 minutes."><i class="g t"></i>${esc(t.x)}${(e-s)*PX>34?`<small>${hm(s)} to ${hm(e)}</small>`:''}<i class="g b"></i></div>`).join('')+'</div>';
  if(cur===S.today()&&!S.practice)h+=`<div class="nowline" style="top:${nowMin()*PX}px"></div>`;$('#tlin').innerHTML=h}
function sleeve(){const c=S.byDay[cur],r=S.calc(),g=r.got.has(c.id),miss=S.missed(c),kind=CATS[c.cat].one;
  $('#sleeve').innerHTML=g?front(c)+`<div><h2>${esc(c.name)} is yours</h2><p>${esc(c.text[0])} ${esc(c.text[6])}</p><button class="btn" data-card="${c.id}">Read the card</button></div>`
  :back(c,short(cur))+`<div><h2>${miss?'This card is still waiting':'Today’s card is '+kind}</h2><p>${miss?`You can open it with ${S.PRICE} gems. You have ${r.gems}.`:'Finish the whole list and it turns over. If the day goes differently, the card waits in your collection and you can open it later with gems.'}</p>${miss?`<button class="btn" data-buy="${c.id}" ${r.gems<S.PRICE?'disabled':''}>Open for ${S.PRICE} gems</button>`:''}</div>`;hydrate($('#sleeve'))}
const ref=say=>{bird(say);list();timeline();score();sleeve();chrome();const f=$('#flag');if(f)f.outerHTML=flag();flagCap()};

function tick(id,btn){const st=status(cur);if(st==='future'){toast('You can tick tasks once this day arrives.');return}const was=S.calc();const d=S.edit(cur),t=d.t.find(x=>x.id===id);if(!t)return;t.d=!t.d;S.save();play(t.d?'check':'uncheck',.7);ref(t.d&&st==='open'?cheer():'');$(`[data-tick="${id}"]`)?.focus();
  if(st==='open'&&d.t.length&&d.t.every(x=>x.d))toast('The whole list is done.','Finish the day',finish);
  if(st==='past'||st==='closed'){const c=S.byDay[cur];if(!was.got.has(c.id)&&S.calc().got.has(c.id))reveal(c,'The card is yours')}}
function finish(){const d=S.edit(cur);if(!d.t.length)return;const a=S.calc();d.f=true;S.begin();S.save();const b=S.calc(),l=b.log.find(x=>x.i===cur);ref();result(cur,l,b.gems-a.gems)}
const SAY=[['A hard day is over','It cost a little, and nothing that you cannot win back tomorrow. Write a shorter list tonight.'],['Not the day you planned','You still did some of it. Move what matters to tomorrow morning and give it a time.'],['Half the list and more','The country moved forward because you did.'],['A strong day','So close to the card. It will wait for you in the collection.'],['Every task done','You finished what you said you would finish.']];
function gain(l,dg){return `<div class="gain"><div>${pc(l?TIERS[l.k].boost:0)}<span>on all eight indicators</span></div><div>${dg>0?'+':dg<0?'\u2212':''}${Math.abs(dg)}<span>${Math.abs(dg)===1?'gem':'gems'}</span></div></div>`}
function result(i,l,dg){const [a,b]=SAY[l.k],c=S.byDay[i];if(l.k===4){play('unlock');openDlg(`<div class="reveal"><h2>${a}</h2><p>${b}</p><div class="flip"><div>${back(c,short(i),'div')}${front(c,'div')}</div></div>${gain(l,dg)}<div class="row" style="justify-content:center"><button class="btn" data-card="${c.id}">Read the card</button><button class="btn main" data-close>Done</button></div></div>`,true);hydrate(dlg);setTimeout(()=>$('.flip',dlg)?.classList.add('go'),500);setTimeout(fireworks,900);setTimeout(parade,1500)}
  else{play(l.k>=2?'good-day':'setback');openDlg(`<div class="reveal"><div class="stand">${eagle(EAGLE.moods[l.k])}</div><h2>${a}</h2><p style="margin-bottom:20px">${b}</p>${gain(l,dg)}<button class="btn main" data-close>Done</button></div>`,true)}}
function reveal(c,h){play('unlock');openDlg(`<div class="reveal"><h2>${h}</h2><div class="flip"><div>${back(c,short(c.day),'div')}${front(c,'div')}</div></div><div class="row" style="justify-content:center"><button class="btn" data-card="${c.id}">Read the card</button><button class="btn main" data-close>Done</button></div></div>`,true);hydrate(dlg);setTimeout(()=>$('.flip',dlg)?.classList.add('go'),400);setTimeout(fireworks,800)}
function buy(id){const c=S.byId[id];if(!S.buy(id)){toast(`You need ${S.PRICE} gems for this card.`);return}chrome();route(false);reveal(c,'Opened with gems')}

/* drag on the timeline */
let drag=null;const snap=m=>Math.round(m/5)*5;
view.addEventListener('pointerdown',e=>{const b=e.target.closest('.blk');if(!b||e.button)return;const t=S.day(cur).t.find(x=>x.id===b.dataset.blk);if(!t)return;const g=e.target.closest('.g');
  if(e.pointerType==='touch'&&!g)return; drag={b,t,y:e.clientY,s:t.s,e:t.e!=null&&t.e>t.s?t.e:Math.min(1440,t.s+30),m:g?(g.classList.contains('t')?'t':'b'):'move',moved:false,st:$('#tl').scrollTop};b.setPointerCapture(e.pointerId)});
view.addEventListener('pointermove',e=>{if(!drag)return;const dy=e.clientY-drag.y+($('#tl').scrollTop-drag.st);if(!drag.moved&&Math.abs(dy)<4)return;drag.moved=true;drag.b.classList.add('drag');const q=snap(dy/PX);let {s,e:en}=drag;if(drag.m==='move'){const L=en-s;s=Math.max(0,Math.min(1440-L,s+q));en=s+L}else if(drag.m==='t')s=Math.max(0,Math.min(en-5,s+q));else en=Math.min(1440,Math.max(s+5,en+q));drag.ns=s;drag.ne=en;drag.b.style.top=s*PX+'px';drag.b.style.height=Math.max(17,(en-s)*PX)+'px';const sm=$('small',drag.b);if(sm)sm.textContent=hm(s)+' to '+hm(en)});
const drop=()=>{if(!drag)return;const d=drag;drag=null;if(d.moved){const t=S.day(cur).t.find(x=>x.id===d.t.id);if(t){t.s=d.ns;t.e=d.ne;S.save()}list();timeline();noClick=true;setTimeout(()=>noClick=false,50)}if(waiting)remote()};let noClick=false;
view.addEventListener('pointerup',drop);view.addEventListener('pointercancel',drop);

/* ---------- Calendar ---------- */
let mon=0;
function pageCal(){const t=S.today(),r=S.calc(),st=S.MST[mon],n=S.MLEN[mon],lead=(new Date(Date.UTC(2027,mon,1)).getUTCDay()+6)%7;let h='';
  ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].forEach(d=>h+=`<div class="wd">${d}</div>`);for(let i=0;i<lead;i++)h+='<div></div>';
  for(let d=0;d<n;d++){const i=st+d,c=S.byDay[i],g=r.got.has(c.id),k=S.counts(i),q=k?S.tierOf(i).k:-1,ts=S.day(i).t,ho=holiday(i);
    const line=g?esc(c.name):k?`${Math.round(S.pct(i))}% done`:ts.length?`${ts.length} ${ts.length===1?'task':'tasks'} planned`:'';
    h+=`<button class="cell${g?' pic':''}${i===t?' now':''}${k&&q<2?' miss':''}" data-day="${i}" aria-label="${esc(long(i))}. ${line}">${g?`<span class="ph${c.cat==='athletes'?' sport':''}">${pic(c)}</span>`:''}<span class="d">${d+1}</span>${ho?`<span class="h">${esc(ho)}</span>`:''}<span class="s">${line}</span></button>`}
  const L=r.log.filter(l=>l.i>=st&&l.i<st+n),full=L.filter(l=>l.k===4).length;
  view.innerHTML=scene(mon,`<div class="wrap"><div class="sign"><h1>${S.MONTHS[mon]} 2027</h1><p>${L.length?`${L.length} ${L.length===1?'day':'days'} counted, ${full} of them full.`:'Days that you finish turn into the picture on their card.'}</p></div></div>`)+`<section class="page"><div class="wrap">
  <div class="months" role="group" aria-label="Month">${S.MONTHS.map((m,i)=>`<button data-mon="${i}" aria-pressed="${i===mon}" aria-label="${m}">${m.slice(0,3)}</button>`).join('')}</div><div class="cal">${h}</div>
  <div class="key"><span>A picture means that the card is yours.</span><span>A gold frame marks today.</span><span>Click a day to open its list.</span></div></div></section>`}

/* ---------- Collection ---------- */
const flt={cat:'all',show:'all',q:''};
function pageCol(){const r=S.calc();const cnt=k=>CARDS.filter(c=>(k==='all'||c.cat===k)&&r.got.has(c.id)).length;
  view.innerHTML=`<section class="page"><div class="wrap"><div class="page-head"><h1>${cnt('all')} of 365</h1><p class="lead">A full day turns over its own card. A card that you missed opens for ${S.PRICE} gems, and you have ${r.gems}.</p></div>
  <div class="shelves" role="group" aria-label="Shelf">${Object.entries(CATS).map(([k,c])=>`<button class="c-${k}" data-cat="${k}" aria-pressed="${flt.cat===k}">${friend('obj-'+k)}<b>${c.t}</b><span>${cnt(k)} of ${c.n}</span></button>`).join('')}</div>
  <div class="filters"><div class="seg" role="group" aria-label="Show">${[['all','All'],['got','Mine'],['miss','Missed'],['next','To come']].map(([k,t])=>`<button data-show="${k}" aria-pressed="${flt.show===k}">${t}</button>`).join('')}</div><input type="search" id="q" placeholder="Search your cards" aria-label="Search your cards" value="${esc(flt.q)}">${flt.cat!=='all'?'<button class="btn small" data-cat="all">Show every shelf</button>':''}</div><div class="shelf" id="shelf"></div></div></section>`;shelf()}
function shelf(){const r=S.calc(),q=flt.q.trim().toLowerCase();let L=CARDS.filter(c=>flt.cat==='all'||c.cat===flt.cat);
  if(flt.cat==='all')L=[...L].sort((a,b)=>a.day-b.day);
  L=L.filter(c=>{const g=r.got.has(c.id),m=!g&&S.missed(c);return (flt.show==='all'||(flt.show==='got'&&g)||(flt.show==='miss'&&m)||(flt.show==='next'&&!g&&!m))&&(!q||(g&&(c.name+' '+c.sub+' '+c.text.join(' ')).toLowerCase().includes(q)))});
  $('#shelf').innerHTML=L.length?L.map(c=>r.got.has(c.id)?front(c):back(c,S.missed(c)?`${short(c.day)}, missed`:short(c.day))).join(''):`<p class="empty" style="grid-column:1/-1">${q?'No card of yours matches that search.':flt.show==='got'?'No cards here yet. Finish a full list and the first one is yours.':flt.show==='miss'?'You have not missed any cards here.':'Nothing here.'}</p>`;hydrate($('#shelf'))}
function cardDlg(id){const c=S.byId[id],r=S.calc();if(!r.got.has(id)){const m=S.missed(c),f=c.day===S.today();openDlg(`<div class="reveal"><div style="width:210px;margin:0 auto 20px">${back(c,short(c.day),'div')}</div><h2 style="font-size:1.7rem">${m?'This card is waiting':'Not yet'}</h2><p style="margin-bottom:18px">${m?`It belonged to ${long(c.day)}. You can open it with ${S.PRICE} gems. You have ${r.gems}.`:f?'Finish every task on today’s list and this card turns over.':`Finish the whole list on ${long(c.day)} and it is yours.`}</p><div class="row" style="justify-content:center">${m?`<button class="btn main" data-buy="${id}" ${r.gems<S.PRICE?'disabled':''}>Open for ${S.PRICE} gems</button>`:''}<button class="btn" data-openday="${c.day}">Go to that day</button></div></div>`,true);return}
  const g=r.got.get(id);gshow=null;
  openDlg(`<div class="detail"><figure class="left" style="margin:0" id="gal"></figure>
  <div class="in"><h2>${esc(c.name)}</h2><p style="color:var(--mute)">${esc(CATS[c.cat].t)}. ${g.how==='gems'?'Opened with gems':'Earned'} on ${long(g.on)}.</p><p>${c.text.map(esc).join(' ')}</p><dl class="facts">${c.facts.map(([a,b])=>`<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl>${c.slot?slot(c):''}<a href="${wiki(c.name)}" target="_blank" rel="noopener">Read more on Wikipedia</a></div></div>`);fillSlot(c);showGal(c,0)}
/* the pictures in the window of a card: a large one, and small ones to choose from */
let gshow=null;
async function showGal(c,n){const G=gshow?.id===c.id?gshow.G:await gallery(c),e=$('#gal');if(!e)return;gshow={id:c.id,G};const p=G[n];
  if(!p){e.innerHTML=`<div class="big">${c.cat==='athletes'?Art.poster(c):Art.emblem(c.cat)}</div><figcaption>${c.num?`${esc(c.num)}: ${esc(c.lab)}.`:''}</figcaption>`;return}
  e.innerHTML=`<button class="big zoomable${p.cut?' sport':''}" type="button" data-zoom="${c.id}" data-n="${n}" aria-label="Zoom in: ${esc(p.cap)}">${p.cut?Art.ground(c):''}<img id="galimg" src="${p.src}" alt="${esc(p.cap)}">${LENS}</button>
  ${G.length>1?`<div class="thumbs" role="group" aria-label="Pictures of this card">${G.map((q,i)=>`<button type="button" data-gal="${i}" aria-pressed="${i===n}" aria-label="${esc(q.cap)}"><img src="${q.small}" alt=""></button>`).join('')}</div>`:''}
  <figcaption>${esc(p.cap)}. ${p.file?`<a href="${commons(p.file)}" target="_blank" rel="noopener">Photo source and licence</a>`:p.cut&&c.num?`${esc(c.num)}: ${esc(c.lab)}.`:''}</figcaption>`;if(p.file)sharper($('#galimg'),original(p.file,1280))}
/* load the large original from Wikimedia Commons, and keep the site's own copy when that does not work */
function sharper(img,src){if(!img||!navigator.onLine)return;const i=new Image(),was=img.getAttribute('src');i.onload=()=>{if(img.isConnected&&img.getAttribute('src')===was&&i.naturalWidth>img.naturalWidth)img.src=i.src};i.src=src}

/* ---------- zoom ---------- */
const zd=document.createElement('dialog');zd.className='zoom';zd.tabIndex=-1;zd.setAttribute('aria-label','Picture');document.body.append(zd);
zd.innerHTML=`<div class="stage" id="zs"><img id="zi" alt="" draggable="false"></div><p class="zcap" id="zc"></p><div class="zbar" role="group" aria-label="Zoom"><button type="button" data-z="prev" aria-label="Picture before">‹</button><button type="button" data-z="out" aria-label="Zoom out">−</button><output id="zp">100%</output><button type="button" data-z="in" aria-label="Zoom in">+</button><button type="button" data-z="fit" class="word">Whole picture</button><button type="button" data-z="next" aria-label="Next picture">›</button></div><button type="button" class="x zclose" data-z="close" aria-label="Close the picture">×</button>`;
const Z={G:[],n:0,s:1,x:0,y:0,max:8,pts:new Map(),big:0};
function zoomOpen(G,n=0){if(!G.length)return;Z.G=G;if(!zd.open)zd.showModal();zoomTo(n);zd.focus({preventScroll:true})}
function zoomTo(n){Z.n=(n+Z.G.length)%Z.G.length;Z.s=1;Z.x=Z.y=0;Z.big=0;const p=Z.G[Z.n],i=$('#zi',zd);i.src=p.src;i.alt=p.cap;zd.classList.toggle('light',!!p.cut);$('#zc',zd).textContent=p.cap+(Z.G.length>1?` (${Z.n+1} of ${Z.G.length})`:'');for(const k of ['prev','next'])$(`[data-z=${k}]`,zd).hidden=Z.G.length<2;zput();if(p.file){Z.big=1;sharper(i,original(p.file,1920))}}
function zput(){const st=$('#zs',zd),i=$('#zi',zd),W=st.clientWidth,H=st.clientHeight,k=Math.min(i.offsetWidth/(i.naturalWidth||1),i.offsetHeight/(i.naturalHeight||1)),w=(i.naturalWidth||1)*k*Z.s,h=(i.naturalHeight||1)*k*Z.s,mx=Math.max(0,(w-W)/2),my=Math.max(0,(h-H)/2);Z.x=Math.max(-mx,Math.min(mx,Z.x));Z.y=Math.max(-my,Math.min(my,Z.y));i.style.transform=`translate(${Z.x}px,${Z.y}px) scale(${Z.s})`;st.classList.toggle('in',Z.s>1);$('#zp',zd).textContent=Math.round(Z.s*100)+'%';$('[data-z=out]',zd).disabled=$('[data-z=fit]',zd).disabled=Z.s<=1;$('[data-z=in]',zd).disabled=Z.s>=Z.max;
  const p=Z.G[Z.n];if(p?.file&&Z.big===1&&Z.s>=2.5){Z.big=2;sharper(i,original(p.file,3840))}}
/* zoom around a point, so that what is under the finger or the mouse stays there */
function zoomAt(s,cx,cy){const r=$('#zs',zd).getBoundingClientRect(),px=(cx??r.left+r.width/2)-r.left-r.width/2,py=(cy??r.top+r.height/2)-r.top-r.height/2;s=Math.max(1,Math.min(Z.max,s));const k=s/Z.s;Z.x=px-(px-Z.x)*k;Z.y=py-(py-Z.y)*k;Z.s=s;zput()}
$('#zi',zd).addEventListener('load',()=>zput());addEventListener('resize',()=>{if(zd.open)zput()});
zd.addEventListener('click',e=>{const k=e.target.closest('[data-z]')?.dataset.z;if(!k)return;if(k==='close')zd.close();else if(k==='in')zoomAt(Z.s*1.5);else if(k==='out')zoomAt(Z.s/1.5);else if(k==='fit')zoomAt(1);else zoomTo(Z.n+(k==='next'?1:-1))});
document.addEventListener('keydown',e=>{if(!zd.open||e.altKey||e.ctrlKey||e.metaKey)return;const k=e.key,step=90;if(k==='+'||k==='=')zoomAt(Z.s*1.5);else if(k==='-')zoomAt(Z.s/1.5);else if(k==='0')zoomAt(1);else if(k.startsWith('Arrow')){if(Z.s>1){Z.x+=k==='ArrowLeft'?step:k==='ArrowRight'?-step:0;Z.y+=k==='ArrowUp'?step:k==='ArrowDown'?-step:0;zput()}else if(Z.G.length>1&&k==='ArrowRight')zoomTo(Z.n+1);else if(Z.G.length>1&&k==='ArrowLeft')zoomTo(Z.n-1);else return}else return;e.preventDefault()});
{const st=$('#zs',zd);let tap=0,moved=0,start=null;const mid=()=>{const a=[...Z.pts.values()];return a.length<2?null:{x:(a[0].x+a[1].x)/2,y:(a[0].y+a[1].y)/2,d:Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)}};
 st.addEventListener('wheel',e=>{e.preventDefault();zoomAt(Z.s*Math.exp(-Math.max(-60,Math.min(60,e.deltaMode?e.deltaY*20:e.deltaY))*(e.ctrlKey?.012:.004)),e.clientX,e.clientY)},{passive:false});
 st.addEventListener('pointerdown',e=>{if(e.button)return;st.setPointerCapture(e.pointerId);Z.pts.set(e.pointerId,{x:e.clientX,y:e.clientY});start={x:e.clientX,y:e.clientY};moved=Z.pts.size>1?99:0;st.classList.add('drag')});
 st.addEventListener('pointermove',e=>{const p=Z.pts.get(e.pointerId);if(!p)return;const m0=mid(),dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;const m=mid();if(m){Z.x+=m.x-m0.x;Z.y+=m.y-m0.y;zoomAt(Z.s*m.d/(m0.d||1),m.x,m.y)}else{moved+=Math.hypot(dx,dy);if(Z.s>1){Z.x+=dx;Z.y+=dy;zput()}}});
 const up=e=>{if(!Z.pts.delete(e.pointerId))return;if(!Z.pts.size)st.classList.remove('drag');if(e.type==='pointercancel'||Z.pts.size)return;
  const sx=e.clientX-start.x;if(Z.s===1&&moved<900&&Math.abs(sx)>60&&Math.abs(sx)>2*Math.abs(e.clientY-start.y)&&Z.G.length>1&&e.pointerType==='touch'){zoomTo(Z.n+(sx<0?1:-1));return}
  if(moved<8){const t=e.timeStamp;if(t-tap<320){zoomAt(Z.s>1?1:2.5,e.clientX,e.clientY);tap=0}else tap=t}};
 st.addEventListener('pointerup',up);st.addEventListener('pointercancel',up)}
zd.addEventListener('close',()=>{Z.pts.clear();$('#zi',zd).removeAttribute('src')});
const SL={photo:['photo','Add a photo of this athlete.'],portrait:['portrait','Add a portrait.'],logo:['logo','Add the company logo.']};
const ini=s=>s.replace(/\(.*?\)|,.*| and .*/g,'').split(/[\s-]+/).filter(w=>/^[A-Z]/.test(w)).map(w=>w[0]).slice(0,2).join('')||s[0];
const slot=c=>{const [n]=SL[c.slot],who=c.slot==='portrait'?c.who:c.name;return `<div class="slot" id="slot"><div class="ph ${c.slot==='logo'?'logo':''}">${people(c)[0]?`<img src="assets/portraits/small/${people(c)[0][0]}.webp" alt="">`:esc(ini(who))}</div><div><p><b>${esc(who)}</b><br><span id="slottext">${people(c)[0]?'You can add a picture of your own.':`Add a ${n} from your device.`} ${S.acct&&!S.practice?'It is kept in your account.':'It stays in this browser.'}</span></p><div class="row"><label class="btn small">Choose a ${n}<input type="file" accept="image/*" data-pick="${c.id}" hidden></label><button class="btn small" data-unpick="${c.id}" hidden>Remove</button><a href="${wiki(who.replace(/ and .*| with .*|,.*/,'')+(c.slot==='logo'?' company':''))}" target="_blank" rel="noopener">Look it up</a></div></div></div>`};
async function fillSlot(c){if(!c.slot)return;const u=await mine(c.id),s=$('#slot');if(!s)return;const put=src=>{$('.ph',s).innerHTML=`<img src="${src}" alt="">`;$('#slottext').textContent=`Your ${SL[c.slot][0]} is with this card.`};if(u){put(u);$('[data-unpick]',s).hidden=false}else tryFile(c.id,put)}
async function pick(id,file){if(!file)return;try{const b=await createImageBitmap(file),k=Math.min(1,1400/Math.max(b.width,b.height)),cv=document.createElement('canvas');cv.width=b.width*k;cv.height=b.height*k;const x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,cv.width,cv.height);x.drawImage(b,0,0,cv.width,cv.height);const bl=await new Promise(r=>cv.toBlob(r,'image/jpeg',.88));if(!await S.photo.set(id,bl)){toast('This browser did not keep the picture. Private windows often refuse.');return}delete urls[id];cardDlg(id);toast('Picture added.')}catch(e){toast('That file is not a picture this browser can read.')}}

/* ---------- Map ---------- */
const layer={k:'states',sel:null};
const LAY={states:'States',parks:'National parks',universities:'Universities',companies:'Companies',presidents:'Presidents’ places'};
const OFF={MI:[12,22],FL:[14,4],LA:[-9,-4],HI:[8,-14],ID:[2,20],VT:[-4,-10],NH:[3,8],MD:[2,-6],KY:[8,2],WV:[-5,5],CA:[-6,4],AK:[2,-6]},TINY=['RI','DE','DC','CT','NJ','MA','NH','VT','MD'];
function pageMap(){const r=S.calc(),pins=layer.k!=='states';if(!layer.sel&&!pins)layer.sel=[...r.got.keys()].filter(k=>S.byId[k].cat==='states').at(-1)||'st-de';let h='';const sc=CARDS.filter(c=>c.cat==='states');
  sc.forEach(c=>h+=`<path class="st${!pins&&r.got.has(c.id)?' on':''}" d="${USMAP.st[c.code].d}" data-pin="${c.id}" ${pins?'style="cursor:default"':`tabindex="0" role="button" aria-label="${c.name}"`}/>`);h+=`<path class="st" d="${USMAP.st.DC.d}" style="cursor:default"/>`;
  if(!pins)sc.forEach(c=>{if(TINY.includes(c.code))return;const o=OFF[c.code]||[0,0];h+=`<text class="lb${r.got.has(c.id)?' on':''}" x="${c.xy[0]+o[0]}" y="${c.xy[1]+o[1]+4}">${c.code}</text>`});
  if(layer.k==='parks')h+=`<rect class="inset" x="556" y="572" width="112" height="34" rx="3"/><text class="lb" x="623" y="593" style="font-size:9px">Am. Samoa</text><rect class="inset" x="858" y="564" width="112" height="34" rx="3"/><text class="lb" x="933" y="586" style="font-size:9px">Virgin Is.</text>`;
  if(pins)CARDS.filter(c=>c.cat===layer.k&&c.xy).sort((a,b)=>r.got.has(a.id)-r.got.has(b.id)).forEach(c=>{let [x,y]=c.xy;if(c.id==='np-american-samoa')[x,y]=[573,589];if(c.id==='np-virgin-islands')[x,y]=[874,581];h+=`<circle class="pin ${r.got.has(c.id)?'on':'off'}" cx="${x}" cy="${y}" r="6.5" data-pin="${c.id}" tabindex="0" role="button" aria-label="${r.got.has(c.id)?esc(c.name):'A card that you do not have yet'}"/>`});
  const n=CARDS.filter(c=>c.cat===layer.k&&r.got.has(c.id)).length;
  view.innerHTML=`<section class="page"><div class="wrap"><div class="page-head"><h1>The map</h1><p class="lead">Fifty states, 3.8 million square miles and about 340 million people. ${pins?'Red pins are cards that you hold. Grey pins are still to come.':'States that you have collected are blue. You can read about any state, collected or not.'}</p></div>
  <div class="filters"><div class="seg" role="group" aria-label="Show on the map">${Object.entries(LAY).map(([k,t])=>`<button data-lay="${k}" aria-pressed="${layer.k===k}">${t}</button>`).join('')}</div><span style="color:var(--mute)">${n} of ${CATS[layer.k].n} collected</span></div>
  <div class="mapgrid"><svg class="usmap" viewBox="-6 0 990 612" role="group" aria-label="Map of the United States">${h}</svg><div class="sidecard" id="side" aria-live="polite"></div></div>
  <div class="regions">${[['Northeast','Nine small states with a long history. Boston, New York and Philadelphia saw the Revolution, and Ellis Island welcomed about twelve million newcomers.'],['South','Sixteen states from the Chesapeake Bay to the Rio Grande. Blues, jazz, country and rock all started here, and so did the civil rights movement.'],['Midwest','Twelve states around the Great Lakes and the plains. They feed the country, and they gave it the skyscraper, the airplane and the assembly line.'],['West','Thirteen states of mountains, deserts and coast, with Alaska and Hawaii. Most of the national parks are here, together with Hollywood and Silicon Valley.']].map(([a,b])=>`<div><div class="stand">${zoomer('map-'+a.toLowerCase(),ANIMAL[a])}</div><h3>${a}</h3><p>${b}</p><p style="color:var(--mute);font-size:.94rem">${sc.filter(c=>c.reg===a).map(c=>c.name).sort().join(', ')}</p></div>`).join('')}</div></div></section>`;side()}
function side(){const c=layer.sel&&S.byId[layer.sel],r=S.calc(),e=$('#side');$$('.sel').forEach(x=>x.classList.remove('sel'));if(!c||c.cat!==layer.k){e.innerHTML=`<h2>${LAY[layer.k]}</h2><p>${layer.k==='states'?'Choose a state on the map to read about it.':'Choose a pin to open its card.'}</p>`;return}
  $(`[data-pin="${c.id}"]`)?.classList.add('sel');const g=r.got.has(c.id);
  if(c.cat!=='states'&&!g){const m=S.missed(c);e.innerHTML=`<h2>${m?'A missed card':'Still to come'}</h2><p>This pin is ${CATS[c.cat].one}${c.cat==='parks'?'':' or a place linked to one'}. ${m?`It belonged to ${long(c.day)}, and you can open it with ${S.PRICE} gems.`:`Finish the whole list on ${long(c.day)} to find out which one.`}</p>${m?`<button class="btn main" data-buy="${c.id}" ${r.gems<S.PRICE?'disabled':''}>Open for ${S.PRICE} gems</button>`:''}`;return}
  e.innerHTML=`${c.file?`<button class="zoomable sidepic" type="button" data-zoom="${c.id}" data-n="${['athletes','presidents'].includes(c.cat)?people(c).length:0}" aria-label="Zoom in: ${esc(c.cap)}"><img src="${imgURL(c)}" alt="${esc(c.cap)}">${LENS}</button>`:''}<div class="side-head"><div><h2>${esc(c.name)}</h2><p style="color:var(--mute)">${esc(c.sub)}</p></div>${c.reg?zoomer('map-'+c.reg.toLowerCase(),ANIMAL[c.reg]):''}</div><p>${c.text.map(esc).join(' ')}</p><dl class="facts">${c.facts.map(([a,b])=>`<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl>${g?`<button class="btn" data-card="${c.id}">Open the card</button>`:`<p style="color:var(--mute)">Its card belongs to ${long(c.day)}.</p>`}`}

/* ---------- Progress ---------- */
function pageProg(){const r=S.calc(),L=r.log,t=S.today(),full=L.filter(l=>l.k===4).length,avg=L.length?L.reduce((a,l)=>a+l.p,0)/L.length:0,g=r.index-100;
  const stat=(v,s)=>`<div><b class="num">${v}</b><span>${s}</span></div>`;
  const ind=INDICATORS.map(x=>{const v=x.v*r.index/100;return `<tr><td>${x.t}</td><td>${x.pre}${nf(x.v,x.d)}${x.u}</td><td><b>${x.pre}${nf(v,x.d)}${x.u}</b></td><td class="${g>=0?'up':'down'}">${pc(g)}</td></tr>`}).join('');
  const months=S.MONTHS.map((m,i)=>{const a=S.MST[i],q=L.filter(l=>l.i>=a&&l.i<a+S.MLEN[i]);if(!q.length)return '';const b0=L.filter(l=>l.i<a).at(-1)?.index??100;return `<tr><td>${m}</td><td>${q.length}</td><td>${Math.round(q.reduce((s,l)=>s+l.p,0)/q.length)}%</td><td>${q.filter(l=>l.k===4).length}</td><td>${q.reduce((s,l)=>s+l.dg,0)}</td><td>${pc((q.at(-1).index/b0-1)*100)}</td></tr>`}).join('');
  view.innerHTML=`<section class="page"><div class="wrap"><div class="page-head"><h1>Progress report</h1><p class="lead">${L.length?`From ${long(L[0].i)} to ${long(L.at(-1).i)}.`:'Your report starts with your first finished day.'}</p><div class="row no-print"><button class="btn" data-print>Print or save as PDF</button><button class="btn" data-csv>Download as a table</button></div></div>
  <div class="stats">${stat(L.length,'days counted')}${stat(Math.round(avg)+'%','of tasks done on an average day')}${stat(full,'full days')}${stat(r.streak,`full days in a row now, ${r.best} at best`)}${stat(`${r.got.size}`,'cards of 365')}</div>
  ${L.length?`<div class="report"><div><h2 style="margin-bottom:12px">In short</h2>${story(r)}</div>${eagle(EAGLE.moods[S.tier(Math.round(L.slice(-7).reduce((a,l)=>a+l.p,0)/L.slice(-7).length),100).k])}</div>`:''}
  <h2>Your eagle</h2><p style="color:var(--mute);margin-top:8px">It grows with your collection. You hold ${r.got.size} ${r.got.size===1?'card':'cards'}.</p><div class="ages">${EAGLE.ages.map(([a,n,t])=>`<div class="${r.got.size>=n?'':'later'}">${r.got.size>=n?zoomer(`eagle-${a}-steady`,`Your eagle: ${t.toLowerCase()}`):friend(`eagle-${a}-steady`)}<b>${t}</b><span>${n?`at ${n} cards`:'from the first day'}</span></div>`).join('')}</div><div class="plank inside"></div>
  <div class="charts"><div class="chart wide"><h3>National index</h3><p class="sub">All eight indicators together. The year begins at 100.</p><div id="c1"></div></div>
  <div class="chart"><h3>How your days ended</h3><p class="sub">Number of days in each reward step.</p><div id="c2"></div></div>
  <div class="chart"><h3>Best days of the week</h3><p class="sub">Average share of tasks done.</p><div id="c3"></div></div>
  <div class="wide"><h2 style="margin:18px 0 12px">Eight indicators</h2><div class="scroll"><table class="t"><thead><tr><th>Indicator</th><th>1 January</th><th>Now</th><th>Change</th></tr></thead><tbody>${ind}</tbody></table></div><p style="color:var(--mute);margin-top:10px">The starting figures are rounded real values from 2024 and 2025. Every change after that comes from your lists.</p></div>
  ${months?`<div class="wide"><h2 style="margin:18px 0 12px">Month by month</h2><div class="scroll"><table class="t"><thead><tr><th>Month</th><th>Days</th><th>Average</th><th>Full days</th><th>Gems</th><th>Index</th></tr></thead><tbody>${months}</tbody></table></div></div>`:''}
  <div class="wide"><h2 style="margin:18px 0 12px">Collection</h2><div class="scroll"><table class="t"><thead><tr><th>Shelf</th><th>Yours</th><th>Of</th></tr></thead><tbody>${Object.entries(CATS).map(([k,c])=>`<tr><td><a href="#collection/${k}">${c.t}</a></td><td>${CARDS.filter(x=>x.cat===k&&r.got.has(x.id)).length}</td><td>${c.n}</td></tr>`).join('')}</tbody></table></div></div></div></div></section>`;
  line($('#c1'),L);bars($('#c2'),TIERS.map(x=>({t:x.t,v:L.filter(l=>l.k===x.k).length,hot:x.k===4})),v=>v,'days');
  const wd=[1,2,3,4,5,6,0].map(w=>{const q=L.filter(l=>new Date(Date.UTC(2027,0,1+l.i)).getUTCDay()===w);return{t:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][w],v:q.length?q.reduce((s,l)=>s+l.p,0)/q.length:0,n:q.length}});const mx=Math.max(...wd.map(x=>x.v));wd.forEach(x=>x.hot=x.v>0&&x.v===mx);bars($('#c3'),wd,v=>Math.round(v)+'%','',100)}
function story(r){const L=r.log,last=L.slice(-7),prev=L.slice(-14,-7),m=a=>a.reduce((s,l)=>s+l.p,0)/a.length,a=m(last);const p=[`In the last ${last.length===1?'day':last.length+' days'} you finished ${Math.round(a)}% of your tasks on average, with ${last.filter(l=>l.k===4).length} full ${last.filter(l=>l.k===4).length===1?'day':'days'}.`];
  if(prev.length===7){const d=a-m(prev);p.push(Math.abs(d)<2?'That is level with the week before.':`That is ${Math.abs(Math.round(d))} points ${d>0?'better':'lower'} than the week before.`)}
  const ts={};L.forEach(l=>S.day(l.i).t.forEach(t=>{const q=ts[t.c]??=[0,0];q[1]++;if(t.d)q[0]++}));const e=Object.entries(ts).filter(x=>x[1][1]>=3).sort((x,y)=>y[1][0]/y[1][1]-x[1][0]/x[1][1]);let k='';if(e.length>1){const b=e[0],w=e.at(-1);if(b[1][0]/b[1][1]-w[1][0]/w[1][1]>.05)k=`${KINDS[b[0]]} tasks get done most often, at ${Math.round(b[1][0]/b[1][1]*100)}%. ${KINDS[w[0]]} tasks need the most care, at ${Math.round(w[1][0]/w[1][1]*100)}%.`}
  const av=L.reduce((s,l)=>s+l.n,0)/L.length,adv=a>=85?'Your lists fit your days. Keep them this size.':a>=50?`Your average list has ${av.toFixed(1)} tasks. Try one fewer tomorrow and aim for a full day.`:'Make tomorrow’s list very short. Three small tasks, all of them done, will turn this around.';
  return `<p>${p.join(' ')}</p>${k?`<p>${k}</p>`:''}<p style="margin:0">${adv}</p>`}
const tip=(()=>{let e;return{show(x,y,h){e??=document.body.appendChild(Object.assign(document.createElement('div'),{className:'tip'}));e.hidden=false;e.innerHTML=h;const w=e.offsetWidth;e.style.left=Math.max(6,Math.min(innerWidth-w-6,x-w/2))+'px';e.style.top=(y-e.offsetHeight-14)+'px'},hide(){if(e)e.hidden=true}}})();
function line(el,L){const W=1160,H=290,l=52,r=70,tp=14,b=34;const D=[{i:L.length?L[0].i-1:-1,index:100},...L];if(D.length<2){el.innerHTML='<p class="empty">The line begins after your first finished day.</p>';return}
  let lo=Math.min(...D.map(d=>d.index)),hi=Math.max(...D.map(d=>d.index));const st=[.2,.5,1,2,5,10,20,50,100,200].find(s=>(hi-lo||.4)/s<=4)||200;lo=Math.floor(lo/st)*st;hi=Math.ceil(hi/st)*st;if(lo===hi)hi+=st;const x0=D[0].i,x1=Math.max(D.at(-1).i,x0+6),X=i=>l+(i-x0)/(x1-x0)*(W-l-r),Y=v=>tp+(hi-v)/(hi-lo)*(H-tp-b),dp=st<1?1:0;let g='';for(let v=lo;v<=hi+1e-9;v+=st)g+=`<path d="M${l} ${Y(v)}H${W-r}" stroke="${Math.abs(v-100)<1e-6?'#8FA6C2':'#DDE6F0'}"/><text x="${l-10}" y="${Y(v)+4}" text-anchor="end">${v.toFixed(dp)}</text>`;
  const span=x1-x0;if(span>45)S.MST.forEach((m,i)=>{if(m>=x0&&m<=x1)g+=`<text x="${X(m)}" y="${H-10}">${S.MONTHS[i].slice(0,3)}</text>`});else for(let i=x0+1;i<=x1;i+=Math.max(1,Math.ceil(span/7)))g+=`<text x="${X(i)}" y="${H-10}" text-anchor="middle">${short(i)}</text>`;
  const e=D.at(-1);el.innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="National index, now ${e.index.toFixed(2)}">${g}<path d="${D.map((d,i)=>(i?'L':'M')+X(d.i).toFixed(1)+' '+Y(d.index).toFixed(1)).join('')}" fill="none" stroke="#0A3161" stroke-width="2.5" stroke-linejoin="round"/><circle cx="${X(e.i)}" cy="${Y(e.index)}" r="5" fill="#B31942" stroke="#fff" stroke-width="2"/><text class="v" x="${X(e.i)+11}" y="${Y(e.index)+5}">${e.index.toFixed(1)}</text><g class="h" visibility="hidden"><path d="M0 ${tp}V${H-b}" stroke="#0B1B33"/><circle r="5" fill="#0A3161" stroke="#fff" stroke-width="2"/></g><rect x="${l}" y="0" width="${W-l-r}" height="${H-b}" fill="transparent"/></svg>`;
  const s=$('svg',el),h=$('.h',el);s.onpointermove=ev=>{const q=s.getBoundingClientRect(),i=x0+((ev.clientX-q.left)/q.width*W-l)/(W-l-r)*(x1-x0),d=D.reduce((a,c)=>Math.abs(c.i-i)<Math.abs(a.i-i)?c:a);h.setAttribute('visibility','visible');h.setAttribute('transform',`translate(${X(d.i)} 0)`);$('circle',h).setAttribute('cy',Y(d.index));tip.show(q.left+X(d.i)/W*q.width,q.top+Y(d.index)/H*q.height,`${d.i<0||d===D[0]?'Start':long(d.i)}<br><b>${d.index.toFixed(2)}</b>${d.p!=null?`, ${Math.round(d.p)}% done`:''}`)};s.onpointerleave=()=>{h.setAttribute('visibility','hidden');tip.hide()}}
function bars(el,D,f,unit,max){const W=560,H=250,b=30,tp=24,mx=max||Math.max(1,...D.map(d=>d.v)),w=W/D.length,bw=Math.min(58,w-14);el.innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${D.map(d=>d.t+': '+f(d.v)).join(', ')}"><path d="M0 ${H-b}H${W}" stroke="#8FA6C2"/>${D.map((d,i)=>{const h=(H-b-tp)*d.v/mx,x=i*w+(w-bw)/2,y=H-b-h,q=Math.min(4,h);return `<g data-tip="${d.t}: ${f(d.v)}${unit?' '+unit:''}"><rect x="${i*w}" y="0" width="${w}" height="${H}" fill="transparent"/>${h>0?`<path class="bar${d.hot?' hot':''}" d="M${x} ${H-b}V${y+q}q0 -${q} ${q} -${q}h${bw-2*q}q${q} 0 ${q} ${q}V${H-b}z"/>`:''}<text class="v" x="${x+bw/2}" y="${y-7}" text-anchor="middle">${f(d.v)}</text><text x="${x+bw/2}" y="${H-9}" text-anchor="middle">${d.t}</text></g>`}).join('')}</svg>`;
  $$('[data-tip]',el).forEach(g=>{g.onpointermove=e=>tip.show(e.clientX,e.clientY,g.dataset.tip);g.onpointerleave=tip.hide})}
const down=(n,b,t)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([b],{type:t}));a.download=n;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)};
function csv(){const L=S.calc().log;if(!L.length){toast('There is nothing to download yet.');return}const q=s=>'"'+String(s).replace(/^([=+\-@])/,"'$1").replace(/"/g,'""')+'"';down('magic-of-america-report.csv','\ufeff'+['Date,Tasks,Done,Percent,Index,Gems,Card,Notes',...L.map(l=>[S.iso(l.i),l.n,l.done,Math.round(l.p),l.index.toFixed(3),l.gems,q(l.k===4?S.byDay[l.i].name:''),q(S.day(l.i).j)].join(','))].join('\r\n'),'text/csv')}

/* ---------- Keep going ---------- */
let how=null;const HOWMOOD={great:'proud',mixed:'unsure',bad:'tired',stopped:'steady'};
function pageKeep(){const r=S.calc();view.innerHTML=`<section class="letter"><div><h1>Keep going</h1><p>Some days this year will not go the way you wrote them down. That is certain, and it is allowed for. The flag has 365 pieces, and it still looks like a flag when a few of them stay pale.</p><p>What counts is that you open the next day. The road is long, it is yours, and the best views on it are still ahead of you.</p></div><div class="road"><img class="bg" src="assets/scenes/month-10.webp" alt="A mountain road through an autumn forest, carved in wood">${eagle('proud')}${sceneBtn(9)}</div></section><div class="plank"></div>
  <section class="page" style="padding-top:44px"><div class="wrap"><h2>How did it go?</h2><div class="howday">${Object.entries(HOWDAY).map(([k,[t]])=>`<button data-how="${k}" aria-pressed="${how===k}">${t}</button>`).join('')}</div><div class="reply"><div id="howbird">${eagle(HOWMOOD[how]||'steady')}</div><p class="answer" id="ans" aria-live="polite">${how?HOWDAY[how][1]:'Choose the one that fits, and read the answer.'}</p></div>
  <div class="sec" style="margin-top:36px"><h2>How the game works</h2><ol class="steps"><li><b>Write your list</b>Add the tasks for the day. Give each one a start and an end between 00.00 and 24.00 if you like.</li><li><b>Work through it</b>Tick the star next to a task when it is done. The bar under the list shows what the day is worth.</li><li><b>Finish the day</b>Press the red button in the evening, or let the day finish by itself at midnight.</li><li><b>Keep the reward</b>A full list turns over the card of the day. Other days still move your gems and indicators.</li></ol></div>
  <div class="sec"><h2>What each day is worth</h2><div class="scroll" style="margin-top:16px"><table class="t"><thead><tr><th>Tasks done</th><th>Eight indicators</th><th>Gems</th><th>Card of the day</th></tr></thead><tbody>${[...TIERS].reverse().map(x=>`<tr><td><b>${x.t}</b></td><td class="${x.boost>0?'up':'down'}">${pc(x.boost)}</td><td class="${x.gems>0?'up':'down'}">${x.gems>0?'+':'\u2212'}${Math.abs(x.gems)}</td><td>${x.k===4?'Yes':'Open it later for '+S.PRICE+' gems'}</td></tr>`).join('')}</tbody></table></div></div>
  <div class="sec"><h2>People and places that carried on</h2><div class="stories">${STORIES.map(([a,b])=>`<div><h3>${a}</h3><p>${b}</p></div>`).join('')}</div></div>
  <div class="sec faq"><h2 style="margin-bottom:12px">Questions</h2>${FAQ.map(([a,b])=>`<details><summary>${a}</summary><p>${b}</p></details>`).join('')}</div>
  <div class="sec row"><a class="btn main" href="#today">Open today’s list</a>${S.practice?'':'<button class="btn" data-startp>Try a practice year</button>'}</div></div></section>`}

/* ---------- Private ---------- */
let pd=null,pmon=null,psay='';
function runs(){const t=Math.min(364,S.today());let run=0,best=0,no=0,yes=0;for(let i=0;i<=t;i++){const m=S.day(i).m;if(m===2){run++;no++;best=Math.max(best,run)}else{if(m===1)yes++;if(m||i<t)run=0}}return{run,best,no,yes}}
function pagePriv(){const t=S.today(),last=Math.min(364,t);if(pd==null||pd>last)pd=Math.max(0,last);if(pmon==null)pmon=monthOf(pd);const m=S.day(pd).m,q=runs(),r=S.calc(),st=S.MST[pmon],n=S.MLEN[pmon],lead=(new Date(Date.UTC(2027,pmon,1)).getUTCDay()+6)%7;
  let h='';['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].forEach(d=>h+=`<div class="wd">${d}</div>`);for(let i=0;i<lead;i++)h+='<div></div>';
  for(let d=0;d<n;d++){const i=st+d,v=S.day(i).m,w=v===2?'No':v===1?'Yes':'';h+=`<button class="sq${v?' m'+v:''}${i===t?' now':''}" data-pday="${i}" aria-pressed="${i===pd}" ${i>t?'disabled':''} aria-label="${esc(long(i))}${w?'. '+w:', no answer'}"><b>${d+1}</b><span>${w}</span></button>`}
  const yr=S.MONTHS.map((x,a)=>`<span>${x.slice(0,3)}</span><div>${Array.from({length:S.MLEN[a]},(_,d)=>`<i class="m${S.day(S.MST[a]+d).m||0}"></i>`).join('')}</div>`).join('');
  view.innerHTML=`<section class="page"><div class="wrap"><div class="page-head"><h1>Masturbation tracker</h1><p class="lead">One answer a day. No adds ${S.HABIT} gems and yes takes ${S.HABIT}. This is your own goal, so the page only counts.</p></div>
  <div class="ask"><div><h2>${esc(long(pd))}</h2>${t>=0?`<p id="askq">Did you masturbate ${pd===t?'today':'on this day'}?</p><div class="yn" role="group" aria-labelledby="askq"><button data-ans="2" aria-pressed="${m===2}"><b>No</b><span>+${S.HABIT} gems</span></button><button data-ans="1" aria-pressed="${m===1}"><b>Yes</b><span>−${S.HABIT} gems</span></button></div>${m?'<button class="link" data-ans="0">Remove this answer</button>':'<p class="fine" style="margin:0">Choose another day below to fill it in or change it.</p>'}`:`<p>The tracker opens on January 1. To try it now, <button class="link" data-startp>start a practice year</button>.</p>`}</div>
  <div class="perch"><p class="say" aria-live="polite">${esc(psay||'Fill in today, whichever answer it is.')}</p><div id="pbird">${eagle(m===2?'proud':'steady')}</div></div></div><div class="plank inside"></div>
  <div class="stats four"><div><b>${q.run}</b><span>${q.run===1?'day':'days'} without in a row</span></div><div><b>${q.best}</b><span>${q.best===1?'day':'days'} in the longest run</span></div><div><b>${q.no} of ${q.no+q.yes}</b><span>answered days without</span></div><div><b>${r.hab>0?'+':r.hab<0?'−':''}${Math.abs(r.hab)}</b><span>gems from these answers</span></div></div>
  <div class="priv"><div><div class="months" role="group" aria-label="Month">${S.MONTHS.map((x,i)=>`<button data-pmon="${i}" aria-pressed="${i===pmon}" aria-label="${x}">${x.slice(0,3)}</button>`).join('')}</div><div class="cal sqs">${h}</div></div>
  <div><h3>The whole year</h3><div class="yr" role="img" aria-label="${q.no} days without, ${q.yes} days with">${yr}</div><div class="key"><span><i class="m2"></i>No</span><span><i class="m1"></i>Yes</span><span><i class="m0"></i>No answer</span></div><p class="fine">A day without an answer changes no gems, but it ends a run.</p></div></div></div></section>`}
const still=(f,sel)=>{const y=scrollY;f();scrollTo({top:y,behavior:'instant'});$(sel)?.focus({preventScroll:true})};
function answer(v){const d=S.edit(pd),was=S.calc().gems;if(d.m===v)return;d.m=v;S.save();const dg=S.calc().gems-was;psay=v?pickOne(EAGLE[v===2?'no':'yes']):'The answer is gone. You can fill it in again.';play(v===2?'check':'uncheck',.7);chrome();still(pagePriv,`[data-ans="${v}"]`);hop($('#pbird'));if(v===1&&!dg)toast('You had no gems, so none were taken.')}

/* ---------- Settings, credits ---------- */
const TUNES={'america-the-beautiful':'America the Beautiful','yankee-doodle':'Yankee Doodle','star-spangled-banner':'The Star-Spangled Banner'};
function settings(){const s=S.S.set;openDlg(`<div class="in"><h2 style="margin-bottom:20px">Settings</h2>
  <label class="check"><input type="checkbox" id="s-sound" ${s.sound?'checked':''}> Play sounds when I tick tasks and finish days</label>
  <label class="field"><span>Volume</span><input type="range" id="s-vol" min="0" max="1" step="0.05" value="${s.vol}"></label>
  <label class="field"><span>Music</span><select id="s-tune">${Object.entries(TUNES).map(([k,t])=>`<option value="${k}"${s.tune===k?' selected':''}>${t}</option>`).join('')}</select></label>
  <label class="field"><span>First day of your year</span><input type="date" id="s-start" min="2027-01-01" max="2027-12-31" value="${S.iso(S.startDay())}"><small>Days before this one do not count against you.</small></label>
  <div class="field"><span>Your data</span><div class="row"><button class="btn small" data-export>Save a backup</button><label class="btn small">Open a backup<input type="file" accept=".json,application/json" id="s-import" hidden></label></div><small>The backup holds your lists, notes, cards and added pictures.</small></div>
  <div class="field"><span>Your devices</span>${Cloud.ready?`<div class="row"><button class="btn small" data-account>${S.acct?'Open your account':'Sign in or create an account'}</button></div><small>${S.acct?esc(STATE[Cloud.state]?.()||''):'With an account, the same year is on your phone and your computer.'}</small>`:`<small>${Cloud.broken?'There is a mistake in js/firebase-config.js, so accounts are off. FIREBASE-SETUP.md shows how the file should look.':'Accounts are off. FIREBASE-SETUP.md explains how to switch them on.'}</small>`}</div>
  <div class="field"><span>Practice</span><div class="row">${S.practice?'<button class="btn small" data-endp>Leave practice</button>':'<button class="btn small" data-startp>Try a practice year</button>'}</div><small>A separate year in which you can skip ahead and see the rewards.</small></div>
  <div class="field" style="margin:0"><span>Start over</span><div class="row"><button class="btn small" data-wipe>Delete ${S.practice?'the practice year':'everything'}</button></div></div></div>`,true)}
const b64=b=>new Promise(r=>{const f=new FileReader;f.onload=()=>r(f.result);f.readAsDataURL(b)});
async function exportAll(){const ph=await S.photo.all(),o={app:'magic-of-america',saved:new Date().toISOString(),data:S.S,photos:{}};for(const k in ph)o.photos[k]=await b64(ph[k]);down(`magic-of-america-backup-${new Date().toISOString().slice(0,10)}.json`,JSON.stringify(o),'application/json')}
async function importAll(f){try{const o=JSON.parse(await f.text());if(o.app!=='magic-of-america'||!o.data)throw 0;const n=Object.keys(o.data.days||{}).length;if(!confirm(`This backup has ${n} ${n===1?'day':'days'}. It replaces what is here now. Continue?`))return;S.replace(o.data);for(const k in o.photos||{})if(S.byId[k]&&/^data:image\//.test(o.photos[k]))await S.photo.set(k,await(await fetch(o.photos[k])).blob());forgetPics();dlg.close();boot();toast('Backup opened.')}catch(e){toast('That file is not a backup of this site.')}}
function credits(){openDlg(`<div class="in"><h2 style="margin-bottom:14px">Credits</h2><p>The photos come from Wikimedia Commons, shown at reduced size and cropped to fit. Each one keeps its own licence, and its page names the author.</p><p>Map outlines are from the US Census Bureau, through the us-atlas package. The typefaces are Alfa Slab One, Overpass and Big Shoulders, under the SIL Open Font License. The carved animals, athletes, objects and monthly scenes were made for this site with ChatGPT. The portraits of the presidents and inventors were added by the owner of the site. The tunes are in the public domain, and were rendered for this site with samples from the FluidR3 sound set (MIT licence).</p><ul class="credits">${CARDS.filter(c=>c.file).sort((a,b)=>a.name.localeCompare(b.name)).map(c=>`<li><a href="${commons(c.file)}" target="_blank" rel="noopener">${esc(c.name)}</a></li>`).join('')}</ul></div>`)}

/* ---------- account ---------- */
const STATE={loading:()=>'Connecting to your account.',syncing:()=>'Saving to your account.',synced:()=>'Everything is saved to your account.',offline:()=>'There is no connection. Your changes are kept on this device and go out when it is back.',paused:()=>'The practice year is not saved to your account.',expired:()=>'You are signed out of your account on this device. Your lists are still here. Sign in again to go on saving them.',error:()=>Cloud.err,out:()=>''};
const PERSON='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4.2" fill="currentColor"/><path fill="currentColor" d="M3.6 21c.5-4.9 3.9-7.4 8.400-7.4s7.9 2.5 8.4 7.4z"/></svg>';
function badge(){const b=$('#account');b.hidden=!Cloud.ready;const st=Cloud.state,bad=['error','expired'].includes(st);if(!b.firstChild)b.innerHTML=PERSON+'<i></i>';b.dataset.state=!S.acct?'out':bad?'bad':['offline','paused'].includes(st)?'wait':st==='synced'?'ok':'busy';const t=S.acct?'Your account. '+(STATE[st]?.()||''):'Sign in';b.title=t;b.setAttribute('aria-label',t);const l=$('#acct-state');if(l){l.textContent=STATE[st]?.()||'';l.className='acct-state'+(bad?' bad':'')}}
function account(msg=''){if(!Cloud.ready)return;if(S.acct&&Cloud.state!=='expired'){openDlg(`<div class="in" id="acct"><h2 style="margin-bottom:12px">Your account</h2><p><b>${esc(S.acct.email)}</b></p><p class="acct-state" id="acct-state" role="status"></p>
  <div class="row"><button class="btn main" data-acct="sync">Save now</button><button class="btn" data-acct="out">Sign out</button></div><p class="fine">Signing out takes your lists off this device. They stay in your account.</p>
  <details class="gone"><summary>Delete my account</summary><p>This removes your lists, notes, cards and pictures from every device. It cannot be undone. Save a backup in Settings first if you may want them later.</p>${Cloud.password()?'<label class="field"><span>Your password</span><input type="password" id="a-del" autocomplete="current-password"></label>':''}<button class="btn small" data-acct="erase">Delete my account</button></details><p class="acct-err" id="acct-err" role="alert"></p></div>`,true);badge();return}
  Cloud.warm();openDlg(`<div class="in" id="acct"><h2 style="margin-bottom:12px">${S.acct?'Sign in again':'Your year on every device'}</h2><p>${S.acct?esc(STATE.expired()):'With an account, your lists, notes, cards and pictures are the same on your phone and your computer. The lists that are already here come with you.'}</p>
  <button class="btn wide" type="button" data-acct="google">Continue with Google</button><p class="or"><span>or use your email</span></p>
  <form id="acct-form"><label class="field"><span>Email</span><input type="email" id="a-mail" autocomplete="email" value="${esc(S.acct?.email?.includes('@')?S.acct.email:'')}"></label><label class="field"><span>Password</span><input type="password" id="a-pass" autocomplete="current-password" minlength="6"></label>
  <p class="acct-err" id="acct-err" role="alert">${esc(msg)}</p><div class="row"><button class="btn main" data-acct="in">Sign in</button><button class="btn" type="button" data-acct="new">Create an account</button></div></form>
  <p class="fine"><button class="link" type="button" data-acct="reset">I forgot my password</button></p></div>`,true)}
async function acctDo(k){const er=$('#acct-err'),B=$$('#acct [data-acct]'),m=$('#a-mail')?.value.trim(),p=$('#a-pass')?.value;if(er)er.textContent='';
  if(k==='erase'&&!confirm('Delete your account and everything in it, on every device?'))return;B.forEach(b=>b.disabled=true);
  try{if(k==='google')await Cloud.google();else if(k==='in')await Cloud.signIn(m,p);else if(k==='new')await Cloud.create(m,p);
    else if(k==='reset'){await Cloud.reset(m);er.textContent='If that address has an account, an email with a link is on its way. Look in the spam folder too.'}
    else if(k==='sync')await Cloud.push();else if(k==='out'){if(await Cloud.signOut()){dlg.close();toast('Signed out.')}}else if(k==='erase'){await Cloud.erase($('#a-del')?.value||'');dlg.close();toast('Your account is deleted.')}}
  catch(e){if(!/popup-closed|cancelled-popup/.test(e?.code||'')){const x=$('#acct-err');if(x)x.textContent=Cloud.text(e)}}finally{B.forEach(b=>b.disabled=false)}}
const forgetPics=()=>{for(const k in urls){if(urls[k])URL.revokeObjectURL(urls[k]);delete urls[k]}};
addEventListener('moa-cloud',badge);
addEventListener('moa-account',()=>{forgetPics();cur=clampToday();boot();badge();if(S.acct&&dlg.open&&$('#acct'))dlg.close();if(S.acct){toast('Signed in as '+S.acct.email);morning()}});
addEventListener('moa-picture',e=>{const k=e.detail;if(urls[k])URL.revokeObjectURL(urls[k]);delete urls[k];if(page!=='keep-going'&&page!=='map')remote()});
addEventListener('moa-guest',e=>{const n=e.detail;openDlg(`<div class="in"><h2 style="margin-bottom:12px">Lists from before you signed in</h2><p>This device has ${n} ${n===1?'day':'days'} that ${n===1?'is':'are'} not in your account yet. Add ${n===1?'it':'them'} to your account? Tasks on the same day are put together.</p><div class="row"><button class="btn main" data-guest="add">Add to my account</button><button class="btn" data-guest="apart">Keep apart</button></div><p class="fine">If you keep them apart, they come back on this device when you sign out.</p></div>`,true)});
/* Something changed on another device. Show it, but never while a task is being typed or a block is being dragged. */
let waiting=false;
function remote(){const a=document.activeElement;if(drag||(a?.closest?.('#todo')&&a.matches('input,select'))){waiting=true;return}waiting=false;
  const y=scrollY,f=a?.dataset?.tick?`[data-tick="${a.dataset.tick}"]`:a?.dataset?.blk?`[data-blk="${a.dataset.blk}"]`:a?.id==='q'?'#q':'';
  if(page==='today'){ref();const j=$('#j');if(j&&a!==j)j.value=S.day(cur).j}else if(page==='keep-going')chrome();else{chrome();const q=a?.id==='q'?a.selectionStart:0;PAGES[page]();if(a?.id==='q')$('#q')?.setSelectionRange(q,q)}
  if(f)$(f)?.focus({preventScroll:true});scrollTo({top:y,behavior:'instant'})}
addEventListener('moa-remote',remote);view.addEventListener('focusout',()=>setTimeout(()=>{if(waiting)remote()},60));

/* ---------- events ---------- */
document.addEventListener('click',e=>{const q=s=>e.target.closest(s);let x;
  if(x=q('[data-openday]')){dlg.close();cur=+x.dataset.openday;go('today');return}
  if(x=q('[data-day]')){cur=+x.dataset.day;if(page!=='today')go('today');else{const f=x.closest('.flag');pageToday();if(f)$('.day-head').scrollIntoView({block:'start'})}scrollPlan();return}
  if(x=q('[data-buy]')){buy(x.dataset.buy);return}
  if(x=q('[data-card]')){cardDlg(x.dataset.card);return}
  if(x=q('[data-tick]')){tick(x.dataset.tick);return}
  if(x=q('[data-del]')){const d=S.edit(cur),i=d.t.findIndex(t=>t.id===x.dataset.del),t=d.t[i],c=cur;d.t.splice(i,1);if(!d.t.length)d.f=false;S.save();ref();toast('Task deleted.','Undo',()=>{S.edit(c).t.splice(i,0,t);S.save();if(page==='today')ref()});return}
  if(x=q('[data-go]')){const n=+x.dataset.go;cur=n?Math.max(0,Math.min(364,cur+n)):Math.max(0,Math.min(364,S.today()));const y=scrollY;pageToday();scrollTo(0,y);return}
  if(q('[data-finish]'))return finish();
  if(q('[data-reopen]')){S.edit(cur).f=false;S.save();ref();return}
  if(x=q('[data-mon]')){mon=+x.dataset.mon;pageCal();$(`[data-mon="${mon}"]`).focus();return}
  if(x=q('[data-cat]')){const k=x.dataset.cat;flt.cat=flt.cat===k?'all':k;pageCol();$(`[data-cat="${k}"]`)?.focus({preventScroll:true});return}
  if(x=q('[data-show]')){flt.show=x.dataset.show;pageCol();$(`[data-show="${flt.show}"]`).focus({preventScroll:true});return}
  if(x=q('[data-lay]')){layer.k=x.dataset.lay;layer.sel=null;pageMap();$(`[data-lay="${layer.k}"]`).focus({preventScroll:true});return}
  if(x=q('[data-pin]')){const c=S.byId[x.dataset.pin];if(c.cat===layer.k){layer.sel=c.id;side();if(innerWidth<1080)$('#side').scrollIntoView({block:'nearest',behavior:'smooth'})}return}
  if(x=q('[data-how]')){how=x.dataset.how;$$('[data-how]').forEach(b=>b.setAttribute('aria-pressed',b===x));$('#ans').textContent=HOWDAY[how][1];$('#howbird').innerHTML=eagle(HOWMOOD[how]);hop($('#howbird'));if(how==='great')play('good-day');return}
  if(x=q('[data-zoom]')){const c=S.byId[x.dataset.zoom],n=+x.dataset.n||0;gallery(c).then(G=>zoomOpen(G,Math.min(n,G.length-1)));return}
  if(x=q('[data-zoomsrc]')){const d=x.dataset;zoomOpen([{src:d.zoomsrc,cap:d.cap,cut:!!d.cut}]);return}
  if(x=q('[data-gal]')){const n=+x.dataset.gal;showGal(S.byId[gshow.id],n).then(()=>$(`[data-gal="${n}"]`)?.focus());return}
  if(x=q('[data-bird]')){lineNo++;$('#say').textContent=LINES[((cur*7+3)+lineNo*5)%LINES.length];hop(x);return}
  if(x=q('[data-ans]')){answer(+x.dataset.ans);return}
  if(x=q('[data-pday]')){pd=+x.dataset.pday;psay='';still(pagePriv,`[data-pday="${pd}"]`);if($('.ask').getBoundingClientRect().top<0)$('.ask').scrollIntoView({block:'center'});return}
  if(x=q('[data-pmon]')){pmon=+x.dataset.pmon;still(pagePriv,`[data-pmon="${pmon}"]`);return}
  if(q('[data-print]'))return print();if(q('[data-csv]'))return csv();
  if(x=q('[data-skip]')){S.skip(+x.dataset.skip);cur=S.today();boot();return}
  if(q('[data-startp]')){if(dlg.open)dlg.close();S.setPractice(true);cur=S.today();boot();if(page!=='private')go('today');toast('This is a practice year. Your real year is untouched.');return}
  if(q('[data-endp]')){if(dlg.open)dlg.close();S.endPractice();cur=clampToday();boot();toast('Back in your real year.');return}
  if(q('[data-export]'))return exportAll();
  if(q('[data-wipe]')){if(confirm(S.practice?'Delete the practice year?':S.acct?'Delete all lists, notes and cards in your account, on every device? This cannot be undone.':'Delete all lists, notes and cards on this device? This cannot be undone.')){S.wipe();dlg.close();cur=clampToday();boot();toast('Deleted. The year is blank again.')}return}
  if(x=q('[data-unpick]')){S.photo.set(x.dataset.unpick,null).then(()=>{delete urls[x.dataset.unpick];cardDlg(x.dataset.unpick)});return}
  if(x=q('[data-acct]')){if(x.dataset.acct!=='in'){e.preventDefault();acctDo(x.dataset.acct)}return}
  if(x=q('[data-guest]')){dlg.close();if(x.dataset.guest==='add')Cloud.adopt().then(()=>{forgetPics();toast('Added to your account.')});else S.declined();return}
  if(q('#account')||q('[data-account]'))return account();
  if(q('#credits'))return credits();if(q('#settings'))return settings();if(q('#music'))return music(!tune);
  if((x=q('#area'))&&!q('.blk')&&!noClick){const y=e.clientY-x.getBoundingClientRect().top,s=Math.max(0,Math.min(1380,Math.floor(y/PX/30)*30)),t={id:S.uid(),x:'New block',s,e:s+60,c:'work',d:false};S.edit(cur).t.push(t);S.save();ref();const i=$(`li[data-id="${t.id}"] .title`);i.focus({preventScroll:innerWidth>1080});i.select();return}
  if((x=q('.blk'))&&!noClick){const i=$(`li[data-id="${x.dataset.blk}"] .title`);i?.focus()}
});
const scrollPlan=()=>{const e=$('.planner');if(e)scrollTo({top:e.offsetTop-70,behavior:'smooth'})};
view.addEventListener('submit',e=>{if(e.target.id!=='add')return;e.preventDefault();const f=e.target,x=f.x.value.trim();if(!x){f.x.focus();return}let s=readT(f,'s'),en=readT(f,'e');if(s==null&&en!=null)s=Math.max(0,en-60);if(s!=null&&(en==null||en<=s)){if(en!=null)toast('The end was not after the start, so the block is one hour long.');en=Math.min(1440,s+60);if(s===1440)s=1380}
  const k=f.c.value,d=S.edit(cur);const redo=d.f;d.t.push({id:S.uid(),x,s,e:en,c:k,d:false});if(redo&&cur===S.today())d.f=false;S.save();ref();f.reset();f.c.value=k;if(en!=null&&en<1440){$('[data-t=sh]',f).value=p2(en/60|0);$('[data-t=sm]',f).value=p2(en%60)}f.x.focus()});
view.addEventListener('change',e=>{const li=e.target.closest('li[data-id]');if(li){const t=S.edit(cur).t.find(x=>x.id===li.dataset.id);if(!t)return;
    if(e.target.matches('.title'))t.x=e.target.value.trim()||t.x;else if(e.target.matches('[data-kind]'))t.c=e.target.value;
    else if(e.target.dataset.t){const w=e.target.dataset.t[0];let s=readT(li,'s'),en=readT(li,'e');if(s==null){t.s=t.e=null}else{if(en==null||en<=s){const L=t.s!=null&&t.e>t.s?t.e-t.s:60;if(w==='e'&&en!=null){s=Math.max(0,en-L)}else en=Math.min(1440,s+L);if(en<=s)s=Math.max(0,en-5)}t.s=s;t.e=en}}
    S.save();const a=e.target.dataset.t,id=li.dataset.id;setTimeout(()=>{const f=document.activeElement,k=f?.dataset?.t,fid=f?.closest?.('li[data-id]')?.dataset.id;ref();if(k&&fid)$(`li[data-id="${fid}"] [data-t=${k}]`)?.focus()},0);return}
});
document.addEventListener('submit',e=>{if(e.target.id==='acct-form'){e.preventDefault();acctDo('in')}});
view.addEventListener('focusin',e=>{if(e.target.dataset.t)e.target.select()});
view.addEventListener('input',e=>{const el=e.target;if(el.dataset.t){el.value=el.value.replace(/\D/g,'').slice(0,2);if(el.value.length===2){const a=$$('[data-t]',el.closest('.when,.meta'));const n=a[a.indexOf(el)+1];if(n&&el.dataset.t[1]==='h')n.focus()}return}
  if(el.id==='j'){S.edit(cur).j=el.value;clearTimeout(jt);jt=setTimeout(S.save,300)}if(el.id==='q'){flt.q=el.value;shelf()}});let jt;
document.addEventListener('change',e=>{const el=e.target,s=S.S.set;if(el.dataset.pick)pick(el.dataset.pick,el.files[0]);else if(el.id==='s-sound'){s.sound=el.checked;S.save()}else if(el.id==='s-vol'){s.vol=+el.value;S.save();if(tune)tune.volume=s.vol*.7;play('check')}else if(el.id==='s-tune'){s.tune=el.value;S.save();music(true)}else if(el.id==='s-start'&&el.value){const i=S.idx(el.value);if(i>=0&&i<365){S.S.start=i;S.save();boot();toast('Your first day is '+long(i)+'.')}}else if(el.id==='s-import'&&el.files[0])importAll(el.files[0])});
document.addEventListener('keydown',e=>{const a=document.activeElement;
  if((e.key==='Enter'||e.key===' ')&&a?.matches?.('[data-pin]')){e.preventDefault();a.dispatchEvent(new MouseEvent('click',{bubbles:true}));return}
  if(a?.matches?.('.title')&&e.key==='Enter'){a.blur();return}
  if(a?.matches?.('.blk')&&['ArrowUp','ArrowDown','Enter'].includes(e.key)){e.preventDefault();const t=S.day(cur).t.find(x=>x.id===a.dataset.blk);if(e.key==='Enter'){$(`li[data-id="${t.id}"] .title`).focus();return}const q=e.key==='ArrowUp'?-5:5,en=t.e>t.s?t.e:t.s+30;if(e.shiftKey){t.e=Math.max(t.s+5,Math.min(1440,en+q))}else if(t.s+q>=0&&en+q<=1440){t.s+=q;t.e=en+q}S.save();list();timeline();$(`[data-blk="${t.id}"]`).focus();return}
  if(a?.matches?.('.flag .day')&&/^Arrow/.test(e.key)){e.preventDefault();const L=$$('.flag .day'),i=+a.dataset.day,n=L[i+(e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:e.key==='ArrowDown'?(i<147?21:36):(i<147?-21:-36))];n?.focus()}});
view.addEventListener('pointerover',e=>{const d=e.target.closest('.flag .day'),f=$('#flag');if(!f)return;let t=$('.flag-tip');if(!d){t?.remove();return}t??=f.appendChild(Object.assign(document.createElement('div'),{className:'flag-tip'}));const i=+d.dataset.day;t.textContent=short(i)+(S.counts(i)?`, ${Math.round(S.pct(i))}% done`:'');t.style.left=Math.max(60,Math.min(f.offsetWidth-60,d.offsetLeft+d.offsetWidth/2))+'px';t.style.top=d.offsetTop+d.parentElement.offsetTop*0+'px'});

/* ---------- routes ---------- */
let page='';const PAGES={today:pageToday,calendar:pageCal,collection:pageCol,map:pageMap,progress:pageProg,'keep-going':pageKeep,private:pagePriv};
const clampToday=()=>Math.max(0,Math.min(364,S.today()));
const go=p=>{if(location.hash==='#'+p)route();else location.hash=p};
function route(top=true){const [p,sub]=(location.hash.slice(1)||'today').split('/');page=PAGES[p]?p:'today';if(p==='collection'&&sub&&CATS[sub])flt.cat=sub;if(page==='calendar'&&top)mon=monthOf(cur);tip.hide();PAGES[page]();$$('.tabs a').forEach(a=>a.getAttribute('href')==='#'+page?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));document.title=(page==='today'?'':$(`.tabs [href="#${page}"]`).textContent+' - ')+'The Magic of America';const a=$('.tabs [aria-current]'),n=$('.tabs');n.scrollLeft=a.offsetLeft-n.offsetLeft-60;if(top)scrollTo(0,0)}
addEventListener('moa-mode',()=>{pd=pmon=null;psay=''});
function boot(){chrome();route(false)}
addEventListener('hashchange',()=>{if(dlg.open)dlg.close();route()});
addEventListener('moa-nosave',()=>toast('This browser is not saving data. Private windows often refuse. Save a backup before you close.'));
/* a new day: refresh when the date changes, and tell the user what yesterday was worth */
let seen=S.today();setInterval(()=>{const t=S.today();if(t!==seen){const was=seen;seen=t;if(cur===was)cur=clampToday();boot()}else if(page==='today'){const n=$('.nowline');if(n)n.style.top=nowMin()*PX+'px'}},30000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&S.today()!==seen){seen=S.today();cur=clampToday();boot();morning()}});
/* With an account, wait for what the other devices did yesterday before saying how the day went */
function morning(late){if(S.practice)return;if(S.acct&&!late){const go=()=>{clearTimeout(t);removeEventListener('moa-cloud',w);if(!dlg.open)morning(true)},w=()=>{if(!['loading','syncing'].includes(Cloud.state))go()},t=setTimeout(go,8000);addEventListener('moa-cloud',w);setTimeout(w,1500);return}const y=S.today()-1;if(y<0||y>364||!S.counts(y)||S.day(y).f||S.S.set.told===y||!S.day(y).t.length)return;S.S.set.told=y;S.save();const L=S.calc().log,l=L.find(x=>x.i===y);result(y,l,l.dg)}
$('#music').innerHTML=Art.note;$('#settings').innerHTML=Art.gear;
badge();cur=clampToday();chrome();route();morning();Cloud.boot();
})();
