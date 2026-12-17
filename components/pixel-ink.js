/* Pixel ink: global hover effect. Any black & white image or video (CSS grayscale filter, or a "-bw" image file with a colour twin)
   turns to colour under the pointer, opening cell by cell from two ink drops. Loaded by <crowd-nav> so every page has it.
   Opt out with data-no-ink. Touch screens keep the black & white. */
(function(){
if(window.__pixelInk||!matchMedia('(hover:hover) and (pointer:fine)').matches)return;window.__pixelInk=1;
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches,T=1000;
const cache=new WeakMap();let cur=null,q=0,mx=0,my=0;
const gray=el=>/grayscale\((?!0[,)\s])/.test(getComputedStyle(el).filter||'');
const twin=el=>{const s=el.currentSrc||el.src||'';return el.tagName==='IMG'&&/-bw\.(jpe?g|png|webp)(\?|$)/i.test(s)?s.replace(/-bw(\.\w+)/i,'$1'):null};
function info(el){let i=cache.get(el);if(i)return i;i={twin:undefined,bad:false,loading:false};cache.set(el,i);return i}
function ok(el){
  if(el.closest('[data-no-ink],#cases .media'))return false;
  if(el.tagName==='IMG'&&!(el.complete&&el.naturalWidth))return false;
  if(el.tagName==='VIDEO'&&el.readyState<2)return false;
  const i=info(el);if(i.bad)return false;return gray(el)||!!twin(el)}
function colourSrc(el){/* what to draw: the element itself, or a loaded colour twin */
  const i=info(el);if(i.twin!==undefined)return i.twin;
  const t=twin(el);if(!t)return(i.twin=el);
  if(i.loading)return null;i.loading=true;const im=new Image();im.onload=()=>{i.twin=im;pick()};im.onerror=()=>{i.bad=true;i.twin=null};im.src=t;return null}
function start(el){
  const src=colourSrc(el);if(!src)return;
  const W=el.clientWidth,H=el.clientHeight;if(!W||!H)return;
  const cs=getComputedStyle(el),st={el,src,cv:null,done:false,orig:el.getAttribute('style')};
  if(RM){finish(st);return st}
  const d=Math.min(2,devicePixelRatio||1),cv=document.createElement('canvas');cv.className='pxink';cv.setAttribute('aria-hidden','true');cv.width=W*d;cv.height=H*d;
  Object.assign(cv.style,{position:'absolute',left:el.offsetLeft+'px',top:el.offsetTop+'px',width:W+'px',height:H+'px',pointerEvents:'none',borderRadius:cs.borderRadius,transform:cs.transform==='none'?'':cs.transform,transformOrigin:cs.transformOrigin,zIndex:cs.zIndex==='auto'?'':cs.zIndex});
  el.after(cv);st.cv=cv;const x=cv.getContext('2d');x.scale(d,d);
  const C=Math.max(14,Math.round(Math.min(W,H)/28)),cols=Math.ceil(W/C),rows=Math.ceil(H/C);
  const seeds=[[W*(.3+Math.random()*.4),H*(.3+Math.random()*.4)],[W*Math.random(),H*Math.random()]],maxD=Math.hypot(W,H)*.75,cells=[];
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const cx=c*C+C/2,cy=r*C+C/2,dd=Math.min(Math.hypot(cx-seeds[0][0],cy-seeds[0][1]),Math.hypot(cx-seeds[1][0],cy-seeds[1][1])*1.35);cells.push([c*C,r*C,Math.min(1,dd/maxD)*.78+Math.random()*.22])}
  const vid=el.tagName==='VIDEO',sw=vid?el.videoWidth:(src.naturalWidth||el.naturalWidth),sh=vid?el.videoHeight:(src.naturalHeight||el.naturalHeight);
  if(!sw||!sh){cv.remove();return}
  const sc=Math.max(W/sw,H/sh),dw=sw*sc,dh=sh*sc,op=(cs.objectPosition||'50% 50%').split(' ').map(v=>parseFloat(v)/100),ox=(W-dw)*(isNaN(op[0])?.5:op[0]),oy=(H-dh)*(isNaN(op[1])?.5:op[1]);
  const t0=performance.now();
  const draw=now=>{if(st.stop||!cv.isConnected)return;const p=Math.min(1,(now-t0)/T),e=p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;x.clearRect(0,0,W,H);
    for(const[cx,cy,th]of cells){const a=Math.min(1,Math.max(0,(e*1.18-th)/.16));if(a<=0)continue;x.globalAlpha=a;x.save();x.beginPath();x.rect(cx,cy,C+.5,C+.5);x.clip();x.drawImage(vid?el:src,ox,oy,dw,dh);x.restore()}
    if(p<1)requestAnimationFrame(draw);else finish(st)};
  requestAnimationFrame(draw);return st}
function finish(st){/* settle on real colour: swap source if it is a twin, drop the filter, then remove the canvas a frame later */
  if(st.done)return;st.done=true;const el=st.el;
  if(st.src!==el&&st.src.src&&el.tagName==='IMG'){st.bw=el.currentSrc||el.src;el.dataset.pxbw=st.bw;el.src=st.src.src}
  el.style.transition='none';el.style.setProperty('filter','none','important');void el.offsetWidth;
  requestAnimationFrame(()=>requestAnimationFrame(()=>{st.cv&&st.cv.remove();el.style.transition=''}))}
function stop(st){/* pointer left: back to black & white */
  if(!st)return;st.stop=true;st.cv&&st.cv.remove();const el=st.el;
  el.style.removeProperty('filter');if(el.dataset.pxbw){el.src=el.dataset.pxbw;delete el.dataset.pxbw}
  if(!el.getAttribute('style'))el.removeAttribute('style')}
function pick(){
  q=0;let hit=null;
  for(const el of document.elementsFromPoint(mx,my)){if((el.tagName==='IMG'||el.tagName==='VIDEO')&&ok(el)){hit=el;break}if(el.matches&&el.matches('[data-no-ink]'))break}
  if(!hit){/* media with pointer-events:none (hero film, carousel cards): hit-test by geometry */
    for(const el of document.querySelectorAll('img,video')){const r=el.getBoundingClientRect();if(mx<r.left||mx>r.right||my<r.top||my>r.bottom||!r.width)continue;
      if(+getComputedStyle(el).opacity<.2||!ok(el))continue;hit=el;break}}
  if(cur&&cur.el===hit)return;
  if(cur){stop(cur);cur=null}
  if(hit)cur=start(hit)||null}
addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY;if(!q)q=requestAnimationFrame(pick)},{passive:true});
document.addEventListener('pointerleave',()=>{if(cur){stop(cur);cur=null}});
addEventListener('scroll',()=>{if(!q)q=requestAnimationFrame(pick)},{passive:true});
})();
