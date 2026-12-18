/* Worldwide page. (1) ASCII dot world map with pulsing office dots linked to the cards, (2) number count-up, (3) fade-ups. Max 3 motion ideas. */
(()=>{
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches,FINE=matchMedia('(hover:hover) and (pointer:fine)').matches;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const MAPB64='AAAAAAA3/3///+AAAABwAABgAAAAAAAAAAACed8f///wAB+AAAAAB8AAAAAAAAAAAwBn4////4AAYAAAAAAGAAAAAAAAAAAbm/wA///wAAAAADgAf/4APQAAAAAADw2z4AP//wAAAAAEAD//+YDAAAAAAAH/zn+AP//gAAAAAMD////8H4AAAP/w+f/x3wP//AAAH4AAHf//////0cf///////////////gANgAwAAAAAAAAh///////////////ABwABAAAAAAAAAEf/////934D8AeAB+////////////+Af/////wkYB4AAAH7/////////////Af9////gHgAQAAAP7///////////HwADgH///gP0AAAAEF5/////////+EYAADgB///4H+AAAAGCz/////////4A8AAIAA////n/gAAAOCD/////////wB4AAAABf///v/wAAAfP//////////+AwAAAAAP/////wAAAH///////////9AgAAAAAP////yYAAAB///////////9AAAAAAAB////48AAAD///////////8AAAAAAAD/////AAAAB//7fH//////4AAAAAAAD////kAAAAB9Pwef//////zgAAAAAAD////gAAAAfj3xHP/////+DAAAAAAAD///+AAAAAfCff/v/////eCAAAAAAAD///8AAAAAfADf/H////+MCAAAAAAAB///8AAAAAG+RP///////mMAAAAAAAB///8AAAAAH+Ai///////E4AAAAAAAAf//wAAAAAf/gB///////BgAAAAAAAAP//gAAAAAf/z3///////gAAAAAAAAAL/owAAAAAf////f/////gAAAAAAAAAN+AwAAAAB///+/v/////AAAAAAAAAAB+AQAAAAD///+/3/////AAAAAAAAAAA+AAAAAAD////f+H///+gAAAAAAAAAAeBYAAAAH////f/D/7/4AAAAAAAAAAAfMHgAAAD////v+A/j+AAAAAAAAAAAAP8F4AAAD////n8A/B+ggAAAAAAAAAAD8AAAAAD////nwAeBfAgAAAAAAAAAAAPAAAAAH/////gAcAfAgAAAAAAAAAAADAAAAAH////8AAcAfgoAAAAAAAAAAABDzAAAD////9wAMAXBYAAAAAAAAAAAA7/AAAB/////gAMASAIAAAAAAAAAAAAX/gAAA/////gACAAAIAAAAAAAAAAAAH/8AAAfP///AAABoHAAAAAAAAAAAAAH/8AAAAB///AAAA8OAAAAAAAAAAAAAP/+AAAAB//8AAAAceIAAAAAAAAAAAAP//AAAAD//4AAAAM+AAAAAAAAAAAAAf//wAAAD//wAAAAMdgsAAAAAAAAAAAf//+AAAB//wAAAAGAg/CAAAAAAAAAAf///AAAA//gAAAADAAHtAAAAAAAAAAP///gAAA//wAAAAB4AHwgAAAAAAAAAP///AAAA//wAAAAABIAYIAAAAAAAAAH//+AAAAf/wAAAAAAAgAAAAAAAAAAAH//+AAAA//wgAAAAABxAAAAAAAAAAAD//+AAAA//xgAAAAAPxgBA//////////////////////////////AAAAAAAAAf/8AAAA//DgAAAAAf/gAAAAAAAAAAAf/8AAAA/+DAAAAAD//wCAAAAAAAAAAf/4AAAAf/HAAAAAH//4BAAAAAAAAAAf/gAAAAf/DAAAAAH//8AAAAAAAAAAA//AAAAAf8AAAAAAP//+AAAAAAAAAAA//AAAAAP8AAAAAAH//+AAAAAAAAAAA/+AAAAAP4AAAAAAH//+AAAAAAAAAAA/8AAAAAH4AAAAAAD//8AAAAAAAAAAA/8AAAAAHwAAAAAADwf8AAAAAAAAAAA/gAAAAAAAAAAAAACAP4AIAAAAAAAAB/wAAAAAAAAAAAAAAAD4AEAAAAAAAAB/AAAAAAAAAAAAAAAAAAAGAAAAAAAAB+AAAAAAAAAAAAAAAAAgAMAAAAAAAAB8AAAAAAAAAAAAAAAAAwAYAAAAAAAAB4AAAAAAAAAAAAAAAAAAAwAAAAAAAADwAAAAAAAAAAAAAAAAAABgAAAAAAAAD4AAAAAAAAAAAAAAAAAAAAAAAAAAAADwAAAAAAAAAAAAAAAAAAAAAAAAAAAADxgAAAAAAAAAAAAAAAAAAAAAAAAAAABwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';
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
let hot=-1;const setHot=i=>{if(i===hot)return;hot=i;cards.forEach((c,k)=>c.classList.toggle('on',k===i));draw()};
cards.forEach((c,i)=>{c.addEventListener('mouseenter',()=>setHot(i));c.addEventListener('mouseleave',()=>setHot(-1));c.addEventListener('focusin',()=>setHot(i));c.addEventListener('focusout',()=>setHot(-1))});

/* ---- markets accordion ---- */
const ml=$('#wwmk');
ml.innerHTML=MK.map((m,i)=>`<li class="wwm-i${i===0?' on':''}"><button class="wwm-b" aria-expanded="${i===0}" aria-controls="wwp${i}" id="wwb${i}"><span class="wwm-no">0${i+1}</span><span class="wwm-t d">${m.n}</span><span class="wwm-pm">${ico.pm}</span></button>
<div class="wwm-p" id="wwp${i}" role="region" aria-labelledby="wwb${i}"><div class="wwm-pi"><p>${m.d}</p><p>Offices: <span class="wwm-of">${m.o.join(', ')}</span></p></div></div></li>`).join('');
$$('.wwm-b',ml).forEach(b=>b.addEventListener('click',()=>{const li=b.parentElement,open=!li.classList.contains('on');
 $$('.wwm-i',ml).forEach(x=>{x.classList.remove('on');$('.wwm-b',x).setAttribute('aria-expanded','false')});
 if(open){li.classList.add('on');b.setAttribute('aria-expanded','true')}}));

/* ---- map ---- */
const fig=$('#wwmap'),cv=$('canvas',fig),ctx=cv.getContext('2d');
const LAT0=82,LAT1=-58;
const pos=o=>[(o.lo+180)/360*MW,(LAT0-o.la)/(LAT0-LAT1)*MH];
let W=0,H=0,dp=1,vis=false,raf=0,t0=performance.now();
const size=()=>{dp=Math.min(devicePixelRatio||1,2);W=Math.round(fig.clientWidth*dp);H=Math.round(fig.clientHeight*dp);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}};
function draw(now=performance.now()){
  if(!W)size();const c=ctx,cw=W/MW,ch=H/MH,t=(now-t0)/1000;c.clearRect(0,0,W,H);
  c.font=`${Math.max(8,Math.round(ch*.95))}px ${MONO}`;c.textAlign='center';c.textBaseline='middle';
  const sweep=RM?-9:((t*14)%(MW+60))-30;
  for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){if(!LAND[y*MW+x])continue;const d=Math.abs(x-sweep),k=Math.max(0,1-d/18);
    c.fillStyle=`rgba(${150+90*k|0},${158+40*k|0},${165-40*k|0},${(.5+.45*k).toFixed(2)})`;c.fillText(k>.55?'+':'.',(x+.5)*cw,(y+.5)*ch)}
  OF.forEach((o,i)=>{const [x,y]=pos(o),px=(x+.5)*cw,py=(y+.5)*ch,on=i===hot,pulse=RM?0:(Math.sin(t*2.4+i)+1)/2,r=ch*(on?1.5:.9);
    c.beginPath();c.arc(px,py,r*(1.8+1.6*pulse)*(on?1.4:1),0,6.2832);c.strokeStyle=`rgba(255,95,15,${(.55-.4*pulse).toFixed(2)})`;c.lineWidth=dp;c.stroke();
    c.beginPath();c.arc(px,py,r,0,6.2832);c.fillStyle='#FF5F0F';c.fill();
    if(on||innerWidth>640){c.font=`${Math.max(10*dp,Math.round(ch*1.05))}px ${MONO}`;c.fillStyle=on?'#fff':'rgba(255,255,255,.7)';
      const left=o.lo>100||o.n==='Dubai'?0:0;c.textAlign=o.lo<-100?'left':(o.n==='London'?'right':'left');
      const dx=o.lo<-100?r*2.2:(o.n==='London'?-r*2.2:r*2.2),dy=o.n==='Amsterdam'?-ch*1.9:(o.n==='Berlin'?ch*0.2:o.n==='Chengdu'?-ch*1.6:0);
      if(o.n!=='London'||true)c.fillText(o.n.toUpperCase(),px+dx,py+dy+(o.n==='London'?-ch*2:0));c.textAlign='center'}});
}
function loop(n){raf=0;if(!vis)return;draw(n);if(!RM)raf=requestAnimationFrame(loop)}
new IntersectionObserver(es=>{vis=es[0].isIntersecting;if(vis&&!raf)raf=requestAnimationFrame(loop)},{rootMargin:'10%'}).observe(fig);
new ResizeObserver(()=>{size();draw()}).observe(fig);
if(FINE){fig.addEventListener('mousemove',e=>{const r=cv.getBoundingClientRect(),mx=(e.clientX-r.left)/r.width*MW,my=(e.clientY-r.top)/r.height*MH;
  let b=-1,bd=36;OF.forEach((o,i)=>{const [x,y]=pos(o),d=(x-mx)**2+((y-my)*1.6)**2;if(d<bd){bd=d;b=i}});cv.style.cursor=b>=0?'pointer':'default';setHot(b)});
  fig.addEventListener('mouseleave',()=>setHot(-1));
  fig.addEventListener('click',()=>{if(hot>=0)cards[hot].scrollIntoView({behavior:RM?'auto':'smooth',block:'center'})})}
draw();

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
