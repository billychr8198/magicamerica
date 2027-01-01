/* The focus timers: Oranje Uurwerk, Precinct 60 and Texas Rodeo Rush. The user commits to one, and the others are
   locked until it is finished. Until the first full hour there is still a way back. They live on the
   same address, so their rounds can be read from this browser, and with an account they also arrive from other devices
   (js/sync.js). Every round becomes a block on the calendar. This file reads the rounds, keeps the small clock in the
   bar, and holds the timers themselves for the Timer tab. */
(function(){
const S=Store;
/* hours: how long the whole game is. id is also the collection in Firestore. mark: how the id of a round starts, so a round is changed in the right timer. */
const LIST=[
 {id:'uurwerk',hours:84,name:'Oranje Uurwerk',key:'oranje-uurwerk-v1',acct:'oranje-uurwerk-account',req:'oranje-uurwerk-request',page:'../Orange-Uurwerk/?embed=1#timer',link:'UurwerkLink',lock:'uurwerk-open',mark:'',pic:'assets/timers/uurwerk.webp',
  text:'Build the Netherlands. Every hour opens a card: provinces, inventions, legends and famous paintings.',won:'You finished every hour of Oranje Uurwerk.'},
 {id:'precinct60',hours:84,name:'Precinct 60',key:'precinct60-v4',acct:'precinct60-account',req:'precinct60-request',page:'../NYPD-Timer/?embed=1#duty',link:'Precinct60Link',lock:'precinct60-open',old:'precinct60.v3',mark:'p6_',pic:'assets/timers/precinct60.webp',
  text:'Light up New York. Every hour opens a true story from NYPD history and a window in the skyline.',won:'You lit all 84 windows in Precinct 60.'},
 {id:'rodeorush',hours:90,name:'Texas Rodeo Rush',key:'rodeo-rush-v1',acct:'rodeo-rush-account',req:'rodeo-rush-request',page:'../Rodeo-Rush/?embed=1#timer',link:'RodeoRushLink',lock:'rodeo-rush-open',mark:'rr_',pic:'assets/timers/rodeorush.webp',
  text:'Ride through Texas with Dilly the armadillo. Every hour opens a card: beautiful spots, governors, culture and sports.',won:'You won all 90 cards in Texas Rodeo Rush.'}];
const by=Object.fromEntries(LIST.map(t=>[t.id,t]));
const say=(k,d)=>window.dispatchEvent(new CustomEvent(k,{detail:d}));
const ls=k=>{try{return localStorage.getItem(k)}catch(e){return null}},json=k=>{try{return JSON.parse(ls(k))}catch(e){return null}};
/* Which copy of a timer belongs to the year that is open here? Never the one of another person's account. */
const slot=t=>{const a=json(t.acct);return!a?t.key:S.acct&&S.acct.uid===a.uid?t.key+'-u-'+a.uid:null};
const here=t=>{const k=slot(t);return k?json(k):null};
const away=t=>S.acct&&Cloud.timers?.[t.id]||null;
const gone=t=>t.running?Math.max(0,Date.now()-t.startedAt):0;
/* one timer as it is now: mode, running, left (ms) and what it is for. Null when nothing is going on. */
function look(T){const a=here(T),b=away(T),o=!a?.timer?b:!b?.timer?a:(b.timer.at||0)>(a.timer.at||0)?b:a,t=o?.timer;if(!t)return null;
  const el=(+t.elapsedBefore||0)+gone(t),left=t.durationMs-el;if(left<=0||(!t.running&&!(t.mode==='focus'&&el>0)))return null;
  const L=o.link||{},own=(o.tasks||[]).find(x=>x.id===o.activeTaskId&&!x.done);return{id:T.id,mode:t.mode,running:!!t.running,left,k:L.k||'',g:!!L.g,x:t.mode==='focus'?L.g?'General Focus':L.x||own?.title||'Focus':'Break'}}
const F=window.Focus={first:0,prizes:[],LIST,by,
 /* the timer that the user committed to, until it is finished */
 get chosen(){return S.committed()},
 /* still a way back: no full hour done since the choice */
 get free(){const c=F.chosen;return!c||F.hours(c)<=(S.own('timer').b||0)},
 choose(id){if(!by[id]||S.won(id)||S.practice||!F.free)return false;S.setOwn('timer',id,F.hours(id));F.show();return true},
 /* the clock in the bar: a running timer first, then the chosen one, then one that is paused */
 now(){if(S.practice)return null;const L=LIST.map(look).filter(Boolean);return L.find(n=>n.running&&n.id===F.chosen)||L.find(n=>n.running)||L.find(n=>n.id===F.chosen)||L[0]||null},
 look:id=>look(by[id]),
 /* how many hours of the game are done */
 hours(id){const a=here(by[id])?.progress,b=away(by[id])?.progress;return Math.min(by[id].hours,Math.max(Math.floor((+a?.focusMs||0)/36e5+1e-6),+a?.celebrated||0,+b?.celebrated||0,Math.floor((+json(by[id].old)?.totalMin||0)/60)))},
 /* change a round here and in its timer */
 set(id,patch){const p=S.setRound(id,patch);if(!p)return;const T=LIST.find(t=>t.mark&&id.startsWith(t.mark))||LIST[0],k=slot(T),o=k&&json(k);
  if(o?.log?.[id]){Object.assign(o.log[id],p);(o.out??={})[id]=1;try{localStorage.setItem(k,JSON.stringify(o))}catch(e){}}
  Cloud.round?.(T.id,id,p)},
 /* take a task to the timer. Without a choice yet, the task waits for it. */
 ask(t,day){const id=F.chosen;if(!id){F.wait=[t,day];return}F.wait=null;const T=by[id];try{localStorage.setItem(T.req,JSON.stringify({embed:1,k:t.id,kd:day,x:t.x,c:t.c,p:t.p||'',at:Date.now()}))}catch(e){}frame(id,w=>w[T.link].ask())},
 pause(id){frame(id,w=>w[by[id].link].pause())},resume(id){frame(id,w=>w[by[id].link].resume())},
 open(){const id=F.chosen;if(id)frame(id,()=>{});F.show()},
 show(){const id=F.chosen;LIST.forEach(T=>{if(T.fr)T.fr.hidden=T.id!==id})}};

/* A timer page is loaded once and then stays, so that a round keeps running while you use the other pages. */
function frame(id,fn){const T=by[id];if(T.fr?.ok)return fn(T.fr.contentWindow);(T.todo??=[]).push(fn);if(T.fr)return;
  const fr=T.fr=document.createElement('iframe');fr.title=T.name+' focus timer';fr.allow='autoplay; fullscreen';fr.src=T.page;fr.className='uurwerk';fr.hidden=T.id!==F.chosen;document.querySelector('#clockwork').append(fr);
  fr.addEventListener('load',()=>{let n=0;const go=()=>{const w=fr.contentWindow;if(w[T.link]?.ready){fr.ok=true;T.todo.splice(0).forEach(f=>f(w))}else if(n++<80)setTimeout(go,100);else T.todo=[]};go()})}
/* A round is running, but no window with its timer is open: open it out of sight, so that the round ends on time and the bell rings. */
let looked=0;
async function keep(){if(S.practice||Date.now()-looked<4000)return;const L=LIST.filter(T=>!T.fr&&here(T)?.timer?.running);if(!L.length)return;looked=Date.now();
  let held=[];if(navigator.locks?.query){try{held=(await navigator.locks.query()).held.map(l=>l.name)}catch(e){}}L.forEach(T=>{if(!held.includes(T.lock))frame(T.id,()=>{})})}

/* Bring finished rounds to the calendar */
function take(quiet){if(S.practice)return;for(const T of LIST){const o=here(T);if(o?.log){const L=S.focusIn(Object.values(o.log));if(L.length){if(quiet)F.first+=L.length;else say('moa-rounds',L)}}gift(T.id,o?.progress?.doneAt)}}
function gift(id,at){if(at&&S.reward(id,+at)){F.prizes.push(id);say('moa-reward')}}
take(true);
addEventListener('storage',e=>{if(e.key&&LIST.some(T=>e.key===T.acct||e.key===slot(T))){take();say('moa-clock')}});
addEventListener('moa-timers',()=>{LIST.forEach(T=>gift(T.id,away(T)?.progress?.doneAt));say('moa-clock')});
['moa-account','moa-mode'].forEach(k=>addEventListener(k,()=>{take();F.show();say('moa-clock')}));
document.addEventListener('visibilitychange',()=>{if(!document.hidden)take()});
setInterval(()=>{say('moa-clock');keep()},1000);setTimeout(keep,600);
})();
