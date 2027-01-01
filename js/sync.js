/* Accounts and syncing with Firebase. The site works without it; nothing loads from Firebase until someone signs in. */
(function(){
const cfg=window.FIREBASE_CONFIG||(typeof firebaseConfig!=='undefined'?firebaseConfig:{}),ready=!!(cfg.apiKey&&cfg.projectId&&cfg.appId),S=Store,base=document.currentScript.src;
const say=(k,d)=>window.dispatchEvent(new CustomEvent(k,{detail:d}));
const wait=ms=>new Promise(r=>setTimeout(r,ms));
let F=null,auth=null,fs=null,user=null,stops=[],timer=0,busy=false,again=false,leaving=false;
const C=window.Cloud={ready,broken:!window.FIREBASE_CONFIG&&typeof firebaseConfig==='undefined',state:S.acct?'loading':'out',err:'',at:0,timers:{},get user(){return user||S.acct}};
const set=(state,err='')=>{if(C.state===state&&C.err===err)return;C.state=state;C.err=err;say('moa-cloud')};

/* Plain words for what went wrong. Most first-day problems are a switch in the Firebase console. */
const HELP={
 'auth/operation-not-allowed':'This way of signing in is not switched on. In the Firebase console open Authentication, then Sign-in method, and turn it on.',
 'auth/configuration-not-found':'Authentication is not set up yet. In the Firebase console open Authentication and press Get started.',
 'auth/unauthorized-domain':`Firebase does not know this address yet. In the console open Authentication, Settings, Authorized domains, and add ${location.hostname}`,
 'auth/invalid-api-key':'The apiKey in js/firebase-config.js is not right. Copy the values from the Firebase console again.',
 'auth/api-key-not-valid.-please-pass-a-valid-api-key.':'The apiKey in js/firebase-config.js is not right. Copy the values from the Firebase console again.',
 'auth/invalid-credential':'The email or the password is not right.','auth/wrong-password':'The email or the password is not right.','auth/user-not-found':'The email or the password is not right.',
 'auth/invalid-email':'That is not a complete email address.','auth/missing-email':'Write your email address first.','auth/missing-password':'Write a password.',
 'auth/email-already-in-use':'That email already has an account. Sign in the way you did the first time.',
 'auth/weak-password':'Use at least six characters for the password.','auth/password-does-not-meet-requirements':'That password is too simple for the rules of this Firebase project.',
 'auth/account-exists-with-different-credential':'That email already has an account. Sign in the way you did the first time.',
 'auth/popup-blocked':'The browser blocked the Google window. Allow pop-ups for this site, or use email and password.',
 'auth/too-many-requests':'Too many tries. Wait a few minutes and try again.','auth/user-disabled':'This account has been switched off.',
 'auth/network-request-failed':'There is no connection to Firebase. Check the internet and try again.',
 'permission-denied':'Firestore refused the request. In the console open Firestore Database, then Rules, paste the text of firestore.rules and press Publish.',
 'not-found':'There is no Firestore database yet. In the console open Firestore Database and press Create database.',
 'resource-exhausted':'The free daily limit of Firebase is used up. Your changes are safe on this device and go out tomorrow.'};
const code=e=>String(e?.code||'').replace(/^firestore\//,'');
const text=e=>HELP[code(e)]||(/api-key/.test(code(e))?HELP['auth/invalid-api-key']:`Something went wrong (${code(e)||e?.message||'unknown'}).`);
C.text=text;

async function sdk(){if(F)return F;if(!ready)throw{code:'auth/invalid-api-key'};const m=await import(new URL('firebase-sdk.js',base).href).catch(()=>{throw{code:'auth/network-request-failed'}});if(F)return F;
  const app=m.initializeApp(cfg,'magic-of-america');auth=m.getAuth(app);fs=m.getFirestore(app);auth.useDeviceLanguage();
  F=m;m.onAuthStateChanged(auth,changed);await auth.authStateReady();return F}
/* the focus timers: their collection, and where the time of the last round that was read is kept */
const TIMERS={uurwerk:'lastU',precinct60:'lastN',rodeorush:'lastR'},ur=t=>F.doc(fs,t,user.uid),ulog=t=>F.collection(ur(t),'log');
const root=()=>F.doc(fs,'magicOfAmerica',user.uid),days=()=>F.collection(root(),'days'),pics=()=>F.collection(root(),'pictures');

async function changed(u){if(leaving)return;user=u;if(!u){stop();if(S.acct)set('expired');else set('out');return}
  const fresh=S.acct?.uid!==u.uid;if(fresh){if(S.practice)S.endPractice();S.open({uid:u.uid,email:u.email||u.displayName||'your account'});say('moa-account')}start()}

/* Listen for changes. Only what is newer than the last visit is read, which keeps the free quota low. */
function start(){stop();if(!user)return;if(S.practice){set('paused');return}set('syncing');const uid=user.uid,mine=()=>S.acct?.uid===uid&&user?.uid===uid&&!S.practice;
  const since=v=>F.Timestamp.fromMillis(Math.max(0,v-12e4)),fail=e=>{stop();set('error',text(e));clearTimeout(timer)};let need=3,had=S.used(S.S)>0;
  const first=()=>{if(--need)return;C.at=Date.now();greet(had);push()};
  const once=(f,k)=>{let done=false;return s=>{if(!mine())return;f(s);if(!done&&!s.metadata.fromCache){done=true;first()}}};
  const live={includeMetadataChanges:true};
  stops=[F.onSnapshot(root(),live,once(s=>{if(s.exists()){had=true;S.absorb({},S.clean(s.data()),'cloud')}}),fail),
   F.onSnapshot(F.query(days(),F.where('t0','>',since(S.S.last))),live,once(s=>{const o={};let l=S.S.last;s.docChanges().forEach(c=>{if(c.type==='removed'||c.doc.metadata.hasPendingWrites)return;const d=c.doc.data();o[c.doc.id]=d;l=Math.max(l,d.t0?.toMillis?.()||0)});if(Object.keys(o).length){had=true;S.absorb(S.clean({days:o}).days,null,'cloud');S.S.last=l;S.persist()}}),fail),
   F.onSnapshot(F.query(pics(),F.where('t0','>',since(S.S.lastP))),live,once(async s=>{let l=S.S.lastP;for(const c of s.docChanges()){if(c.type==='removed'||c.doc.metadata.hasPendingWrites)continue;const d=c.doc.data(),id=c.doc.id;l=Math.max(l,d.t0?.toMillis?.()||0);if(!S.byId[id]||(d.b&&!/^data:image\/(jpeg|png|webp);base64,/.test(d.b)))continue;const blob=d.b?await(await fetch(d.b)).blob():null;if(!mine())return;if(await S.photo.fromCloud(id,blob,+d.m||0))say('moa-picture',id)}if(mine()&&l>S.S.lastP){S.S.lastP=l;S.persist()}}),fail)];
  /* The focus timers of the same account. When their rules are not published yet, this part stays silent and the rest works. */
  const no=()=>{};
  uu=Object.entries(TIMERS).flatMap(([t,mark])=>[F.onSnapshot(ur(t),s=>{if(!mine())return;C.timers[t]=s.exists()?s.data():null;say('moa-timers')},no),
   F.onSnapshot(F.query(ulog(t),F.where('t0','>',since(S.S[mark]))),s=>{if(!mine())return;const L=[];let l=S.S[mark];s.docChanges().forEach(c=>{if(c.type==='removed'||c.doc.metadata.hasPendingWrites)return;const d=c.doc.data();L.push({...d,id:c.doc.id});l=Math.max(l,d.t0?.toMillis?.()||0)});if(!L.length)return;const n=S.focusIn(L);if(l>S.S[mark]){S.S[mark]=l;S.persist()}if(n.length)say('moa-rounds',n)},no)])}
let uu=[];
/* A round was changed here: change it in the timer as well */
C.round=(t,id,p)=>{if(!user||!uu.length)return;F.runTransaction(fs,async tx=>{const r=F.doc(ulog(t),id),d=await tx.get(r);if(d.exists()&&(+d.data().u||0)<p.u)tx.set(r,{...d.data(),...p,t0:F.serverTimestamp()})}).catch(()=>{})};
const stop=()=>{stops.forEach(f=>f());stops=[];uu.forEach(f=>f());uu=[];C.timers={};clearTimeout(timer)};

/* The first time an account opens on a device that already has lists */
function greet(had){const g=S.guest(),n=S.used(g);if(S.acct.apart)return;if(!n){if(g.cats.length||g.subs.length||g.rem.length)S.adopt().then(()=>say('moa-remote'));return}if(!had)S.adopt().then(()=>say('moa-remote'));else say('moa-guest',n)}
C.adopt=()=>S.adopt().then(()=>say('moa-remote'));

const left=()=>{const o=S.S.out;return Object.keys(o.days).length+Object.keys(o.pics).length+(o.head?1:0)};
C.left=()=>S.practice?0:left();
const later=(ms=700)=>{clearTimeout(timer);timer=setTimeout(push,ms)};
const b64=b=>new Promise(r=>{const f=new FileReader;f.onload=()=>r(f.result);f.readAsDataURL(b)});
/* Send changes. Each one is merged with the version in the account inside a transaction, so nothing is lost when two devices write together. */
async function push(){if(!user||S.practice||!stops.length)return;if(!left()){set('synced');return}if(busy){again=true;return}
  if(!navigator.onLine){set('offline');return}busy=true;set('syncing');const uid=user.uid,ours=()=>S.acct?.uid===uid&&!S.practice;
  try{while(ours()&&(S.S.out.head||Object.keys(S.S.out.days).length)){const keys=Object.keys(S.S.out.days).slice(0,40);
      const res=await F.runTransaction(fs,async tx=>{const hs=await tx.get(root()),ds=await Promise.all(keys.map(k=>tx.get(F.doc(days(),k))));
        const h0=hs.exists()?S.head(S.clean(hs.data())):null,h=S.mergeHead(h0||{},S.head(S.S)),out={};
        if(!h0||JSON.stringify(h)!==JSON.stringify(h0))tx.set(root(),{...h,t0:F.serverTimestamp()});
        ds.forEach((d,i)=>{const k=keys[i],c=d.exists()?S.clean({days:{[k]:d.data()}}).days[k]:null,m=S.mergeDay(c,S.S.days[k],h.w),bare=S.str(m)===S.str(null);out[k]=m;
          if(bare){if(d.exists())tx.delete(d.ref)}else if(!c||S.str(c)!==S.str(m))tx.set(d.ref,{...m,t0:F.serverTimestamp()})});return{h,out}});
      if(!ours())break;S.absorb(res.out,res.h,'cloud')}
    for(const id of ours()?Object.keys(S.S.out.pics):[]){const m=S.S.pics[id]||1,b=await S.photo.get(id),d=b?await b64(b):null;await F.runTransaction(fs,async tx=>{const r=F.doc(pics(),id),c=await tx.get(r);if(!c.exists()||(+c.data().m||0)<m)tx.set(r,{b:d,m,t0:F.serverTimestamp()})});if(ours()&&S.S.pics[id]===m){delete S.S.out.pics[id];S.persist()}}
    C.at=Date.now();set(left()?'syncing':'synced');say('moa-cloud')}
  catch(e){const k=code(e);if(['unavailable','deadline-exceeded','aborted','cancelled','internal','unknown'].includes(k)||!navigator.onLine){set('offline');timer=setTimeout(push,20000)}else{set('error',text(e));if(k==='resource-exhausted')timer=setTimeout(push,36e5)}}
  finally{busy=false;if(again){again=false;later(200)}}}
C.push=async()=>{if(!user||!stops.length){await sdk();if(user)start()}else await push()};

/* Signing in and out */
C.google=async()=>{await sdk();const p=new F.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});await F.signInWithPopup(auth,p)};
C.signIn=async(e,p)=>{await sdk();await F.signInWithEmailAndPassword(auth,e,p)};
C.create=async(e,p)=>{await sdk();await F.createUserWithEmailAndPassword(auth,e,p)};
C.reset=async e=>{await sdk();if(!e)throw{code:'auth/missing-email'};await F.sendPasswordResetEmail(auth,e)};
C.signOut=async()=>{const uid=S.acct?.uid;if(S.practice)S.endPractice();S.save();if(left()&&user){later(0);for(let i=0;i<30&&left()&&C.state!=='error'&&C.state!=='offline';i++)await wait(200)}
  if(left()&&!confirm('Some changes on this device have not reached your account yet. If you sign out now, they are lost. Sign out anyway?'))return false;
  leaving=true;try{stop();await sdk().catch(()=>{});if(auth)await F.signOut(auth)}finally{leaving=false}user=null;S.open(null);await S.forget(uid);set('out');say('moa-account');return true};
C.password=()=>!!user?.providerData.some(p=>p.providerId==='password');
C.erase=async pw=>{const u=user;if(!u)throw{code:'auth/network-request-failed'};if(C.password())await F.reauthenticateWithCredential(u,F.EmailAuthProvider.credential(u.email,pw));else await F.reauthenticateWithPopup(u,new F.GoogleAuthProvider());
  stop();leaving=true;try{for(const t in TIMERS)try{const a=(await F.getDocs(ulog(t))).docs;for(let i=0;i<a.length;i+=200){const b=F.writeBatch(fs);a.slice(i,i+200).forEach(d=>b.delete(d.ref));await b.commit()}const b=F.writeBatch(fs);b.delete(ur(t));await b.commit()}catch(e){}
   for(const c of [days(),pics()]){const a=(await F.getDocs(c)).docs;for(let i=0;i<a.length;i+=200){const b=F.writeBatch(fs);a.slice(i,i+200).forEach(d=>b.delete(d.ref));await b.commit()}}const b=F.writeBatch(fs);b.delete(root());await b.commit();await F.deleteUser(u);user=null;S.open(null);await S.forget(u.uid);set('out');say('moa-account')}catch(e){leaving=false;start();throw e}finally{leaving=false}};

addEventListener('moa-save',()=>{if(user&&!S.practice){if(left()&&C.state==='synced')set('syncing');later()}});
addEventListener('moa-mode',()=>{if(!user)return;start()});
addEventListener('online',()=>{if(user)push();else if(!F)C.boot()});addEventListener('offline',()=>{if(user)set('offline')});
document.addEventListener('visibilitychange',()=>{if(!user)return;if(document.hidden){if(left())push()}else if(C.state==='offline')push()});
C.warm=()=>{sdk().catch(()=>{})};
/* The timers have the same account, so signing in there opens this site as well */
const SAME=['oranje-uurwerk-account','precinct60-account','rodeo-rush-account'],there=()=>{try{return SAME.some(k=>localStorage.getItem(k))}catch(e){return false}};
addEventListener('storage',e=>{if(SAME.includes(e.key)&&e.newValue&&!user)C.boot()});
C.boot=()=>{if(!S.acct&&!(ready&&there()))return;if(!ready){S.open(null);set('out');say('moa-account');return}sdk().catch(e=>set(navigator.onLine?'error':'offline',navigator.onLine?text(e):''))};
})();
