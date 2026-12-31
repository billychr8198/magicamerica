/* The Oranje Uurwerk focus timer. It lives on the same address, so its rounds can be read from this browser, and with
   an account they also arrive from other devices (js/sync.js). Every round becomes a block on the calendar.
   This file reads the rounds, keeps the small clock in the bar, and holds the timer itself for the Timer tab. */
(function(){
const S=Store,UK='oranje-uurwerk-v1',UA='oranje-uurwerk-account',ASK='oranje-uurwerk-request',PAGE='../Orange-Uurwerk/?embed=1#timer';
const say=(k,d)=>window.dispatchEvent(new CustomEvent(k,{detail:d}));
const ls=k=>{try{return localStorage.getItem(k)}catch(e){return null}},json=k=>{try{return JSON.parse(ls(k))}catch(e){return null}};
/* Which timer belongs to the year that is open here? Never the one of another person's account. */
const slot=()=>{const a=json(UA);return!a?UK:S.acct&&S.acct.uid===a.uid?UK+'-u-'+a.uid:null};
const here=()=>{const k=slot();return k?json(k):null};
const away=()=>S.acct&&Cloud.uurwerk||null;
const gone=t=>t.running?Math.max(0,Date.now()-t.startedAt):0;
const F=window.Focus={first:0,
 /* the timer as it is now: mode, running, left (ms) and what it is for. Null when nothing is going on. */
 now(){if(S.practice)return null;const a=here(),b=away(),o=!a?.timer?b:!b?.timer?a:(b.timer.at||0)>(a.timer.at||0)?b:a,t=o?.timer;if(!t)return null;
  const el=(+t.elapsedBefore||0)+gone(t),left=t.durationMs-el;if(left<=0||(!t.running&&!(t.mode==='focus'&&el>0)))return null;
  const L=o.link||{},own=(o.tasks||[]).find(x=>x.id===o.activeTaskId&&!x.done);return{mode:t.mode,running:!!t.running,left,k:L.k||'',g:!!L.g,x:t.mode==='focus'?L.g?'General Focus':L.x||own?.title||'Focus':'Break'}},
 /* change a round here and in the timer */
 set(id,patch){const p=S.setRound(id,patch);if(!p)return;const k=slot(),o=k&&json(k);
  if(o?.log?.[id]){Object.assign(o.log[id],p);(o.out??={})[id]=1;try{localStorage.setItem(k,JSON.stringify(o))}catch(e){}}
  Cloud.round?.(id,p)},
 /* take a task to the timer */
 ask(t,day){try{localStorage.setItem(ASK,JSON.stringify({embed:1,k:t.id,kd:day,x:t.x,c:t.c,p:t.p||'',at:Date.now()}))}catch(e){}frame(w=>w.UurwerkLink.ask())},
 pause(){frame(w=>w.UurwerkLink.pause())},resume(){frame(w=>w.UurwerkLink.resume())},open:()=>frame(()=>{})};

/* The timer page is loaded once and then stays, so that a round keeps running while you use the other pages. */
let fr=null,todo=[];
function frame(fn){if(fr?.ok)return fn(fr.contentWindow);todo.push(fn);if(fr)return;
  fr=document.createElement('iframe');fr.title='Oranje Uurwerk focus timer';fr.allow='autoplay; fullscreen';fr.src=PAGE;fr.className='uurwerk';document.querySelector('#clockwork').append(fr);
  fr.addEventListener('load',()=>{let n=0;const go=()=>{const w=fr.contentWindow;if(w.UurwerkLink?.ready){fr.ok=true;todo.splice(0).forEach(f=>f(w))}else if(n++<80)setTimeout(go,100);else todo=[]};go()})}
/* A round is running, but no window with the timer is open: open it out of sight, so that the round ends on time and the bell rings. */
let looked=0;
async function keep(){if(fr||S.practice||Date.now()-looked<4000)return;const t=here()?.timer;if(!t?.running)return;looked=Date.now();
  if(navigator.locks?.query){try{const q=await navigator.locks.query();if(q.held.some(l=>l.name==='uurwerk-open'))return}catch(e){}}frame(()=>{})}

/* Bring finished rounds to the calendar */
function take(quiet){if(S.practice)return;const o=here();if(o?.log){const L=S.focusIn(Object.values(o.log));if(L.length){if(quiet)F.first+=L.length;else say('moa-rounds',L)}}
  gift(o?.progress?.doneAt)}
function gift(at){if(at&&S.reward(+at)){F.prize=true;say('moa-reward')}}
take(true);
addEventListener('storage',e=>{if(e.key===UA||(e.key&&e.key===slot())){take();say('moa-clock')}});
addEventListener('moa-uurwerk',()=>{gift(away()?.progress?.doneAt);say('moa-clock')});
['moa-account','moa-mode'].forEach(k=>addEventListener(k,()=>{take();say('moa-clock')}));
document.addEventListener('visibilitychange',()=>{if(!document.hidden)take()});
setInterval(()=>{say('moa-clock');keep()},1000);setTimeout(keep,600);
})();
