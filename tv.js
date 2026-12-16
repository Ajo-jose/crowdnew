/* v3 — "Everyone is talking": a pile of old CRTs in a dark room, all blaring noise.
   Hero: the room is dark and the TVs are off. Scrolling into the second fold, the hero tiles fly into the
   screens and each set clicks on. The screens hiss with static and flash fragments of ads.
   At "Relevance is." every screen sinks to a dim hiss except one, which turns CROWD orange.
   Wet floor reflection, screen glow, desktop only. Smooth scroll via Lenis. */
import * as THREE from 'three';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import Lenis from 'lenis';
(()=>{
const DESK=matchMedia('(min-width: 992px)'),RM=matchMedia('(prefers-reduced-motion: reduce)').matches,FINE=matchMedia('(pointer: fine)').matches;

/* ---------- butter-smooth scroll (desktop pointer only) ---------- */
if(FINE&&!RM){const lenis=new Lenis({lerp:.085,wheelMultiplier:.9,smoothWheel:true});window.__lenis=lenis;
  const raf=t=>{lenis.raf(t);requestAnimationFrame(raf)};requestAnimationFrame(raf);
  /* no resting halfway: when the scroll settles inside the hand-off, glide to whichever end is nearer */
  let idle=0,snapping=false;
  const zones=()=>{const h=document.getElementById('hero'),n=document.getElementById('noise'),br=document.getElementById('bridge');if(!h||!n||!DESK.matches)return[];const H=innerHeight,nt=n.offsetTop,ne=nt+n.offsetHeight-H;
    const z=[{a:h.offsetTop,b:nt,k:.3}];if(br)z.push({a:nt+.78*(ne-nt),b:br.offsetTop,k:.4});return z};
  lenis.on('scroll',()=>{clearTimeout(idle);if(snapping||window.__nosnap)return;idle=setTimeout(()=>{const y=lenis.scroll,z=zones().find(q=>y>q.a+4&&y<q.b-4);if(!z)return;
    const to=(y-z.a)/(z.b-z.a)<z.k?z.a:z.b;snapping=true;lenis.scrollTo(to,{duration:1.1,easing:t=>1-Math.pow(1-t,3),onComplete:()=>{snapping=false}})},140)});
  document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;const el=document.querySelector(a.getAttribute('href'));if(el){e.preventDefault();lenis.scrollTo(el,{duration:1.4})}},true)}

if(!window.PW)return;
const base=document.querySelector('base')?.href||location.href,A=new URL('a/',base).href;
const ICON=new Path2D('__ICON__');
const load=src=>new Promise(r=>{const i=new Image();i.crossOrigin='anonymous';i.onload=()=>r(i);i.onerror=()=>r(null);i.src=A+src});
const rng=s=>()=>(s=(s*16807)%2147483647)/2147483647;

/* ---------- what flashes on the screens: ad fragments (no faces) ---------- */
const CLIPS=['t-megaphone-bw','t-billboard-bw','t-pizza-bw','t-head-bw','s1-bw','s2-bw','s4-bw','s5-bw','s6-bw','s8-bw','case-sumsub-2','case-premier-2','t-voice-bw','case-costa-app'];
const AC=4,AR=4,CW=320,CH=240;
async function atlas(){const cv=document.createElement('canvas');cv.width=AC*CW;cv.height=AR*CH;const x=cv.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,cv.width,cv.height);
  const ims=await Promise.all(CLIPS.map(n=>load(n+'.jpg')));
  ims.forEach((im,k)=>{if(!im)return;const ox=(k%AC)*CW,oy=Math.floor(k/AC)*CH,s=Math.max(CW/im.width,CH/im.height);x.drawImage(im,ox+(CW-im.width*s)/2,oy+(CH-im.height*s)/2,im.width*s,im.height*s)});
  /* two type cards */
  const card=(k,bg,fg,t)=>{const ox=(k%AC)*CW,oy=Math.floor(k/AC)*CH;x.fillStyle=bg;x.fillRect(ox,oy,CW,CH);x.fillStyle=fg;x.font='900 74px "Helvetica Neue",Arial,sans-serif';x.textAlign='center';x.fillText(t,ox+CW/2,oy+CH/2+26);x.textAlign='left'};
  card(14,'#111','#eee','BUY NOW');card(15,'#ddd','#111','SALE');
  const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;return t}
function logoTex(){const cv=document.createElement('canvas');cv.width=512;cv.height=384;const x=cv.getContext('2d');x.fillStyle='#FF5C0A';x.fillRect(0,0,512,384);
  x.save();x.translate(256,184);x.scale(2.6,2.6);x.translate(-93.2,-29.5);x.fillStyle='#141414';x.fill(ICON);x.restore();
  const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;return t}

/* ---------- CRT screen ---------- */
const SVS=`varying vec2 vUv;uniform float uBulge;void main(){vUv=uv;vec3 p=position;vec2 c=uv-.5;p.z+=(1.-dot(c,c)*3.2)*uBulge;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`;
const SFS=`
uniform sampler2D uAtlas,uLogo;uniform float uT,uOn,uDim,uSel,uSeed,uImg,uAsp,uPx,uHot,uCh;varying vec2 vUv;
float rbox(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){
  vec2 c=vUv-.5;vec2 uv=.5+c*(1.+dot(c,c)*.18);                       /* barrel */
  /* the tube face: rounded corners, a dark edge where the glass curves away */
  vec2 pc=c*vec2(uAsp,1.);float sd=rbox(pc,vec2(uAsp*.5,.5)-.004,.11);
  float tube=1.-smoothstep(-.004,.0,sd),edge=smoothstep(-.09,-.0,sd);
  vec3 dead=vec3(.018,.02,.022)*(1.-edge*.6)+vec3(.03)*smoothstep(.3,-.1,c.y)*(1.-edge);
  if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.||tube<.01){gl_FragColor=vec4(dead*tube,1);return;}
  float t=uT;
  /* power-on: a bright line opening into the picture */
  float on=uOn;float lineH=clamp(on*1.6,0.,1.);if(abs(uv.y-.5)>lineH*.5+.002){gl_FragColor=vec4(dead*tube,1);return;}
  float flash=smoothstep(.0,.25,on)*(1.-smoothstep(.25,.6,on));
  /* static */
  vec2 g=floor(uv*vec2(220.,165.));float fr=floor(t*24.);
  float n=h(g+fr*vec2(13.1,7.7)+uSeed*91.);n=n*n*.9+.1;
  float roll=smoothstep(.0,.06,fract(uv.y*(.7+uHot*1.3)-t*(.23+uHot*1.6)+uSeed))*(.18+uHot*.35)+.82-uHot*.35;
  /* ad fragments cut in now and then */
  float slot=floor(t*(1.6+uSeed*1.2)+uSeed*7.)+uCh*17.,show=max(step(.52,h(vec2(slot,uSeed*31.))),step(.35,uHot))*uImg;
  float k=floor(h(vec2(slot*1.7,uSeed))*16.);vec2 cell=vec2(mod(k,4.),floor(k/4.));
  vec2 iu=(cell+vec2(uv.x,1.-uv.y))/4.;iu.y=1.-iu.y;
  float jitter=(h(vec2(floor(uv.y*60.),fr))-.5)*(.012*step(.85,h(vec2(fr,uSeed)))+uHot*.07);
  vec3 img=vec3(texture2D(uAtlas,iu+vec2(jitter,0.)).r,texture2D(uAtlas,iu).g,texture2D(uAtlas,iu-vec2(jitter,0.)).b);
  vec3 col=mix(vec3(n)*.92,img*1.1+n*.12,show);col=mix(col,vec3(n)*1.15,uHot*.45*step(.5,h(vec2(fr*1.3,uSeed+uCh))));
  /* the chosen one */
  vec3 lg=texture2D(uLogo,uv).rgb;col=mix(col,lg+n*.05,uSel);
  float scan=.82+.18*sin(uv.y*165.*3.14159);
  float flick=.88+.12*h(vec2(fr*3.1,uSeed))+.06*sin(t*61.+uSeed*9.);
  col*=scan*roll*flick*mix(1.,uDim,1.-uSel);
  col+=flash*1.2;
  float vig=smoothstep(.85,.25,length(c*vec2(1.,1.15)));col*=.55+.45*vig;
  /* white-hot centre, slightly blue static */
  col*=vec3(.92,.97,1.06)*(1.-uSel)+vec3(1.)*uSel;
  /* phosphor stripes (only visible close up) and the curved-glass falloff */
  float m=mod(gl_FragCoord.x,3.);vec3 mask=vec3(m<1.?1.:.78,m>=1.&&m<2.?1.:.78,m>=2.?1.:.78);col*=mix(vec3(1.),mask,.35);
  col*=1.-edge*.75;col=mix(dead,col*1.02,smoothstep(0.,.05,on));
  gl_FragColor=vec4(col*tube,1.);
}`;
const GLV=`varying vec2 vUv;varying vec3 vN,vV;void main(){vUv=uv;vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`;
const GLF=`uniform float uAsp,uSeed,uLit;varying vec2 vUv;varying vec3 vN,vV;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float rbox(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
void main(){vec2 c=vUv-.5;vec2 pc=c*vec2(uAsp,1.);float sd=rbox(pc,vec2(uAsp*.5,.5)-.004,.11);if(sd>0.)discard;
  /* soft window glare across the curved glass, a rim of light at the edge, fine dust */
  float gl=exp(-pow((c.x*.8+c.y-.18+uSeed*.1)*5.,2.))*.09+exp(-pow((c.x*.8+c.y+.32)*9.,2.))*.035;
  float rim=smoothstep(-.06,0.,sd)*.12;float dust=step(.997,h(floor(vUv*vec2(260.*uAsp,260.))+uSeed*13.))*.25;
  float a=(gl*(.6+.4*smoothstep(.4,-.5,c.y))+rim+dust)*(.35+.65*uLit);gl_FragColor=vec4(vec3(.85,.9,1.)*a,a);}`;
const GFS=`uniform float uI;uniform vec3 uC;varying vec2 vUv;void main(){vec2 c=vUv-.5;float d=length(c*vec2(1.,1.25));float a=exp(-d*d*9.)*uI;gl_FragColor=vec4(uC*a,a);}`;
const GVS=`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;

let PO=null,b3home=null,comp,bloom,R,scene,cam,canvas,D=1,floorY=0,tvs=[],key,front,frontO,backWall,wallGlow,floorM,wet,ready=false,atl,logo;
/* ---------- cases: three kinds of set, built from real parts ---------- */
function canvasTex(w,h,draw,srgb=true){const cv=document.createElement('canvas');cv.width=w;cv.height=h;draw(cv.getContext('2d'),w,h);const t=new THREE.CanvasTexture(cv);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
const grain=canvasTex(256,256,(x,w,h)=>{const d=x.createImageData(w,h);for(let i=0;i<d.data.length;i+=4){const v=128+(Math.random()-.5)*26;d.data[i]=d.data[i+1]=128+(Math.random()-.5)*20;d.data[i+2]=255;d.data[i+3]=255}x.putImageData(d,0,0)},false);
grain.wrapS=grain.wrapT=THREE.RepeatWrapping;grain.repeat.set(3,3);
const wood=canvasTex(512,512,(x,w,h)=>{x.fillStyle='#3a2416';x.fillRect(0,0,w,h);const r=rng(5);for(let k=0;k<260;k++){const y=r()*h,a=.05+r()*.18;x.strokeStyle=r()<.5?`rgba(20,10,4,${a})`:`rgba(120,74,40,${a*.7})`;x.lineWidth=.5+r()*2.5;x.beginPath();x.moveTo(0,y);for(let X=0;X<=w;X+=16)x.lineTo(X,y+Math.sin(X*.01+k)*6*r()+(r()-.5)*1.5);x.stroke()}});
const PLASTIC=(col,rough)=>new THREE.MeshStandardMaterial({color:col,roughness:rough,metalness:0,normalMap:grain,normalScale:new THREE.Vector2(.12,.12),envMapIntensity:.35});
const BODY={black:PLASTIC(0x151516,.42),grey:PLASTIC(0x2c2b2a,.5),beige:PLASTIC(0x6f6a61,.55),wood:new THREE.MeshStandardMaterial({map:wood,roughness:.6,envMapIntensity:.25})};
const bezelM=PLASTIC(0x0c0c0d,.32),knobM=new THREE.MeshStandardMaterial({color:0x1a1a1a,roughness:.3,metalness:.4,envMapIntensity:.6}),chromeM=new THREE.MeshStandardMaterial({color:0x9a9a9a,roughness:.18,metalness:1,envMapIntensity:.9});
/* front panel artwork: speaker slots, labels, a standby LED */
const PANELS={};function panelTex(kind){if(PANELS[kind])return PANELS[kind];const pal={black:['#151516','#060606','#2a2a2a'],grey:['#3c3b39','#151515','#5a5955'],beige:['#9a948a','#4a463f','#b8b2a6'],wood:['#121212','#050505','#2b2b2b']}[kind];
  return PANELS[kind]=canvasTex(256,512,(x,w,h)=>{x.fillStyle=pal[0];x.fillRect(0,0,w,h);
    x.fillStyle=pal[1];for(let i=0;i<22;i++){x.beginPath();x.roundRect(40,h*.5+i*10,w-80,4,2);x.fill()}
    x.fillStyle=pal[2];for(let i=0;i<22;i++)x.fillRect(40,h*.5+i*10+4,w-80,1);
    x.fillStyle=pal[2];x.font='600 15px Arial';x.textAlign='center';x.fillText('VOLUME',w/2,h*.155);x.fillText('CHANNEL',w/2,h*.355);
    x.fillStyle='#c2290c';x.beginPath();x.arc(w*.5,h*.94,4,0,7);x.fill()})}
function rr(sh,x0,y0,w,h,r){sh.moveTo(x0+r,y0);sh.lineTo(x0+w-r,y0);sh.quadraticCurveTo(x0+w,y0,x0+w,y0+r);sh.lineTo(x0+w,y0+h-r);sh.quadraticCurveTo(x0+w,y0+h,x0+w-r,y0+h);sh.lineTo(x0+r,y0+h);sh.quadraticCurveTo(x0,y0+h,x0,y0+h-r);sh.lineTo(x0,y0+r);sh.quadraticCurveTo(x0,y0,x0+r,y0);return sh}
function knob(r,len){const g=new THREE.Group(),k=new THREE.Mesh(new THREE.CylinderGeometry(r,r*1.08,len,28),knobM);k.rotation.x=Math.PI/2;g.add(k);
  const cap=new THREE.Mesh(new THREE.CylinderGeometry(r*.78,r*.78,len*.08,24),chromeM);cap.rotation.x=Math.PI/2;cap.position.z=len*.5;g.add(cap);
  const tick=new THREE.Mesh(new THREE.BoxGeometry(r*.12,r*.7,len*.1),new THREE.MeshBasicMaterial({color:0xdddddd}));tick.position.set(0,r*.35,len*.52);g.add(tick);return g}

let push=0,selR=null;
/* the cursor: eased position, and which set it is over */
const MP={x:0,y:0,ex:0,ey:0,px:-1e4,py:-1e4,live:false},HOVER=matchMedia('(hover:hover) and (pointer:fine)');
addEventListener('pointermove',e=>{if(!HOVER.matches)return;MP.live=true;MP.px=e.clientX;MP.py=e.clientY;MP.x=e.clientX/innerWidth*2-1;MP.y=e.clientY/innerHeight*2-1},{passive:true});
document.addEventListener('pointerleave',()=>{MP.live=false;MP.x=MP.y=0;MP.px=MP.py=-1e4});
let curL=null,hovTv=null;
/* the sideways move is spread over the end of slide 2 and the first half of the scroll into the ribbons */
const panAt=(y,H,nt,ne)=>sst(nt+.8*(ne-nt),ne+H*.85,y);
function portal(y,H,W,nt,ne){if(!PO)return;const b3=document.getElementById('b3d'),br=document.getElementById('bridge');if(!b3||!br)return;if(!b3home)b3home=b3.parentNode;
  const p=Math.min(1,Math.max(0,(y-nt)/Math.max(1,ne-nt))),pan=panAt(y,H,nt,ne),bt=br.getBoundingClientRect().top;
  const live=DESK.matches&&!RM&&pan>0&&bt>0;window.__portalOn=!!live;window.__pg=1;
  if(!live){if(b3.parentNode!==b3home)b3home.insertBefore(b3,b3home.firstChild);PO.style.visibility='hidden';PO.style.transform='';return}
  if(b3.parentNode!==PO)PO.appendChild(b3);
  const e=pan*pan*(3-2*pan);PO.style.visibility='visible';PO.style.opacity='1';PO.style.clipPath='none';PO.style.background='#111';
  PO.style.transform=`translate3d(${((1-e)*W).toFixed(1)}px,0,0)`}
const ROWS=[[4,1],[4,.96],[3,.94],[3,.86],[1,.9]];
function buildStack(){tvs.forEach(t=>scene.remove(t.g));tvs=[];const W=innerWidth,H=innerHeight,r=rng(41),base=Math.min(W*.088,H*.17),cx0=W*.74,sel=6;let y=floorY,id=0;
  const KINDS=['black','grey','beige','wood','black','grey'];
  ROWS.forEach(([n,sc],row)=>{const w0=base*1.18*sc,h0=base*sc,gap=base*.02;const tot=n*w0+(n-1)*gap;let x=cx0-tot/2+(row%2?base*.12:-base*.06);
    for(let k=0;k<n;k++){const w=w0*(.9+r()*.18),h=h0*(.9+r()*.14),d=h*1.0,kind=KINDS[Math.floor(r()*KINDS.length)],side=r()<.62;
      const g=new THREE.Group(),fz=d/2;
      g.add(new THREE.Mesh(new RoundedBoxGeometry(w,h,d,4,Math.min(w,h)*.06),BODY[kind]));
      /* screen opening: side-panel sets put controls on the right, the rest underneath */
      const sw=side?w*.7:w*.8,sh=side?h*.74:h*.66,sx=side?-w*.12:0,sy=side?0:h*.1,bz=h*.035,lip=h*.05;
      /* front face artwork */
      const pw=side?w*.2:w*.86,ph=side?h*.82:h*.18,px=side?w*.36:0,py=side?0:-h*.36;
      const pm=new THREE.Mesh(new THREE.PlaneGeometry(pw,ph),new THREE.MeshStandardMaterial({map:panelTex(kind),roughness:.55,envMapIntensity:.3}));
      if(!side){pm.material.map=panelTex(kind).clone();pm.material.map.rotation=Math.PI/2;pm.material.map.center.set(.5,.5);pm.material.map.needsUpdate=true}
      pm.position.set(px,py,fz+.4);g.add(pm);
      /* the bezel: a real moulded frame with a chamfer that catches the light */
      const outer=rr(new THREE.Shape(),-sw/2-lip,-sh/2-lip,sw+lip*2,sh+lip*2,lip*1.4),hole=rr(new THREE.Path(),-sw/2,-sh/2,sw,sh,sh*.11);outer.holes.push(hole);
      const bg=new THREE.ExtrudeGeometry(outer,{depth:bz,bevelEnabled:true,bevelThickness:bz*.6,bevelSize:lip*.28,bevelSegments:3,curveSegments:10});
      const bm=new THREE.Mesh(bg,kind==='beige'?BODY.beige:bezelM);bm.position.set(sx,sy,fz);g.add(bm);
      /* knobs and buttons */
      if(side){g.add(Object.assign(knob(h*.07,h*.07),{}));const k1=g.children[g.children.length-1];k1.position.set(px,h*.24,fz);k1.rotation.z=r()*6;
        const k2=knob(h*.06,h*.06);k2.position.set(px,h*.06,fz);k2.rotation.z=r()*6;g.add(k2)}
      else for(let b=0;b<4;b++){const bt=new THREE.Mesh(new RoundedBoxGeometry(w*.06,h*.05,h*.04,2,h*.01),knobM);bt.position.set(w*.18+b*w*.075,py,fz+h*.01);g.add(bt)}
      /* the tube */
      const sm=new THREE.ShaderMaterial({vertexShader:SVS,fragmentShader:SFS,uniforms:{uAtlas:{value:atl},uLogo:{value:logo},uT:{value:0},uOn:{value:0},uDim:{value:1},uSel:{value:0},uSeed:{value:r()},uImg:{value:1},uHot:{value:0},uCh:{value:0},uBulge:{value:sh*.04},uAsp:{value:sw/sh},uPx:{value:1}}});
      const scr=new THREE.Mesh(new THREE.PlaneGeometry(sw*1.01,sh*1.01,20,14),sm);scr.position.set(sx,sy,fz+bz*.4);g.add(scr);
      const glass=new THREE.Mesh(new THREE.PlaneGeometry(sw*1.01,sh*1.01,20,14),new THREE.ShaderMaterial({vertexShader:SVS.replace('varying vec2 vUv;','varying vec2 vUv;'),fragmentShader:GLF,vertexShader:GLV,uniforms:{uAsp:{value:sw/sh},uSeed:{value:r()},uLit:{value:.2}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));
      glass.position.set(sx,sy,fz+bz*.4+sh*.045);g.add(glass);
      /* antenna on the top set */
      if(row===ROWS.length-1){for(const s2 of[-1,1]){const ant=new THREE.Mesh(new THREE.CylinderGeometry(h*.008,h*.012,h*1.1,8),chromeM);ant.position.set(s2*w*.12,h*.5+h*.48,-d*.1);ant.rotation.z=-s2*.42;g.add(ant)}
        const hub=new THREE.Mesh(new THREE.SphereGeometry(h*.06,16,10),knobM);hub.position.set(0,h*.52,-d*.1);g.add(hub)}
      const gm=new THREE.ShaderMaterial({vertexShader:GVS,fragmentShader:GFS,uniforms:{uI:{value:0},uC:{value:new THREE.Color(.78,.86,1)}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});
      const glow=new THREE.Mesh(new THREE.PlaneGeometry(sw*2.6,sh*2.6),gm);glow.position.set(sx,sy,fz+bz+8);glow.renderOrder=5;g.add(glow);
      g.traverse(o=>{if(o.isMesh&&o!==glow&&o!==glass){o.castShadow=false;o.receiveShadow=false}});
      const yaw=(r()-.5)*.3,pitch=(r()-.5)*.05;g.rotation.set(pitch,yaw,(r()-.5)*.025);
      const z=-d*.6-row*6+(r()-.5)*30;g.position.set(x+w/2-W/2,y+h/2,z);scene.add(g);
      tvs.push({g,sm,gm,glass,w,h,d,sw,sh,scr,id,on:0,order:r()*.6+row*.08,sel:id===sel});x+=w+gap;id++}
    y+=h0+base*.005});
}
async function init(){
  /* the portal: a fixed window onto the next section, cut to the orange screen and opened to full frame */
  PO=document.createElement('div');PO.id='portal';PO.setAttribute('aria-hidden','true');PO.style.cssText='position:fixed;inset:0;z-index:5;pointer-events:none;visibility:hidden;background:#111;will-change:clip-path';document.body.appendChild(PO);
  canvas=document.createElement('canvas');canvas.id='pwall';canvas.setAttribute('aria-hidden','true');document.body.insertBefore(canvas,document.getElementById('tiles'));
  R=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});R.setClearColor(0x050505,1);R.outputColorSpace=THREE.SRGBColorSpace;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.1;
  scene=new THREE.Scene();{const pm=new THREE.PMREMGenerator(R);scene.environment=pm.fromScene(new RoomEnvironment(),.04).texture;scene.environmentIntensity=.14}scene.fog=new THREE.Fog(0x050505,1,1);cam=new THREE.PerspectiveCamera(28,1,10,20000);
  [atl,logo]=await Promise.all([atlas(),Promise.resolve(logoTex())]);
  scene.add(new THREE.HemisphereLight(0x8ea0b8,0x0a0a0a,.05));
  key=new THREE.DirectionalLight(0xdfe8ff,.25);scene.add(key,key.target);
  front=new THREE.PointLight(0xcfe0ff,0,0,1.25);scene.add(front);
  frontO=new THREE.PointLight(0xff5c0a,0,0,1.3);scene.add(frontO);
  curL=new THREE.PointLight(0xfff1de,0,0,1.6);scene.add(curL);
  /* back wall catches the glow of the screens */
  backWall=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshStandardMaterial({color:0x121212,roughness:.92}));scene.add(backWall);
  comp=new EffectComposer(R);comp.addPass(new RenderPass(scene,cam));bloom=new UnrealBloomPass(new THREE.Vector2(256,256),.22,.45,.86);comp.addPass(bloom);comp.addPass(new OutputPass());
  size();ready=true;last=performance.now();requestAnimationFrame(tick)}
function size(){const w=innerWidth,h=innerHeight,dpr=Math.min(1.75,devicePixelRatio||1);R.setPixelRatio(dpr);R.setSize(w,h,false);if(comp){comp.setPixelRatio(dpr);comp.setSize(w,h)}
  cam.aspect=w/h;D=h/2/Math.tan(THREE.MathUtils.degToRad(cam.fov/2));cam.near=D*.05;cam.far=D*5;cam.updateProjectionMatrix();scene.fog.near=D*1.2;scene.fog.far=D*3.2;
  floorY=h/2-PW.box().floor;
  backWall.scale.set(w*4,h*3,1);backWall.position.set(0,floorY+h*1.4,-D*.9);
  key.position.set(-w*.6,h,D*.6);key.target.position.set(w*.27,floorY,0);
  front.position.set(w*.27,floorY+h*.35,D*.35);frontO.position.set(w*.27,floorY+h*.3,D*.3);
  if(floorM){scene.remove(floorM,wet);floorM.dispose()}
  floorM=new Reflector(new THREE.PlaneGeometry(w*5,D*3),{textureWidth:Math.round(w*dpr*.5),textureHeight:Math.round(h*dpr*.5),color:0x8a8a8a,clipBias:.003});floorM.rotation.x=-Math.PI/2;floorM.position.set(0,floorY,-D*.4);scene.add(floorM);
  const wt=document.createElement('canvas');wt.width=wt.height=512;{const x=wt.getContext('2d'),r=rng(3);x.fillStyle='#fff';x.fillRect(0,0,512,512);for(let k=0;k<900;k++){const g=150+r()*105;x.fillStyle=`rgb(${g},${g},${g})`;x.beginPath();x.ellipse(r()*512,r()*512,4+r()*40,2+r()*10,r()*3,0,6.3);x.fill()}}
  const at=new THREE.CanvasTexture(wt);at.wrapS=at.wrapT=THREE.RepeatWrapping;at.repeat.set(6,3);
  wet=new THREE.Mesh(new THREE.PlaneGeometry(w*5,D*3),new THREE.MeshStandardMaterial({color:0x090909,roughness:.55,metalness:.1,transparent:true,opacity:.62,alphaMap:at}));wet.rotation.x=-Math.PI/2;wet.position.set(0,floorY+.5,-D*.4);scene.add(wet);
  buildStack()}
addEventListener('resize',()=>{if(ready)size()});

const sst=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
const hero=document.getElementById('hero'),nz=document.getElementById('noise');let last=0,pw=0,rel=0;const v3=new THREE.Vector3();
function tick(now){requestAnimationFrame(tick);const dt=Math.min(.1,(now-last)/1000);last=now;const ez=k=>1-Math.exp(-dt*k);
  const H=innerHeight,W=innerWidth,y=scrollY,ht=hero.offsetTop,nt=nz.offsetTop,ne=nt+nz.offsetHeight-H;
  portal(y,H,W,nt,ne);
  const on=DESK.matches&&y<ne+H*.7;const fin=sst(ht+H*.35,nt-H*.05,y);canvas.style.opacity=on?String(y>ne?1:fin):'0';canvas.style.visibility=fin<.005&&y<ne?'hidden':'visible';if(!on){window.__TVR=null;return}
  const a=sst(ht+H*.1,nt,y),p=Math.min(1,Math.max(0,(y-nt)/Math.max(1,ne-nt)));
  pw+=((RM?1:sst(.55,1,a))-pw)*ez(6);rel+=((p>.3?1:0)-rel)*ez(3.5);
  const t=now/1000;
  /* camera: slow push-in and a breath of drift so the room feels alive */
  const st0=tvs.find(q=>q.sel);push=0;const pe=0;const pan=RM?0:panAt(y,H,nt,ne),pn=pan*pan*(3-2*pan);
  let cx=Math.sin(t*.13)*6*(1-pe),cy=Math.sin(t*.11)*4*(1-pe),cz=D*(1+(1-a)*.1),lx=0,ly=0,lz=0;
  if(st0&&pe>0){st0.scr.getWorldPosition(v3);const fill=st0.sh*.5/Math.tan(THREE.MathUtils.degToRad(cam.fov/2))/.62;cx+=(v3.x-cx)*pe;cy+=(v3.y-cy)*pe;cz+=(v3.z+fill-cz)*pe;lx=v3.x*pe;ly=v3.y*pe;lz=v3.z*pe}
  {const k=RM?0:ez(3.2);MP.ex+=(MP.x-MP.ex)*k;MP.ey+=(MP.y-MP.ey)*k;const par=1-pn;cx+=MP.ex*W*.035*par;cy+=-MP.ey*H*.025*par}
  cam.position.set(cx,cy,cz);cam.lookAt(lx,ly,lz);
  /* copy steps aside before the push, the rest of the stack sinks into the dark */
  const nzc=document.querySelector('#noise .nz');if(nzc){nzc.style.transform=pn>0?`translate3d(${(-pn*W).toFixed(1)}px,0,0)`:'';nzc.style.opacity='';nzc.style.visibility=''}
  let glowSum=0,selGlow=0;const rects=[];
  tvs.forEach(tv=>{const target=RM?1:sst(tv.order*.5,tv.order*.5+.32,pw);tv.on+=(target-tv.on)*ez(12);const u=tv.sm.uniforms;
    u.uT.value=t;u.uOn.value=tv.on;const sel=tv.sel?rel:0;u.uSel.value=sel;u.uDim.value=(1-rel*.72)*(tv.sel?1:1-pe*.85);u.uImg.value=1-rel*.8;
    const gI=tv.on*(.55+.25*Math.sin(t*23.+tv.id))*(1-rel*.65)+sel*1.1;tv.gm.uniforms.uI.value=gI*.22;tv.gm.uniforms.uC.value.setRGB(.78+.22*sel,.86-.5*sel,1-.95*sel);
    glowSum+=tv.on*(1-sel);selGlow+=sel;
    /* where this screen is on the page, for the tile handoff */
    tv.scr.getWorldPosition(v3);v3.project(cam);const sx=(v3.x*.5+.5)*W,sy=(-v3.y*.5+.5)*H,sc=D/(D-tv.g.position.z);rects.push({cx:sx,cy:sy,w:tv.sw*sc,h:tv.sh*sc});tv.glass.material.uniforms.uLit.value=.25+tv.on*.75});
  window.__TVR=rects;
  /* beats: each line of copy that lands (problem line, three stats) makes the whole wall jump channel together */
  {const B=[.01];const nb=RM?0:B.filter(b=>p>b).length;if(nb>(window.__beat??nb)){tvs.forEach(tv=>{if(!tv.sel){tv.sm.uniforms.uCh.value+=1;tv.kick=Math.max(tv.kick||0,.7)}})}window.__beat=nb;
   tvs.forEach(tv=>{if(!hovTv&&(tv.kick||0)>0&&!tv.sel){tv.hot=Math.max(tv.hot||0,tv.kick*.8)}})}
  /* hover: the set under the cursor glitches and changes channel; its neighbours catch a little of it */
  {let hv=null;if(MP.live&&!RM&&pn<.05)tvs.forEach((tv,i)=>{const q=rects[i];if(Math.abs(MP.px-q.cx)<q.w*.62&&Math.abs(MP.py-q.cy)<q.h*.62)hv=tv});
   if(hv!==hovTv){if(hv&&!hv.sel){hv.sm.uniforms.uCh.value+=1;hv.kick=1}hovTv=hv}
   const hc=hv?rects[tvs.indexOf(hv)]:null;
   tvs.forEach((tv,i)=>{let tg=0;if(hv&&!tv.sel){const q=rects[i];if(tv===hv)tg=.55+.45*(tv.kick||0);else{const d=Math.hypot(q.cx-hc.cx,q.cy-hc.cy)/Math.max(1,hc.w);tg=d<1.6?.22*(1.6-d):0}}
     tv.kick=Math.max(0,(tv.kick||0)-dt*2.2);tv.hot=(tv.hot||0)+(tg-(tv.hot||0))*ez(tg>(tv.hot||0)?14:4);tv.sm.uniforms.uHot.value=tv.hot*tv.on});
   /* a soft hand-held light where the cursor points */
   if(curL){const vv=v3.set(MP.ex,-MP.ey,.5).unproject(cam).sub(cam.position).normalize(),tz=(-cam.position.z)/vv.z;const b0=tvs[0]?tvs[0].h:100;
     curL.position.set(cam.position.x+vv.x*tz,cam.position.y+vv.y*tz,b0*1.6);curL.distance=b0*5;curL.intensity=(MP.live&&!RM?1:0)*(1-pn)*Math.pow(b0*1.6,1.6)*2.2*(1-rel*.5)}}
  if(st0){st0.scr.updateMatrixWorld();let l=1e9,r=-1e9,tp=1e9,b=-1e9;for(const[qx,qy]of[[-1,-1],[1,-1],[1,1],[-1,1]]){v3.set(qx*st0.sw/2,qy*st0.sh/2,0).applyMatrix4(st0.scr.matrixWorld).project(cam);const X=(v3.x*.5+.5)*W,Y=(-v3.y*.5+.5)*H;l=Math.min(l,X);r=Math.max(r,X);tp=Math.min(tp,Y);b=Math.max(b,Y)}selR={l,r,t:tp,b}}
  const flick=.85+.15*Math.sin(t*17.3)*Math.sin(t*7.1);
  front.intensity=glowSum/tvs.length*(1-rel*.7)*1.5e4*flick;const st=tvs.find(q=>q.sel);if(st){st.scr.getWorldPosition(v3);frontO.position.set(v3.x,v3.y,v3.z+st.h*.9);frontO.distance=st.h*3.2;frontO.decay=1.6}frontO.intensity=selGlow*st.h**1.6*1.4;
  const off=0,ox=-pn*W;canvas.style.transform=`translate3d(${ox.toFixed(1)}px,${off.toFixed(1)}px,0)`;
  comp.render()}
const start=()=>{if(DESK.matches)init();else DESK.addEventListener('change',function f(){if(DESK.matches){DESK.removeEventListener('change',f);init()}})};
(document.readyState==='complete')?setTimeout(start,200):addEventListener('load',()=>setTimeout(start,200));
})();
