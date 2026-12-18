/* Worldwide page. (1) ASCII dot world map with pulsing office dots linked to the cards, (2) number count-up, (3) fade-ups. Max 3 motion ideas. */
(()=>{
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches,FINE=matchMedia('(hover:hover) and (pointer:fine)').matches;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const MAPB64='AAAAAAA3/3///+AAAABwAABgAAAAAAAAAAACed8f///wAB+AAAAAB8AAAAAAAAAAAwBn4////4AAYAAAAAAGAAAAAAAAAAAbm/wA///wAAAAADgAf/4APQAAAAAADw2z4AP//wAAAAAEAD//+YDAAAAAAAH/zn+AP//gAAAAAMD////8H4AAAP/w+f/x3wP//AAAH4AAHf//////0cwf///yz9l8H/4AAAf/yf//////////+///////B2H/AuAA/+f///////////Ef/////934D8AeAB+////////////+Af/////wkYB4AAAH7/////////////Af9////gHgAQAAAP7///////////HwADgH///gP0AAAAEF5/////////+EYAADgB///4H+AAAAGCz/////////4A8AAIAA////n/gAAAOCD/////////wB4AAAABf///v/wAAAfP//////////+AwAAAAAP/////wAAAH///////////9AgAAAAAP////yYAAAB///////////9AAAAAAAB////48AAAD///////////8AAAAAAAD/////AAAAB//7fP//////4AAAAAAAD////kAAAAB9Pwff//////zgAAAAAAD////gAAAAfj3xHP/////+DAAAAAAAD///+AAAAAfCff/v/////eCAAAAAAAD///8AAAAAfADf/H////+MCAAAAAAAB///8AAAAAG+RP///////mMAAAAAAAB///8AAAAAH+Ai///////E4AAAAAAAAf//wAAAAAf/gB///////BgAAAAAAAAP//gAAAAAf/z3///////gAAAAAAAAAL/owAAAAAf////f/////gAAAAAAAAAN+AwAAAAB///+/v/////AAAAAAAAAAB+AQAAAAD///+/3/////AAAAAAAAAAA+AAAAAAD////f+H///+gAAAAAAAAAAeBYAAAAH////f/D/7/4AAAAAAAAAAAfMHgAAAD////v+A/j+AAAAAAAAAAAAP8F4AAAD////n8A/B+ggAAAAAAAAAAD8AAAAAD////nwAeBfAgAAAAAAAAAAAPAAAAAH/////gAcAfAgAAAAAAAAAAADAAAAAH////8AAcAfgoAAAAAAAAAAABDzAAAD////9wAMAXBYAAAAAAAAAAAA7/AAAB/////gAMASAIAAAAAAAAAAAAX/gAAA/////gACAAAIAAAAAAAAAAAAH/8AAAfP///AAABoHAAAAAAAAAAAAAH/8AAAAB///AAAA8OAAAAAAAAAAAAAP/+AAAAB//8AAAAceIAAAAAAAAAAAAP//AAAAD//4AAAAM+AAAAAAAAAAAAAf//wAAAD//wAAAAMdgsAAAAAAAAAAAf//+AAAB//wAAAAGAg/CAAAAAAAAAAf///AAAA//gAAAADAAHtAAAAAAAAAAP///gAAA//wAAAAB4AHwgAAAAAAAAAP///AAAA//wAAAAABIAYIAAAAAAAAAH//+AAAAf/wAAAAAAAgAAAAAAAAAAAH//+AAAA//wgAAAAABxAAAAAAAAAAAD//+AAAA//xgAAAAAPxgBAAAAAAAAAA//8AAAA//zgAAAAAf7gABAAAAAAAAAf/8AAAA//DgAAAAAf/gAAAAAAAAAAAf/8AAAA/+DAAAAAD//wCAAAAAAAAAAf/4AAAAf/HAAAAAH//4BAAAAAAAAAAf/gAAAAf/DAAAAAH//8AAAAAAAAAAA//AAAAAf8AAAAAAP//+AAAAAAAAAAA//AAAAAP8AAAAAAH//+AAAAAAAAAAA/+AAAAAP4AAAAAAH//+AAAAAAAAAAA/8AAAAAH4AAAAAAD//8AAAAAAAAAAA/8AAAAAHwAAAAAADwf8AAAAAAAAAAA/gAAAAAAAAAAAAACAP4AIAAAAAAAAB/wAAAAAAAAAAAAAAAD4AEAAAAAAAAB/AAAAAAAAAAAAAAAAAAAGAAAAAAAAB+AAAAAAAAAAAAAAAAAgAMAAAAAAAAB8AAAAAAAAAAAAAAAAAwAYAAAAAAAAB4AAAAAAAAAAAAAAAAAAAwAAAAAAAADwAAAAAAAAAAAAAAAAAABgAAAAAAAAD4AAAAAAAAAAAAAAAAAAAAAAAAAAAADwAAAAAAAAAAAAAAAAAAAAAAAAAAAADxgAAAAAAAAAAAAAAAAAAAAAAAAAAABwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';
const MW=180,MH=76,MONO='ui-monospace,Menlo,Consolas,monospace';
const bin=atob(MAPB64),LAND=new Uint8Array(MW*MH);for(let i=0;i<LAND.length;i++)LAND[i]=(bin.charCodeAt(i>>3)>>(7-(i&7)))&1;
const ico={ph:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',pin:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>',pm:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M8 2v12M2 8h12"/></svg>'};
/* offices: name, tz, GMT label, lat, lon, contact (from the footer data) */
const OF=[
 {n:'Dubai',tz:'Asia/Dubai',g:'GMT+4',la:25.2,lo:55.3,hq:1,who:'Tom Berne',t:'Managing Director (UAE)',p:'+971 58 575 9379',a:'F1-0548, Property Investment Office, DIP 1, Dubai, UAE'},
 {n:'London',tz:'Europe/London',g:'GMT',la:51.5,lo:-.1},
 {n:'Berlin',tz:'Europe/Berlin',g:'GMT+1',la:52.5,lo:13.4,who:'Ruby Beagan',t:'Client Services Director',p:'+31 20 2101611',a:'76/77 Rheinsberger Straße, 10115 Berlin, Germany'},
 {n:'Amsterdam',tz:'Europe/Amsterdam',g:'GMT+1',la:52.4,lo:4.9,who:'Ruby Beagan',t:'Client Services Director',p:'+31 20 2101611',a:'This is Crowd BV, Herengracht 420, 1017BZ Amsterdam'},
 {n:'Shenzhen',tz:'Asia/Shanghai',g:'GMT+8',la:22.5,lo:114.1,who:'Jensen Yan',t:'Managing Director (CN)',p:'+86 183 8010 9937'},
 {n:'Chengdu',tz:'Asia/Shanghai',g:'GMT+8',la:30.7,lo:104.1,who:'Jensen Yan',t:'Managing Director (CN)',p:'+86 183 8010 9937'},
 {n:'San Francisco',tz:'America/Los_Angeles',g:'GMT−8',la:37.8,lo:-122.4,who:'Deepa Pathak',t:'Managing Director (US)',p:'+1 415 548-8855',a:'911 Marina Way South, Studio E1, Richmond, CA 94804'}];
const MK=[
 {n:'GCC',o:['Dubai'],d:'Home market and HQ. Arabic and English creative, social and media for the Gulf.'},
 {n:'Europe',o:['London','Berlin','Amsterdam'],d:'Three offices on the ground for UK and EU brands and for brands entering them.'},
 {n:'China',o:['Shenzhen','Chengdu'],d:'Local team for brands going into China and Chinese brands going out.'},
 {n:'US',o:['San Francisco'],d:'West Coast studio for US launches and growth.'}];
const tm=z=>new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:z}).format(new Date());

/* ---- offices ---- */
const grid=$('#wwgrid');
const slug=n=>n.toLowerCase().replace(/\s+/g,'-'),ARW='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M4 12L12 4M5.5 4H12V10.5"/></svg>';
grid.innerHTML=OF.map((o,i)=>{const tel=o.p?o.p.replace(/[^+\d]/g,''):'',map=o.a?'https://maps.google.com/?q='+encodeURIComponent(o.a):'',url=`/worldwide/${slug(o.n)}/`;
 return `<li class="wwo-c${o.hq?' hq':''}" data-i="${i}">
<div class="wwo-top"><span>${o.g} · <span class="wwo-tm" data-tz="${o.tz}">${tm(o.tz)}</span></span><span class="wwo-tag">${o.hq?'HQ office':'Sales office'}</span></div>
<h3 class="wwo-n d"><a class="wwo-lk" href="${url}">${o.n}</a></h3>
<p class="wwo-who">${o.who?`${o.who}<span>${o.t}</span>`:'&nbsp;<span>&nbsp;</span>'}</p>
<div class="wwo-r">${o.p?`<a href="tel:${tel}">${ico.ph}<span>${o.p}</span></a>`:''}${o.a?`<a href="${map}" target="_blank" rel="noopener">${ico.pin}<span>${o.a}</span></a>`:''}</div>
<div class="wwo-ft" aria-hidden="true"><span>View office</span><span class="wwo-ar">${ARW}</span></div></li>`}).join('');
setInterval(()=>$$('.wwo-tm').forEach(e=>e.textContent=tm(e.dataset.tz)),30000);
const cards=$$('.wwo-c');
let hot=-1;const setHot=i=>{if(i===hot)return;hot=i;cards.forEach((c,k)=>c.classList.toggle('on',k===i));if(t0)draw();window.__wwLM&&window.__wwLM(i)};
cards.forEach((c,i)=>{c.addEventListener('mouseenter',()=>setHot(i));c.addEventListener('mouseleave',()=>setHot(-1));c.addEventListener('focusin',()=>setHot(i));c.addEventListener('focusout',()=>setHot(-1))});


/* ---- landmarks: silver 3D ASCII, one per office, rotates on hover (same renderer as the Sustainability pillars) ---- */
(()=>{
  const COLS=40,ROWS=54,SR=' .:-=+*#%@',TAU=6.2832,TOUCH=!FINE;
  const sq=t=>1/Math.max(Math.abs(Math.cos(t)),Math.abs(Math.sin(t)));
  /* surface of revolution with a plan modifier m(θ,y); normals from partial derivatives */
  const lathe=(rf,m,nu,nv,y0=-1,y1=1)=>{const P=[],e=1e-3,f=(t,y)=>{const r=rf(y)*m(t,y);return[r*Math.cos(t),y,r*Math.sin(t)]};
    for(let a=0;a<nv;a++){const y=y0+(y1-y0)*a/(nv-1);if(rf(y)<=0)continue;for(let b=0;b<nu;b++){const t=TAU*b/nu,p=f(t,y),pu=f(t+e,y),pv=f(t,y+e);
      const du=[pu[0]-p[0],pu[1]-p[1],pu[2]-p[2]],dv=[pv[0]-p[0],pv[1]-p[1],pv[2]-p[2]];let n=[dv[1]*du[2]-dv[2]*du[1],dv[2]*du[0]-dv[0]*du[2],dv[0]*du[1]-dv[1]*du[0]];
      const L=Math.hypot(...n)||1;n=n.map(v=>v/L);if(n[0]*p[0]+n[2]*p[2]<0)n=n.map(v=>-v);P.push([p[0],p[1],p[2],n[0],n[1],n[2]])}}return P};
  const box=(cx,cy,cz,sx,sy,sz,d=90)=>{const P=[],F=[[0,1],[0,-1],[1,1],[1,-1],[2,1],[2,-1]],S=[sx,sy,sz],C=[cx,cy,cz];
    F.forEach(([ax,sg])=>{const u=(ax+1)%3,v=(ax+2)%3,nu=Math.max(3,Math.round(S[u]*d)),nv=Math.max(3,Math.round(S[v]*d));
      for(let i=0;i<=nu;i++)for(let k=0;k<=nv;k++){const p=[0,0,0],n=[0,0,0];p[ax]=C[ax]+sg*S[ax]/2;p[u]=C[u]-S[u]/2+S[u]*i/nu;p[v]=C[v]-S[v]/2+S[v]*k/nv;n[ax]=sg;P.push([...p,...n])}});return P};
  const one=()=>1,sqm=t=>sq(t);
  const M={
   Dubai:()=>lathe(y=>{if(y>.98)return 0;const t=(y+1)/1.72;if(t>1)return .012;return .36*(1-Math.floor(t*8)/8.6)+.012},(t,y)=>.8+.75*Math.pow(Math.max(0,Math.cos(3*t)),2.2)*(1-Math.min(1,(y+1)/1.72)),150,260),
   London:()=>lathe(y=>y<.16?.15:y<.44?.2:y<.56?.15:y<.94?.15-.14*(y-.56)/.38:y<.99?.006:0,sqm,140,240),
   Berlin:()=>lathe(y=>y<.18?.1-.05*(y+1)/1.18:y<.58?Math.max(.05,Math.sqrt(Math.max(0,.04-(y-.38)**2))):y<.68?.035:y<.99?.014:0,one,130,260),
   Amsterdam:()=>{const P=[],H=[[-.34,.1,.3],[0,.3,.3],[.34,.02,.3]];H.forEach(([x,top,w])=>{P.push(...box(x,(top-1)/2,0,w,top+1,.42));
     let ww=w,yy=top;for(let s=0;s<3;s++){ww*=.66;const hh=.12;P.push(...box(x,yy+hh/2,0,ww,hh,.42));yy+=hh}});return P},
   Shenzhen:()=>lathe(y=>y<.62?.21-.05*(y+1)/1.62:y<.86?.16-.14*(y-.62)/.24:y<.99?.01:0,t=>Math.min(1.22,sq(t)),150,260),
   Chengdu:()=>lathe(y=>y<.3?.09-.03*(y+1)/1.3:y<.52?Math.max(.06,.27*Math.sqrt(Math.max(0,1-((y-.41)/.11)**2))):y<.6?.05:y<.68?Math.max(.04,.13*Math.sqrt(Math.max(0,1-((y-.64)/.04)**2))):y<.99?.013:0,one,150,260),
   'San Francisco':()=>{const P=lathe(y=>y<.74?.27-.25*(y+1)/1.74:y<.99?.012:0,sqm,140,240);
     [[1,0],[-1,0]].forEach(([s])=>P.push(...box(s*.12,.3,0,.07,.42,.12)));return P}};
  const L0=(()=>{const l=[-.45,.55,.7],n=Math.hypot(...l);return l.map(v=>v/n)})();
  const zb=new Float32Array(COLS*ROWS),lb=new Float32Array(COLS*ROWS),sb=new Float32Array(COLS*ROWS);
  const items=cards.map((c,i)=>{const px=document.createElement('canvas');px.className='wwo-px';px.setAttribute('aria-hidden','true');
    const w=document.createElement('div');w.className='wwo-3d';w.setAttribute('aria-hidden','true');const cv=document.createElement('canvas');w.appendChild(cv);c.prepend(w);c.prepend(px);
    return{c,w,cv,ctx:cv.getContext('2d'),px,pctx:px.getContext('2d'),n:OF[i].n,pts:null,t:.9,last:0,p:0,tp:0,th:null,pw:0,ph:0}});
  const draw=(o,now,spin)=>{if(!o.pts)o.pts=M[o.n]();const dt=o.last?Math.min(.05,(now-o.last)/1000):0;o.last=now;if(spin&&!RM)o.t+=dt*.9;
    const dp=Math.min(devicePixelRatio||1,2),W=Math.max(2,Math.round(o.w.clientWidth*dp)),H=Math.max(2,Math.round(o.w.clientHeight*dp));if(o.cv.width!==W||o.cv.height!==H){o.cv.width=W;o.cv.height=H}
    const cy=Math.cos(o.t),sy=Math.sin(o.t),tl=-.18,ct=Math.cos(tl),st=Math.sin(tl),K=ROWS*.47,kx=(H/ROWS)/(W/COLS);zb.fill(-9);lb.fill(-1);sb.fill(0);
    for(const p of o.pts){let x=p[0]*cy+p[2]*sy,z=-p[0]*sy+p[2]*cy,y=p[1];let nx=p[3]*cy+p[5]*sy,nz=-p[3]*sy+p[5]*cy,ny=p[4];
      const y2=y*ct-z*st,z2=y*st+z*ct,ny2=ny*ct-nz*st,nz2=ny*st+nz*ct;
      const xp=Math.round(COLS/2+x*K*kx),yp=Math.round(ROWS/2-y2*K);if(xp<0||xp>=COLS||yp<0||yp>=ROWS)continue;
      const id=yp*COLS+xp;if(z2>zb[id]){zb[id]=z2;const d=nx*L0[0]+ny2*L0[1]+nz2*L0[2];lb[id]=Math.max(0,d);const h=Math.max(0,2*d*nz2-L0[2]);sb[id]=Math.pow(h,24)}}
    const c=o.ctx,cw=W/COLS,ch=H/ROWS;c.clearRect(0,0,W,H);c.font=`600 ${Math.round(ch*1.05)}px ${MONO}`;c.textBaseline='middle';c.textAlign='center';
    /* on the orange fill the object is drawn in ink: light = denser glyph and stronger ink */
    for(let j=0;j<ROWS;j++)for(let i=0;i<COLS;i++){const id=j*COLS+i;if(lb[id]<0)continue;const l=Math.min(1,lb[id]*.9+.12+sb[id]*.6);
      c.fillStyle=`rgba(17,17,17,${(.4+.6*l).toFixed(2)})`;c.fillText(SR[Math.min(SR.length-1,Math.floor(l*SR.length))],(i+.5)*cw,(j+.5)*ch)}};
  /* pixel fill: square cells switch to orange in a noisy sweep from the bottom */
  const fill=o=>{const dp=Math.min(devicePixelRatio||1,2),W=Math.round(o.c.clientWidth*dp),H=Math.round(o.c.clientHeight*dp),S=Math.round(14*dp);
    if(o.px.width!==W||o.px.height!==H||!o.th){o.px.width=W;o.px.height=H;o.pw=Math.ceil(W/S);o.ph=Math.ceil(H/S);o.th=new Float32Array(o.pw*o.ph);
      for(let y=0;y<o.ph;y++)for(let x=0;x<o.pw;x++)o.th[y*o.pw+x]=(1-y/o.ph)*.55+Math.random()*.45}
    const g=o.pctx;g.clearRect(0,0,W,H);if(o.p<=0)return;g.fillStyle='#FF5F0F';const q=o.p*1.02;
    for(let y=0;y<o.ph;y++)for(let x=0;x<o.pw;x++)if(o.th[y*o.pw+x]<q)g.fillRect(x*S,y*S,S+1,S+1)};
  let cur=-1,raf=0;
  const loop=n=>{raf=0;let busy=false;
    items.forEach(o=>{if(o.p!==o.tp){const dt=o.lp?Math.min(.05,(n-o.lp)/1000):.016;o.lp=n;const sp=dt/.42;o.p=o.tp>o.p?Math.min(o.tp,o.p+sp):Math.max(o.tp,o.p-sp*1.4);fill(o);busy=true}else o.lp=0});
    if(cur>=0){draw(items[cur],n,true);busy=true}
    if(busy)raf=requestAnimationFrame(loop)};
  window.__wwLM=i=>{cur=i;items.forEach((o,k)=>{o.tp=k===i?1:0;if(RM){o.p=o.tp;fill(o)}});if(i>=0){items[i].last=0;draw(items[i],performance.now(),false)}if(!raf)raf=requestAnimationFrame(loop)};
  new ResizeObserver(()=>items.forEach(o=>{o.th=null;if(o.p>0)fill(o)})).observe(grid);
})();

/* ---- markets accordion ---- */
const ml=$('#wwmk');
ml.innerHTML=MK.map((m,i)=>`<li class="wwm-i${i===0?' on':''}"><button class="wwm-b" aria-expanded="${i===0}" aria-controls="wwp${i}" id="wwb${i}"><span class="wwm-no">0${i+1}</span><span class="wwm-t d">${m.n}</span><span class="wwm-pm">${ico.pm}</span></button>
<div class="wwm-p" id="wwp${i}" role="region" aria-labelledby="wwb${i}"><div class="wwm-pi"><p>${m.d}</p><p>Offices: <span class="wwm-of">${m.o.join(', ')}</span></p></div></div></li>`).join('');
$$('.wwm-b',ml).forEach(b=>b.addEventListener('click',()=>{const li=b.parentElement,open=!li.classList.contains('on');
 $$('.wwm-i',ml).forEach(x=>{x.classList.remove('on');$('.wwm-b',x).setAttribute('aria-expanded','false')});
 if(open){li.classList.add('on');b.setAttribute('aria-expanded','true')}}));

/* ---- map: a living map. Dots reveal outward from Dubai, real-time day and night, flight arcs from HQ to each office, a cursor spotlight ---- */
const fig=$('#wwmap'),cv=$('canvas',fig),ctx=cv.getContext('2d');
const LAT0=82,LAT1=-58,D2R=Math.PI/180;
const pos=o=>[(o.lo+180)/360*MW,(LAT0-o.la)/(LAT0-LAT1)*MH];
let W=0,H=0,dp=1,vis=false,raf=0,t0=0,mx=-99,my=-99,mk=0;
const size=()=>{dp=Math.min(devicePixelRatio||1,2);W=Math.round(fig.clientWidth*dp);H=Math.round(fig.clientHeight*dp);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}};
/* daylight per land cell, from the current sun position; refreshed every minute */
const DAY=new Float32Array(MW*MH);let dayAt=0;
const sun=()=>{const d=new Date(),doy=(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate())-Date.UTC(d.getUTCFullYear(),0,0))/864e5,
  dec=23.44*Math.sin(2*Math.PI*(doy-81)/365)*D2R,slo=-((d.getUTCHours()+d.getUTCMinutes()/60)-12)*15*D2R,sd=Math.sin(dec),cd=Math.cos(dec);
  for(let y=0;y<MH;y++){const la=(LAT0-(y+.5)/MH*(LAT0-LAT1))*D2R,sl=Math.sin(la),cl=Math.cos(la);
    for(let x=0;x<MW;x++){const lo=((x+.5)/MW*360-180)*D2R,cz=sl*sd+cl*cd*Math.cos(lo-slo),k=Math.min(1,Math.max(0,(cz+.12)/.3));DAY[y*MW+x]=k*k*(3-2*k)}}dayAt=Date.now()};
/* dot distance from HQ, for the reveal */
const HQ=pos(OF[0]),DIST=new Float32Array(MW*MH);for(let y=0;y<MH;y++)for(let x=0;x<MW;x++)DIST[y*MW+x]=Math.hypot(x-HQ[0],(y-HQ[1])*1.3);
/* flight arcs: quadratic curve from HQ to each office, lifted by its length */
const ARCS=OF.slice(1).map(o=>{const [x1,y1]=pos(o),[x0,y0]=HQ,L=Math.hypot(x1-x0,y1-y0),cx=(x0+x1)/2,cy=(y0+y1)/2-Math.max(4,L*.32),P=[];
  for(let s=0;s<=60;s++){const u=s/60,v=1-u;P.push([v*v*x0+2*v*u*cx+u*u*x1,v*v*y0+2*v*u*cy+u*u*y1])}return P});
const BK=12,bucket=Array.from({length:BK*2},()=>[]);
function draw(now=performance.now()){
  if(!W)size();if(Date.now()-dayAt>6e4)sun();if(!t0)t0=now;
  const c=ctx,cw=W/MW,ch=H/MH,t=RM?99:(now-t0)/1000,rev=RM?999:t*55;c.clearRect(0,0,W,H);
  c.font=`${Math.max(8,Math.round(ch*.95))}px ${MONO}`;c.textAlign='center';c.textBaseline='middle';
  bucket.forEach(b=>b.length=0);
  for(let i=0;i<MW*MH;i++){if(!LAND[i])continue;const dd=DIST[i];if(dd>rev)continue;
    const x=i%MW,y=(i/MW)|0,edge=Math.max(0,1-(rev-dd)/6),sp=mk*Math.max(0,1-Math.hypot(x-mx,(y-my)*1.4)/14);
    const lv=Math.min(1,.28+.72*DAY[i]+sp*.9+edge*.9),hot2=(sp>.25||edge>.4)?1:0;
    bucket[hot2*BK+Math.min(BK-1,lv*BK|0)].push(x,y)}
  for(let h=0;h<2;h++)for(let k=0;k<BK;k++){const arr=bucket[h*BK+k];if(!arr.length)continue;const lv=(k+.5)/BK;
    c.fillStyle=h?`rgba(255,${140+80*lv|0},${80+60*lv|0},${(.45+.55*lv).toFixed(2)})`:`rgba(${150+100*lv|0},${155+95*lv|0},${160+90*lv|0},${(.32+.68*lv).toFixed(2)})`;
    const g=h?'+':lv>.7?'+':lv>.45?':':'.';for(let n=0;n<arr.length;n+=2)c.fillText(g,(arr[n]+.5)*cw,(arr[n+1]+.5)*ch)}
  /* arcs appear once the reveal reaches each office */
  ARCS.forEach((P,i)=>{const o=OF[i+1],[ex,ey]=pos(o),dd=Math.hypot(ex-HQ[0],(ey-HQ[1])*1.3);if(dd>rev)return;
    const grow=RM?1:Math.min(1,(rev-dd)/40),n=Math.max(2,Math.round(P.length*grow)),on=hot===i+1;
    c.beginPath();for(let s=0;s<n;s++){const X=(P[s][0]+.5)*cw,Y=(P[s][1]+.5)*ch;s?c.lineTo(X,Y):c.moveTo(X,Y)}
    c.setLineDash([3*dp,4*dp]);c.strokeStyle=`rgba(255,95,15,${on?1:.6})`;c.lineWidth=dp*(on?1.8:1.2);c.stroke();c.setLineDash([]);
    if(!RM&&grow>=1){const ph=((t*.32+i*.19)%1.25);if(ph<1){const k=ph*(P.length-1)|0;
      for(let s=Math.max(0,k-9);s<=k;s++){const a=1-(k-s)/10;c.beginPath();c.arc((P[s][0]+.5)*cw,(P[s][1]+.5)*ch,dp*(1.2+2.2*a),0,6.2832);c.fillStyle=`rgba(255,95,15,${(a*.9).toFixed(2)})`;c.fill()}}}});
  OF.forEach((o,i)=>{const [x,y]=pos(o);if(Math.hypot(x-HQ[0],(y-HQ[1])*1.3)>rev)return;
    const px=(x+.5)*cw,py=(y+.5)*ch,on=i===hot,pulse=RM?0:(t*.8+i*.13)%1,r=ch*(on?1.5:.9)*(i===0?1.3:1);
    c.beginPath();c.arc(px,py,r*(1.4+3*pulse)*(on?1.3:1),0,6.2832);c.strokeStyle=`rgba(255,95,15,${(.7*(1-pulse)).toFixed(2)})`;c.lineWidth=dp;c.stroke();
    c.beginPath();c.arc(px,py,r,0,6.2832);c.fillStyle='#FF5F0F';c.fill();
    if(on||innerWidth>640){c.font=`${Math.max(10*dp,Math.round(ch*1.05))}px ${MONO}`;c.fillStyle=on?'#fff':'rgba(255,255,255,.75)';
      c.textAlign=o.n==='London'?'right':'left';
      const dx=o.n==='London'?-r*2.2:r*2.2,dy=o.n==='Amsterdam'?-ch*1.9:o.n==='Berlin'?ch*.2:o.n==='Chengdu'?-ch*1.6:o.n==='London'?-ch*2:0;
      c.fillText(o.n.toUpperCase()+(on?'  '+tm(o.tz):''),px+dx,py+dy);c.textAlign='center'}});
}
function loop(n){raf=0;if(!vis)return;draw(n);if(!RM)raf=requestAnimationFrame(loop)}
new IntersectionObserver(es=>{vis=es[0].isIntersecting;if(vis&&!raf)raf=requestAnimationFrame(loop)},{rootMargin:'0px'}).observe(fig);
new ResizeObserver(()=>{size();if(t0||RM)draw()}).observe(fig);
if(FINE){fig.addEventListener('mousemove',e=>{const r=cv.getBoundingClientRect();mx=(e.clientX-r.left)/r.width*MW;my=(e.clientY-r.top)/r.height*MH;mk=1;
  let b=-1,bd=36;OF.forEach((o,i)=>{const [x,y]=pos(o),d=(x-mx)**2+((y-my)*1.6)**2;if(d<bd){bd=d;b=i}});cv.style.cursor=b>=0?'pointer':'default';setHot(b)});
  fig.addEventListener('mouseleave',()=>{mk=0;setHot(-1)});
  fig.addEventListener('click',()=>{if(hot>=0)cards[hot].scrollIntoView({behavior:RM?'auto':'smooth',block:'center'})})}
if(RM)draw();

/* ---- motion: Lenis + count-up + fade-ups ---- */
const boot=()=>{const g=window.gsap,ST=window.ScrollTrigger,L=window.Lenis;if(!g||!ST)return false;g.registerPlugin(ST);
  if(L&&!RM){const l=new L({lerp:.1});l.on('scroll',ST.update);g.ticker.add(t=>l.raf(t*1000));g.ticker.lagSmoothing(0)}
  if(RM)return true;
  g.from('.wwh-h .ww-w',{yPercent:110,duration:1.1,ease:'power4.out',stagger:.12});g.from('.wwh-p',{y:24,opacity:0,duration:.9,delay:.3,ease:'power3.out'});
  [['.wwo-c',.07],['.wwc-g li',.1],['.wwm-i',.08]].forEach(([s,st])=>ST.batch(s,{start:'top 88%',once:true,onEnter:b=>g.from(b,{y:36,opacity:0,duration:.8,stagger:st,ease:'power3.out',overwrite:true})}));
  $$('.wwn-v:not([data-plain])').forEach(e=>{const n=+e.dataset.n,o={v:0};e.textContent=0;ST.create({trigger:e,start:'top 90%',once:true,onEnter:()=>g.to(o,{v:n,duration:1.4,ease:'power2.out',onUpdate:()=>e.textContent=Math.round(o.v)})})});
  return true};
let tries=0;(function w(){if(!boot()&&tries++<50)setTimeout(w,100)})();
})();
