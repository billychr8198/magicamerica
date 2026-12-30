/* The town in the Private tab: a map with four districts that fills up with buildings, and everything that moves on it.
   The map is seen from the corner. u runs down to the right and v runs up to the right, both counted in building lots,
   and at(u,v) turns them into a place on the picture assets/town/map.webp (3700 x 2290).
   All places inside a picture are given in parts of 1024, the size of the original pictures. */
(function(){
const BOX=[[10.0,19.3,90.0,80.8],[10.2,10.5,89.9,89.8],[21.0,9.9,79.2,90.1],[10.0,18.8,90.0,81.2],[10.1,13.9,90.0,86.1],[23.3,10.0,76.6,90.0],[11.1,10.0,88.8,90.0],[10.0,15.9,90.0,84.1],[9.9,17.4,90.0,82.6],[11.0,10.0,88.9,90.0],[12.9,10.0,87.2,90.1],[10.2,10.0,89.8,90.0],[10.2,10.0,89.8,90.0],[10.6,10.0,89.4,90.1],[9.9,11.0,90.1,89.0],[12.0,10.0,88.0,90.0],[10.0,12.1,90.0,87.9],[11.0,10.0,89.0,90.0],[19.7,9.9,80.3,90.0],[10.8,10.0,89.1,90.0],[10.0,14.8,90.1,85.2],[10.8,10.0,89.2,90.0],[10.0,11.0,90.0,89.0],[15.9,10.0,84.2,90.0],[16.0,10.0,84.1,90.0],[15.5,10.0,84.5,90.0],[10.0,24.3,90.0,75.7],[10.0,20.2,90.0,79.8],[11.0,10.0,89.0,90.1],[10.0,11.8,90.1,88.3],[10.0,10.2,90.0,89.7],[24.0,10.0,76.1,90.0],[11.7,10.0,88.3,90.1],[11.8,10.0,88.2,90.0],[10.0,22.6,90.0,77.4],[10.0,18.0,90.0,82.0],[10.0,16.2,90.0,83.7],[10.0,12.1,90.0,87.9],[20.2,9.9,79.8,90.0],[10.0,28.2,90.0,71.8],[11.4,10.0,88.6,90.1],[14.3,10.1,85.7,90.0],[10.0,10.7,90.0,89.3],[10.7,10.0,89.3,90.0],[10.0,16.4,90.0,83.6],[21.8,10.0,78.2,90.0],[17.1,10.0,82.8,90.0],[10.0,17.5,90.0,82.6],[10.0,10.9,90.0,89.1],[27.9,10.1,72.1,90.0],[16.9,10.1,83.1,90.0],[10.0,17.2,90.0,82.8]];
const A='assets/town/',W=3700,H=2290,nn=i=>String(i+1).padStart(2,'0'),pc=v=>v/10.24+'%';
const LU=135,LV=78,N=11.34,at=(u,v)=>[1850+(u+v-N)*LU,1227+(u-v)*LV],LOW=[1.12,2.12,3.74,4.74],HIGH=[6.6,7.6,9.22,10.22];
/* district, lot down to the right (0 to 3), lot up to the right (0 to 3), for every building in the order of town-cards.js */
/* the lot at the front of each block, with an odd first and an even second number, holds something low, so that it hides nothing */
const LOT='W10 W11 W31 W12 W03 W01 W02 W13 W20 W22 W23 W33 W21 S11 S20 S01 S02 S31 S22 S21 S10 S33 S23 S13 S00 S03 N30 N20 N31 N33 N21 N03 N22 N02 N12 N10 N13 N01 N23 E30 E20 E21 E01 E11 E33 E23 E02 E32 E03 E00 E13 E22'.split(' ');
const uv=l=>{const q=l[0];return[(q==='S'||q==='E'?HIGH:LOW)[+l[1]],(q==='N'||q==='E'?HIGH:LOW)[+l[2]]]};
const VIEW={W:[3,3.1],S:[8.4,3.1],N:[3,8.4],E:[8.4,8.4]},ORDER='WSNE';
const BIG={0:.92,2:.8,3:.95,5:.95,31:1,38:1.12,45:1.12,49:1.3,50:1.12,25:1.1,47:1.06,36:1.02,35:1.04};
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const place=i=>{const [u,v]=uv(LOT[i]),[x,y]=at(u,v),s=256*(BIG[i]||1),b=BOX[i],flat=b[3]-b[1]<68;return{x,y:y+(flat?60:52)*(BIG[i]||1),s,z:Math.round(y+10)}};
const SMOKE={1:[703,128],9:[654,108],13:[694,98],18:[652,106],51:[566,180],26:[300,300]};
/* trees: in the parks, and around the town */
const TREES=[['N00',0,0],['N00',-.3,.28],['N00',.3,-.3],['N00',.33,.3],['E31',.1,-.1],['E31',-.25,.25],['E31',.32,.3]].map(([l,a,b],i)=>{const [u,v]=uv(l),[x,y]=at(u+a,v+b);return[x,y,.23+(i%4)*.02]}).concat(
 [[430,900],[520,1010],[380,1480],[560,1560],[640,1650],[470,1640],[760,1790],[900,1850],[830,1950],[1040,1980],[1190,2060],[620,1900],[700,2070],[300,2060],[110,1900],[70,1560],[60,800],[150,560],[90,420],[330,430],[760,560],[860,480],[960,620],[1040,440],[1180,520],[1300,400],[1420,340],[1500,440],[700,760],[2240,390],[2360,470],[2480,380],[2620,560],[2740,460],[2860,640],[2960,540],[3080,760],[3180,640],[3260,900],[2560,1960],[2420,2060],[2700,1840],[2800,1900],[2960,1690],[2280,2110],[3080,1560]].map(([x,y],i)=>[x,y,.32+(i*7%5)*.03]).filter(([x,y])=>{/* keep the names on the ground free */const m=(x-1850)/LU+N,d=(y-70-1227)/LV,u=(m+d)/2,v=(m-d)/2;return!((u>-1.700&&u<.1&&v>-.6&&v<6.2)||(v>11.2&&v<13.4&&u>-.6&&u<6.300)||(u>11.2&&u<13.4&&v>4.4&&v<12)||(v>-1.900&&v<.1&&u>5&&u<12.2))}));
const ICON={spark:'<path fill="#FFC23C" d="M10 0l2.200 7.800L20 10l-7.800 2.200L10 20l-2.200-7.800L0 10l7.800-2.200z"/>',star:'<path fill="#F4B831" stroke="#9A6A12" stroke-width="1" d="M10 1l2.700 5.900 6.300.7-4.700 4.300 1.300 6.300L10 15l-5.600 3.200 1.300-6.300L1 7.600l6.300-.7z"/>',heart:'<path fill="#D5284A" d="M10 18S1.500 12.500 1.500 6.800A4.400 4.400 0 0 1 10 5a4.400 4.400 0 0 1 8.500 1.800C18.500 12.500 10 18 10 18z"/>',
 note:'<path fill="#0A3161" d="M7 2l10-2v13.500a3 2.500 0 1 1-2-2.300V4.500L9 5.700v10a3 2.500 0 1 1-2-2.300z"/>',drop:'<path fill="#3E8FD0" stroke="#fff" stroke-width=".8" d="M10 1s6.500 7.200 6.500 11.700a6.500 6.500 0 0 1-13 0C3.500 8.200 10 1 10 1z"/>',coin:'<circle cx="10" cy="10" r="8.500" fill="#F0B02C" stroke="#9A6A12" stroke-width="1.500"/><circle cx="10" cy="10" r="5" fill="none" stroke="#FFE08A" stroke-width="1.500"/>',
 letter:'<path fill="#FFF8E8" stroke="#8A6A42" stroke-width="1.200" d="M1 4h18v13H1z"/><path fill="none" stroke="#8A6A42" stroke-width="1.200" d="M1 4l9 7 9-7"/>',book:'<path fill="#B31942" d="M1 3c4-1 7 0 9 2 2-2 5-3 9-2v13c-4-1-7 0-9 2-2-2-5-3-9-2z"/><path fill="none" stroke="#FFF8E8" d="M10 5v13M3 6c2-.4 4 0 5.500 1M17 6c-2-.4-4 0-5.500 1"/>',
 flower:'<g fill="#E86A8A"><circle cx="10" cy="4.500" r="3.800"/><circle cx="15.500" cy="8.500" r="3.800"/><circle cx="13.400" cy="15" r="3.800"/><circle cx="6.600" cy="15" r="3.800"/><circle cx="4.500" cy="8.500" r="3.800"/></g><circle cx="10" cy="10" r="3.400" fill="#F4B831"/>',leaf:'<path fill="#5E8C3A" d="M2 18C1 7 8 1 19 1c0 11-6 18-15 15z"/><path stroke="#D6E6A8" stroke-width="1.200" fill="none" d="M3 17L14 6"/>',
 straw:'<path stroke="#E0A838" stroke-width="2" stroke-linecap="round" fill="none" d="M3 16L17 4M4 6l12 9M10 1v18"/>',feather:'<path fill="#FFFDF5" stroke="#B9A88A" d="M3 18C3 8 8 2 18 1c0 9-6 14-13 14z"/>',ball:'<circle cx="10" cy="10" r="8.500" fill="#FFFDF5" stroke="#C9BBA0"/><path fill="none" stroke="#C22B45" stroke-width="1.300" d="M5 3.500c3 4 3 9 0 13M15 3.500c-3 4-3 9 0 13"/>',
 pin:'<path fill="#FFFDF5" stroke="#B9A88A" d="M8 1h4c1 2 0 4 0 5 0 2 3 5 2 9l-1 4H7l-1-4c-1-4 2-7 2-9 0-1-1-3 0-5z"/><path stroke="#C22B45" stroke-width="1.500" d="M8 6h4"/>',moon:'<path fill="#F7E3A0" d="M14 1a9 9 0 1 0 5 13A8 8 0 0 1 14 1z"/>',cloud:'<path fill="#fff" d="M5 16a4 4 0 0 1 0-8 5.500 5.500 0 0 1 10-1 4.500 4.500 0 0 1 0 9z"/>',smoke:'<circle cx="10" cy="10" r="8" fill="#F4EFE6" opacity=".85"/>'};
const CLOUD='<svg viewBox="0 0 200 80" aria-hidden="true"><path fill="#fff" d="M30 72c-34 0-36-34-6-38C26 8 66-2 84 20c18-20 58-12 58 16 40-8 60 34 22 36z"/><path fill="#DCE7F2" d="M30 72c-22 0-30-14-24-26 12 16 60 20 96 12 32-8 60-6 78 4-2 6-8 10-16 10z"/></svg>';
const BIRD='<svg viewBox="0 0 40 16" aria-hidden="true"><path fill="none" stroke="#33455F" stroke-width="3" stroke-linecap="round" d="M2 4q9-4 18 8 9-12 18-8"/></svg>';
/* scaffolding with a hammer that swings, drawn over the house that is going up */
const wood=(x,y,w,h,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#CD8F48" stroke="#7A4A1E" stroke-width="5" ${r?`transform="rotate(${r} ${x+w/2} ${y+h/2})"`:''}/>`;
const FOOT=`<svg class="tw-foot" viewBox="0 0 1024 1024" aria-hidden="true"><path d="M110 800Q120 690 330 690h380q200 6 206 104 0 90-190 116H330Q120 900 110 800z" fill="#4C6A34" stroke="#36502A" stroke-width="8"/><path d="M230 770l190-62 380 40-160 104z" fill="#B9AEA0" stroke="#7B7166" stroke-width="7"/><path d="M230 770l410 82v26L230 796z" fill="#94897C" stroke="#7B7166" stroke-width="7"/><path d="M640 852l160-104v26L640 878z" fill="#82786C" stroke="#7B7166" stroke-width="7"/><path d="M330 774l110-38 240 26-90 58z" fill="#8A6A48"/></svg>`;
const scaff=top=>`<svg class="scaff" viewBox="0 0 1024 1024" aria-hidden="true">${wood(150,top-70,24,905-top)}${wood(842,top-70,24,865-top)}${wood(120,top+18,786,26)}${top<560?wood(150,Math.min(700,top+250),720,18,-14):''}<g class="crane"><path d="M300 ${top-150}v168" stroke="#7A4A1E" stroke-width="16"/><path d="M286 ${top-146}h210" stroke="#CD8F48" stroke-width="16"/><g class="rope"><path d="M480 ${top-146}v72" stroke="#5B4630" stroke-width="6"/><path d="M448 ${top-74}h64l-9 56h-46z" fill="#3D6799" stroke="#1F3A5E" stroke-width="6"/></g></g><g class="hammer" style="transform-origin:760px ${top+4}px"><path d="M676 ${top-62}L760 ${top+4}" stroke="#A86A30" stroke-width="16" stroke-linecap="round"/><rect x="640" y="${top-98}" width="62" height="36" rx="7" transform="rotate(-50 672 ${top-78})" fill="#5E646E" stroke="#33383F" stroke-width="5"/></g></svg>`;

let el,api,st={n:0},raf=0,seen=false,tour=0,wheels=[],flags=[],clocks=[],bits=[],lastBit=0,mode='auto',hover=null;
const q=x=>el.querySelector(x),img=(n,c='',x='')=>`<img class="${c}" src="${A+n}.webp" alt="" draggable="false" ${x}>`;
const night=()=>{if(mode!=='auto')return mode==='night';const h=new Date().getHours();return h<6||h>=18};
function inside(i){const n=nn(i);let b='';
  if(i===5)b=img('p06-base','tw-base')+`<span class="sp spin">${img('p06-wheel','tw-base')}</span>`+img('p06-hub','tw-base');
  else if(i===38)b='<span class="ferris"></span>';
  else if(i===50)b=img('p51-base','tw-base')+`<span class="sp rocket">${img('p51-rocket','tw-base')}<i class="flame"></i></span>`;
  else if(i===19)b=img('p20-base','tw-base')+`<span class="sp tw-top">${img('p20-top','tw-base')}</span>`;
  else b=img('b'+n,'tw-base');
  if(![0,2,3,5,8,31,34,35,38,39,44].includes(i))b+=img('l'+n,'lamp','loading="lazy"');
  if(i===24)b+=`<span class="bell" style="left:${pc(424)};top:${pc(204)};width:${pc(76)}">${img('p25-bell','tw-base')}</span><i class="siren" style="left:${pc(404)};top:${pc(555)}"></i>`;
  if(i===0)b+=`<i class="fire" style="left:${pc(630)};top:${pc(720)}"></i>`;if(i===9)b+=`<i class="fire" style="left:${pc(545)};top:${pc(640)}"></i>`;
  if(i===25)b+=`<canvas class="cloth" data-src="p26-flag" style="left:${pc(238)};top:${pc(284)};width:${pc(138)};height:${pc(130)}"></canvas>`+clock(455,386);
  if(i===12)b+=clock(469,349);
  if(i===36)b+='<span class="screen"><i></i></span>';
  if(i===45)b+='<i class="beam"></i>';
  if(i===33)b+=`<i class="wave" style="left:${pc(738)};top:${pc(118)}"></i><i class="wave w2" style="left:${pc(738)};top:${pc(118)}"></i>`;
  if(i===34||i===44)b+=[[.36,.56],[.5,.62],[.42,.68],[.58,.54]].map(([x,y],k)=>`<i class="glint" style="left:${(i===44?x*.9-.12:x)*100+(i===44?6:0)}%;top:${(y+(i===44?.08:0))*100}%;animation-delay:${k*.9}s"></i>`).join('');
  if(i===28)b+=Array.from({length:14},(_,k)=>{const t=k/13,x=160+t*600;return[[x,418+Math.sin(t*3.1)*18],[x,518+Math.sin(t*3.1)*50-(t>.85||t<.12?10:0)]].map(([X,Y])=>`<i class="bulb" style="left:${pc(X)};top:${pc(Y)};animation-delay:${(k%2)*.45}s"></i>`).join('')}).join('');
  if(i===47)b+=[[205,155],[95,330],[720,190],[705,390]].map(([x,y],k)=>`<i class="flash" style="left:${pc(x)};top:${pc(y)};animation-delay:${k*1.300}s"></i>`).join('');
  if(SMOKE[i])b+=[0,1,2].map(k=>`<i class="puff" style="left:${pc(SMOKE[i][0])};top:${pc(SMOKE[i][1])};animation-delay:${-k*1.500}s"></i>`).join('');
  return b}
const clock=(x,y)=>`<span class="clock" style="left:${pc(x)};top:${pc(y)}"><i></i><b></b></span>`;
/* a button only covers the house itself, so that the road behind it can still be pressed */
function house(i,cls='',extra=''){const p=place(i),b=BOX[i],k=p.s/100,w=(b[2]-b[0])*k,h=(b[3]-b[1])*k,L=p.x-w/2,T=p.y-h;return`<button class="bd ${cls}" data-house="${i}" style="left:${L}px;top:${T}px;width:${w}px;height:${h}px;z-index:${p.z}" aria-label="${api.esc(TOWN[i][0])}"><i class="hit"></i><span class="tw-sq" style="left:${-b[0]*k}px;top:${-b[1]*k}px;width:${p.s}px;height:${p.s}px"><span class="tw-hop">${extra||inside(i)}</span></span></button>`}
function site(i,part){const b=BOX[i],p=place(i),h=b[3]-b[1],cut=100-(b[3]-6-(h-6)*part/7),top=(100-cut)>70?660:Math.max(230,(100-cut)*10.24);
  return house(i,'site',FOOT.replace('viewBox',`style="top:${b[3]-88.500}%" viewBox`)+`<span class="rise" style="clip-path:inset(${100-cut}% -10% -10% -10%)">${part?img(i===5||i===38||i===50||i===19?'b'+nn(i):'b'+nn(i),'tw-base'):''}</span>`+scaff(part?Math.max(170,(100-cut)*10.24-40):640)).replace('aria-label="'+api.esc(TOWN[i][0])+'"',`aria-label="Building site: ${api.esc(TOWN[i][0])}, ${part} of 7 days"`)}
/* ---- traffic ----
   Five streets run each way, so there are 25 crossings. A car keeps to the right, holds its distance, waits until a crossing
   is free, and turns there. Going up the map it shows its back, coming down it shows its front. */
const ST=[.31,2.93,5.67,8.41,11.03],WD=[.62,.62,.86,.62,.62],DIR=[[1,0],[0,1],[-1,0],[0,-1]],SIDE=.13,GAPC=.62;
let cars=[],taken={},fleet='';
const node=(i,j)=>i>=0&&j>=0&&i<5&&j<5,key=(i,j)=>i*5+j;
/* where a car in the right lane of the road from crossing (i,j) towards d leaves that crossing, and where it reaches the next one */
function lane(i,j,d){const [a,b]=DIR[d],ou=b*SIDE,ov=-a*SIDE,L=a?Math.abs(ST[i+a]-ST[i]):Math.abs(ST[j+b]-ST[j]),h0=(a?WD[i]:WD[j])/2+.12,h1=(a?WD[i+a]:WD[j+b])/2+.14;return{u:ST[i]+ou,v:ST[j]+ov,a,b,s0:h0,s1:L-h1,ni:i+a,nj:j+b}}
const spot=(l,s)=>[l.u+l.a*s,l.v+l.b*s];
function choose(c){const o=[0,1,1,0,3].map(k=>(c.d+[0,1,3][k%3])%4);const L=[];for(const t of [0,0,1,3]){const d=(c.d+t)%4,[a,b]=DIR[d];if(node(c.l.ni+a,c.l.nj+b))L.push(d)}return L[Math.random()*L.length|0]}
function carsFor(n){return n<2?0:Math.min(11,2+Math.floor(n/5))}
function setCars(n){const w=q('.tw'),C=['blue','red','yellow','green'],k=carsFor(n);cars=[];taken={};const used=new Set;let g=0;
  for(let i=0;i<k&&g<400;g++){const a=Math.random()*5|0,b=Math.random()*5|0,d=Math.random()*4|0,[x,y]=DIR[d];if(!node(a+x,b+y)||used.has(a+','+b+','+d))continue;used.add(a+','+b+','+d);const l=lane(a,b,d),m=C[i%4],e=document.createElement('span');e.className='car';e.innerHTML=`<i></i><img class="tw-base" src="${A}car-${m}.webp" alt=""><img class="tw-base" src="${A}front-${m}.webp" alt="">`;w.append(e);cars.push({e,im:e.querySelectorAll('img'),l,d,s:l.s0+(l.s1-l.s0)*Math.random()*.8,v:.3,top:.34+Math.random()*.08,face:-1,lane:key(a,b)*4+d});i++}
  cars.forEach(show)}
function show(c){let u,v,f;if(c.t){const k=c.t.k,[x0,y0]=c.t.a,[x1,y1]=c.t.b,[x,y]=c.t.c,m=1-k;u=m*m*x0+2*m*k*x+k*k*x1;v=m*m*y0+2*m*k*y+k*k*y1;f=k<.5?c.d:c.t.d}else{[u,v]=spot(c.l,c.s);f=c.d}
  const [x,y]=at(u,v);c.e.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;const z=Math.round(y);if(z!==c.z){c.z=z;c.e.style.zIndex=z}
  if(f!==c.face){c.face=f;const up=f===1||f===2;c.im[0].style.opacity=up?1:0;c.im[1].style.opacity=up?0:1;c.e.classList.toggle('flip',f===2||f===0)}}
function drive(dt){for(const c of cars){
    if(c.t){c.v+=((c.t.turn?.24:c.top)-c.v)*Math.min(1,dt*3);c.t.k+=c.v*dt/c.t.len;if(c.t.k>=1){delete taken[c.t.at];c.d=c.t.d;c.l=c.t.l;c.lane=c.t.lane;c.s=c.l.s0+(c.t.k-1)*c.t.len;c.t=null}show(c);continue}
    let free=c.l.s1-c.s,go=false;
    for(const o of cars)if(o!==c&&!o.t&&o.lane===c.lane&&o.s>c.s)free=Math.min(free,o.s-c.s-GAPC);
    const end=c.l.s1-c.s;
    if(end<.5){const at_=key(c.l.ni,c.l.nj);if(c.next==null){c.next=choose(c)}if(taken[at_]===c)go=true;else if(!taken[at_]){const ln=at_*4+c.next,ll=lane(c.l.ni,c.l.nj,c.next);if(!cars.some(o=>o!==c&&(o.t?o.t.lane===ln:o.lane===ln&&o.s<ll.s0+GAPC))){taken[at_]=c;go=true}}
      if(go&&free>=end-.001){free=9;if(end<.02||c.s+c.v*dt>=c.l.s1){const d=c.next,l=lane(c.l.ni,c.l.nj,d),a=spot(c.l,c.l.s1),b=spot(l,l.s0),turn=d!==c.d,m=turn?(DIR[c.d][0]?[b[0],a[1]]:[a[0],b[1]]):[(a[0]+b[0])/2,(a[1]+b[1])/2],len=turn?(Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1]))*.82:Math.hypot(a[0]-b[0],a[1]-b[1]);c.t={k:0,a,b,c:m,d,l,turn,len:Math.max(.2,len),at:at_,lane:at_*4+d};c.next=null;show(c);continue}}}
    const want=go&&c.next!==c.d?Math.max(.24,Math.min(c.top,end*1.300)):Math.min(c.top,Math.max(0,free*1.500));c.v+=(want-c.v)*Math.min(1,dt*(want<c.v?7:1.800));if(free<=.004)c.v=0;c.s=Math.min(c.l.s1,c.s+Math.max(0,Math.min(c.v*dt,free)));show(c)}}
function train(n){const an=['parade-6-star'];if(n>=39)an.unshift('parade-5-moose');if(n>=26)an.unshift('parade-4-alligator');if(n>=13)an.unshift('parade-3-bear');if(n>=6)an.unshift('parade-2-bison');
  return`<span class="train">${(n?an:[]).map(x=>`<img class="tw-base" src="assets/friends/${x}.webp" alt="" draggable="false">`).join('')}<span class="loco"><img class="tw-base" src="assets/friends/parade-1-train.webp" alt="" draggable="false"><i class="puff"></i><i class="puff" style="animation-delay:-1s"></i><i class="puff" style="animation-delay:-2s"></i></span></span>`}
function sky(){let h='<i class="orb"></i><span class="stars"></span><i class="shoot"></i>';for(let k=0;k<6;k++)h+=`<span class="cl" style="top:${10+k*31%80}px;width:${230+k*37%130}px;animation-duration:${210+k*31}s;animation-delay:${-k*71}s">${CLOUD}</span>`;
  for(let k=0;k<3;k++)h+=`<span class="tw-bird" style="top:${110+k*30}px;animation-delay:${-k*1.900-40}s">${BIRD}</span>`;return h}
/* names that lie on the ground */
const NAMES=[['Homestead',-.62,2.9,1],['Main Street',8.6,-.75,0],['Golden Years',2.8,12.15,0],['Dreamers Square',12.2,8,1]];
const ROADS=[['Country Road',ST[0],4.2,1],['Mill Lane',ST[1],1.7,1],['Maple Street',ST[1],7.1,1],['Liberty Avenue',ST[2],1.700,1],['Liberty Avenue',ST[2],9.72,1],['Union Street',ST[3],4.24,1],['Starlight Street',ST[3],9.72,1],['Harbor Drive',ST[4],7.1,1],['Harvest Lane',4.24,ST[1],0],['Orchard Street',9.72,ST[1],0],['Independence Avenue',1.700,ST[2],0],['Independence Avenue',9.72,ST[2],0],['Melody Street',1.62,ST[3],0],['Museum Street',7.1,ST[3],0],['Railway Road',7.1,ST[0],0],['Hill Road',4.24,ST[4],0]];
function words(){const t=(x,u,v,d,c)=>{const [X,Y]=at(u,v),m=d?`.866,-.5,.866,.5`:`.866,.5,-.866,.5`;return`<text class="${c}" transform="matrix(${m},${X},${Y})">${x}</text>`};
  return`<svg class="names" viewBox="0 0 ${W} ${H}" aria-hidden="true">${NAMES.map(a=>t(...a,'big')).join('')}<text class="water" transform="translate(3560 1010) rotate(82)">Liberty Bay</text><text class="water" transform="translate(150 1010) rotate(-86)">Eagle River</text>
  <g transform="translate(3470 2020)" class="rose"><circle r="86"/><path class="a" d="M0-104L20-20 104 0 20 20 0 104-20 20-104 0-20-20z"/><path class="b" d="M0-104L20-20 0 0zM104 0L20 20 0 0zM0 104L-20 20 0 0zM-104 0L-20-20 0 0z"/><text y="-116">N</text></g></svg><svg class="names over" viewBox="0 0 ${W} ${H}" aria-hidden="true">${ROADS.map(a=>t(a[0],a[1],a[2],a[3],'road')).join('')}</svg>`}
function lamps(){let h='';for(let i=0;i<5;i++)for(let j=0;j<5;j++){const c=(ST[i]<5.2&&ST[j]<5.2);const [x,y]=at(ST[i]+WD[i]/2+.02,ST[j]-WD[j]/2-.02);h+=`<i class="post${c?' farm':''}" style="left:${x}px;top:${y}px;z-index:${Math.round(y)}"></i>`}return h}
/* ---- the camera: the middle of the view and the zoom ---- */
let cam={x:W/2,y:H/2,z:.4},fly=null,vw=0,vh=0;
const zmin=()=>Math.max(vw/W,vh/H),zmax=1.35;
function look(){cam.z=Math.max(zmin(),Math.min(zmax,cam.z));const a=vw/2/cam.z,b=vh/2/cam.z;cam.x=Math.max(a,Math.min(W-a,cam.x));cam.y=Math.max(b,Math.min(H-b,cam.y));q('.tw').style.transform=`translate(${vw/2-cam.x*cam.z}px,${vh/2-cam.y*cam.z}px) scale(${cam.z})`;const m=cam.z<=zmin()+.01;q('.tv').style.touchAction=m?'pan-y':'none';el.classList.toggle('closeup',cam.z>.5);el.querySelector('[data-town=out]').disabled=m;el.querySelector('[data-town=in]').disabled=cam.z>=zmax-.01}
function to(x,y,z,ms=1100){z=Math.max(zmin(),Math.min(zmax,z));const a=vw/2/z,b=vh/2/z;x=Math.max(a,Math.min(W-a,x));y=Math.max(b,Math.min(H-b,y));if(calm()||!raf||!ms){fly=null;cam={x,y,z};look();return}fly={a:{...cam},b:{x,y,z},t:performance.now(),ms}}
function step(t){if(!fly)return;let k=Math.min(1,(t-fly.t)/fly.ms);k=k<.5?4*k*k*k:1-(-2*k+2)**3/2;const {a,b}=fly,w=(b.z===a.z)?k:(1/a.z-1/(a.z+(b.z-a.z)*k))/(1/a.z-1/b.z);cam={x:a.x+(b.x-a.x)*w,y:a.y+(b.y-a.y)*w,z:a.z+(b.z-a.z)*k};look();if(k>=1)fly=null}
function zoomAt(px,py,f){const z=Math.max(zmin(),Math.min(zmax,cam.z*f)),wx=cam.x+(px-vw/2)/cam.z,wy=cam.y+(py-vh/2)/cam.z;cam={x:wx-(px-vw/2)/z,y:wy-(py-vh/2)/z,z};fly=null;look()}
const near=()=>innerWidth<641?.62:.72;
function layout(){const v=q('.tv');vw=v.clientWidth;vh=v.clientHeight;look()}
function draw(){const n=st.n;let h=`<div class="sky">${sky()}</div><div class="land"></div>${words()}`;TREES.forEach(([x,y,z],i)=>{h+=`<span class="tree${i%3?'':' sway'}" style="left:${x-150*z}px;top:${y-390*z}px;width:${300*z}px;z-index:${Math.round(y)};animation-delay:${-i%5}s">${img('tree','tw-base')}</span>`});h+=lamps();
  {const [x,y]=at(...uv('S12'));h+=`<span class="square" style="left:${x-136}px;top:${y+58-245}px;z-index:${Math.round(y+10)}"><span class="tw-hop">${img('b55','tw-base')}<canvas class="cloth" data-src="p55-flag" style="left:${pc(507)};top:${pc(126)};width:${pc(305)};height:${pc(244)}"></canvas></span></span>`}
  for(let i=0;i<n;i++)h+=house(i);
  if(n<52){h+=site(n,st.part);for(let i=n+1;i<52;i++){const [x,y]=at(...uv(LOT[i]));h+=`<span class="peg" style="left:${x}px;top:${y}px;z-index:${Math.round(y)}"><i></i><b>${i+1}</b></span>`}}
  h+=train(n);if(n>=49)h+=`<span class="fly"><i></i>${img('plane')}</span>`;q('.tw').innerHTML=h;ferris();setCars(n);
  flags=[...el.querySelectorAll('canvas.cloth')].map(c=>{const i=new Image;i.src=A+c.dataset.src+'.webp';return{c,i,x:c.getContext('2d')}});clocks=[...el.querySelectorAll('.clock')];time();shade();frame(performance.now(),true);
  el.querySelectorAll('.tv img').forEach(i=>i.decoding='async');chips()}
function chips(){el.querySelectorAll('[data-dist]').forEach(b=>{const k=+b.dataset.dist,c=Math.max(0,Math.min(13,st.n-k*13));b.querySelector('span').textContent=`${c} of 13`})}
function ferris(){const f=q('.ferris');wheels=[];if(!f)return;const C=['red','blue','yellow','cream','green','red','blue','yellow'];
  f.innerHTML=`<span class="fw tw-back">${img('p39-back','tw-base')}</span><span class="fw">${img('p39-wheel','tw-base')}</span>${img('p39-base','tw-base fb')}${img('p39-hub','tw-base fb')}${C.map(c=>`<span class="cab">${img('cab-'+c,'tw-base')}</span>`).join('')}`;wheels=[{w:[...f.querySelectorAll('.fw img')],c:[...f.querySelectorAll('.cab')]}]}
const time=()=>{const d=new Date(),m=d.getMinutes(),h=d.getHours()%12+m/60;clocks.forEach(c=>{c.children[0].style.transform=`rotate(${h*30}deg)`;c.children[1].style.transform=`rotate(${m*6}deg)`})};
function shade(){const n=night();el.classList.toggle('night',n);const b=q('[data-town=light]');b.textContent=n?'Make it day':'Make it night'}
/* one loop for what CSS cannot do: the big wheel, the flags, and the weather. It stops when the town is off the screen. */
let P=[];
function frame(t,once){if(!once){raf=requestAnimationFrame(frame);step(t);const dt=Math.min(.06,(t-(frame.c||t))/1000);frame.c=t;drive(dt);if(t-frame.t<30)return}frame.t=t;const T=calm()?0:t/1000;
  for(const f of wheels){const a=T*.22;f.w.forEach(i=>i.style.transform=`rotate(${a}rad)`);f.c.forEach((c,k)=>{const z=a+k*Math.PI/4;c.style.left=pc(500+Math.cos(z)*230);c.style.top=pc(437+Math.sin(z)*267);c.style.rotate=calm()?'0deg':Math.sin(T*1.600+k)*4+'deg'})}
  for(const f of flags){if(!f.i.complete||!f.i.naturalWidth)continue;const w=f.i.naturalWidth,h=f.i.naturalHeight,pad=h*.08;if(f.c.width!==w){f.c.width=w;f.c.height=Math.round(h*f.c.clientHeight/f.c.clientWidth*w/h)||h}const Hh=f.c.height,k=(Hh-pad*1.200)/h;f.x.clearRect(0,0,w,Hh);for(let x=0;x<w;x+=2){const g=x/w,y=Math.sin(x/w*7-T*4.200)*pad*.62*Math.min(1,g*2.500);f.x.drawImage(f.i,x,0,2,h,x,pad*.6+y,2,h*k);const l=Math.cos(x/w*7-T*4.200)*.12*Math.min(1,g*3);f.x.globalCompositeOperation='source-atop';f.x.fillStyle=l>0?`rgba(255,255,255,${l})`:`rgba(5,15,40,${-l})`;f.x.fillRect(x,0,2,Hh);f.x.globalCompositeOperation='source-over'}}
  if(once)return;weather(T);
  if(tour&&t>tour.t){const k=tour.k++;if(k>3){ride(false);whole()}else{tour.t=t+4300;const v=VIEW[ORDER[k]];to(...at(...v),near()*.82,1700)}}
  if(t-lastBit>1700){lastBit=t;const a=vw/2/cam.z,b=vh/2/cam.z,L=[];for(let i=0;i<st.n;i++){const p=place(i);if(Math.abs(p.x-cam.x)<a&&Math.abs(p.y-cam.y)<b)L.push(i)}if(L.length)puff(L[Math.random()*L.length|0],1)}}
function weather(){const c=q('.wx'),x=c.getContext('2d'),w=c.width=c.clientWidth,h=c.height=c.clientHeight,m=st.month,n=night(),k=m===11||m<2?'snow':m===3||m===4?'petal':m===9||m===10?'leaf':n&&m>4&&m<9?'fly':'',N=calm()||!k?0:k==='snow'?Math.min(90,w/12):k==='fly'?22:Math.min(26,w/42);
  while(P.length<N)P.push({x:Math.random()*w,y:Math.random()*h,v:.5+Math.random(),a:Math.random()*6});P.length=N|0;
  for(const p of P){p.a+=.03;if(k==='fly'){p.x+=Math.cos(p.a*.7+p.v*9)*.7;p.y+=Math.sin(p.a*.9)*.5;x.globalAlpha=.35+.65*Math.abs(Math.sin(p.a*1.300));x.fillStyle='#FFE27A';x.beginPath();x.arc(p.x,h*.5+p.y*.5,1.800+p.v*.6,0,7);x.fill()}
    else{p.y+=p.v*(k==='snow'?1.500:1.200);p.x+=Math.sin(p.a)*.8-(k==='snow'?.3:.6);if(p.y>h+8){p.y=-8;p.x=Math.random()*(w+80)}if(p.x<-10)p.x=w+8;x.globalAlpha=k==='snow'?.9:.95;x.fillStyle=k==='snow'?'#fff':k==='petal'?(p.v>1?'#F7B9CB':'#FFE3EA'):(p.v>1?'#D9772B':p.v>.75?'#B7352D':'#E0A838');x.save();x.translate(p.x,p.y);if(k!=='snow')x.rotate(p.a);x.beginPath();x.ellipse(0,0,k==='snow'?1.200+p.v*1.400:4.500,k==='snow'?1.200+p.v*1.400:2.400,0,0,7);x.fill();x.restore()}}x.globalAlpha=1}
/* small things that fly out of a house */
function puff(i,n=6){if(calm())return;const p=place(i),b=BOX[i],h=(b[3]-b[1])*p.s/100,w=q('.tw');for(let k=0;k<n;k++){const e=document.createElement('span');e.className='bit';e.innerHTML=`<svg viewBox="-1 -1 22 22">${ICON[TOWN[i][1]]}</svg>`;const a=(Math.random()-.5)*(n>1?190:60);e.style.cssText=`left:${p.x-15+a*.25}px;top:${p.y-h*(.62+Math.random()*.3)}px;--dx:${a}px;--dy:${-60-Math.random()*(n>1?110:40)}px;--r:${a*1.500}deg;animation-delay:${k*45}ms`;w.append(e);setTimeout(()=>e.remove(),2300)}}
function press(i){const b=q(`[data-house="${i}"]`);if(!b)return;b.classList.remove('jump');void b.offsetWidth;b.classList.add('jump');setTimeout(()=>b.classList.remove('jump'),900);
  if(i>=st.n){info(-1);return}puff(i,7);if(i===50){const r=b.querySelector('.rocket');if(!r.classList.contains('tw-go')){r.classList.add('tw-go');setTimeout(()=>r.classList.remove('tw-go'),7200)}}if(i===24||i===10)api.play('good-day',.25);else api.play('check',.6);info(i)}
function info(i){const p=q('.tinfo');if(i<0){const n=st.n;p.innerHTML=n>51?`<div><h3>All 52 buildings stand</h3><p>The whole town is yours. Press any house to read its letter again.</p></div>`:`<div><h3>${n+1} of 52: ${api.esc(TOWN[n][0])}</h3><p>${api.next()}</p></div><div class="seven" role="img" aria-label="${st.part} of 7 days">${Array.from({length:7},(_,k)=>`<i class="${k<st.part?'on':''}">${api.star}</i>`).join('')}</div>`;return}
  p.innerHTML=`<div><h3>${api.esc(TOWN[i][0])}</h3><p>${api.esc(TOWN[i][2])}</p></div><button class="btn small" data-tcard="${i}">Look closer</button>`}
function goTo(i,z=near(),ms){const p=place(i);to(p.x,p.y-90,z,ms)}
const whole=ms=>to(W/2,H/2,0,ms);
function ride(on){tour=on?{k:0,t:0}:0;if(on&&calm()){tour=0;return whole()}q('[data-town=tour]').textContent=on?'Stop the tour':'Take a tour'}
const run=()=>{const on=seen&&!document.hidden&&el?.isConnected;if(on&&!raf&&!calm()){frame.t=0;frame.c=0;raf=requestAnimationFrame(frame)}else if(!on&&raf){cancelAnimationFrame(raf);raf=0}el?.classList.toggle('still',!on)};
function make(){el=document.createElement('div');el.className='town';el.innerHTML=`<div class="tw-stage"><div class="tv" tabindex="0" role="group" aria-label="Map of your town. Drag it to move, or use the arrow keys, plus and minus."><div class="tw"></div></div><canvas class="wx" aria-hidden="true"></canvas><div class="zooms"><button type="button" data-town="in" aria-label="Zoom in">+</button><button type="button" data-town="out" aria-label="Zoom out">−</button></div></div>
  <div class="dists" role="group" aria-label="Districts">${DISTRICTS.map((d,k)=>`<button type="button" data-dist="${k}"><b>${api.esc(d)}</b><span></span></button>`).join('')}</div>
  <div class="tbar"><div class="tinfo" aria-live="polite"></div><div class="row"><button class="btn small" data-town="whole">Whole town</button><button class="btn small" data-town="site">Building site</button><button class="btn small" data-town="tour">Take a tour</button><button class="btn small" data-town="light"></button></div></div>`;
  const v=q('.tv');new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;run()},{rootMargin:'80px'}).observe(el);document.addEventListener('visibilitychange',run);
  /* one finger or the mouse moves the map, two fingers zoom it */
  const P=new Map;let moved=0,gap=0;const pos=e=>{const b=v.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top]};
  v.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button)return;if(tour)ride(false);P.set(e.pointerId,pos(e));if(P.size===1)moved=0;if(P.size===2){const [a,b]=[...P.values()];gap=Math.hypot(a[0]-b[0],a[1]-b[1])}});
  addEventListener('pointermove',e=>{const o=P.get(e.pointerId);if(!o)return;const n=pos(e);if(P.size===1){moved+=Math.hypot(n[0]-o[0],n[1]-o[1]);if(moved<6)return void P.set(e.pointerId,n);fly=null;v.classList.add('tw-drag');cam.x-=(n[0]-o[0])/cam.z;cam.y-=(n[1]-o[1])/cam.z;look()}P.set(e.pointerId,n);
    if(P.size===2){const [a,b]=[...P.values()],g=Math.hypot(a[0]-b[0],a[1]-b[1]);moved=99;if(gap)zoomAt((a[0]+b[0])/2,(a[1]+b[1])/2,g/gap);gap=g}});
  const up=e=>{if(P.delete(e.pointerId)){gap=0;if(!P.size)setTimeout(()=>v.classList.remove('tw-drag'),0)}};addEventListener('pointerup',up);addEventListener('pointercancel',up);
  v.addEventListener('wheel',e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();if(tour)ride(false);zoomAt(...pos(e),Math.exp(-e.deltaY*.006))},{passive:false});
  v.addEventListener('dblclick',e=>{if(!e.target.closest('[data-house]'))zoomAt(...pos(e),1.600)});
  v.addEventListener('keydown',e=>{const k={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(k){e.preventDefault();to(cam.x+k[0]*160/cam.z,cam.y+k[1]*160/cam.z,cam.z,260)}else if(e.key==='+'||e.key==='=')zoom(1.500);else if(e.key==='-')zoom(1/1.500)});
  v.addEventListener('focusin',e=>{const h=e.target.closest?.('[data-house]');if(h&&h.matches(':focus-visible'))goTo(+h.dataset.house)});
  const zoom=f=>to(cam.x,cam.y,cam.z*f,320);
  el.addEventListener('click',e=>{const h=e.target.closest('[data-house]'),b=e.target.closest('[data-town]'),d=e.target.closest('[data-dist]');if(h){if(moved>=6&&e.detail)return;press(+h.dataset.house);return}
    if(d){if(tour)ride(false);const k=+d.dataset.dist;to(...at(...VIEW[ORDER[k]]),near()*.8,1300);return}if(!b)return;const k=b.dataset.town;if(tour&&k!=='tour'&&k!=='light')ride(false);
    if(k==='site')goTo(Math.min(51,st.n));else if(k==='whole')whole();else if(k==='in')zoom(1.500);else if(k==='out')zoom(1/1.500);else if(k==='tour')ride(!tour);else{mode=night()?'day':'night';shade()}});
  let w=innerWidth;addEventListener('resize',()=>{if(innerWidth!==w&&el.isConnected){w=innerWidth;layout()}});setInterval(()=>{if(el.isConnected){time();if(mode==='auto')shade()}},30000)}
window.Town={
 /* put the town into the page; it is kept between visits, so that it does not start again after every answer */
 mount(host,state,a){api=a;const first=!el;if(first)make();const same=!first&&st.n===state.n&&st.part===state.part&&st.month===state.month,was=st;st=state;host.replaceChildren(el);layout();if(first||!same)draw();
  if(first){if(innerWidth<641)goTo(Math.min(51,st.n),near()*.8,0);else whole(0)}info(-1);if(!first&&state.n===was.n&&state.part>was.part)this.hammer();run()},
 hammer(){goTo(st.n);const b=q('.site');if(b){b.classList.add('busy');setTimeout(()=>b.classList.remove('busy'),2600)}},
 show(i){goTo(i);const b=q(`[data-house="${i}"]`);b?.classList.add('new');setTimeout(()=>puff(i,12),700);setTimeout(()=>b?.classList.remove('new'),1800);info(i)},
 get cars(){return cars},get cam(){return cam},place};
})();
