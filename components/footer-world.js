/* Crowd footer world: city panel, office globe (three.js) and touch pad. Loaded by <crowd-footer>.
   Pages need the three importmap (see README). */
/* Studio-grade 3D (per the threejs-scene skill): r169, RoomEnvironment IBL, MSAA composer, bloom, output pass,
   real transmission glass with dispersion + iridescence. Opaque ink backgrounds so glass has something to refract. */
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {SVGLoader} from 'three/addons/loaders/SVGLoader.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches,INK=0x101010,OR=new THREE.Color('#FF5F0F'),WH=new THREE.Color('#ffffff');
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const MQ=window.__MQ||matchMedia('(max-width: 991px)'),TOUCH=window.__TOUCH||matchMedia('(hover: none) and (pointer: coarse)');window.__MQ=MQ;window.__TOUCH=TOUCH;
const tm=z=>new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:z}).format(new Date());
function stage(canvas,{fov=30,z=4.4,bloom=.35,alpha=false}={}){
  const r=new THREE.WebGLRenderer({canvas,antialias:bloom<=0,alpha,premultipliedAlpha:true,powerPreference:'high-performance'});r.setPixelRatio(Math.min(devicePixelRatio,1.5));
  r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.0;r.setClearColor(INK,1);
  const sc=new THREE.Scene();sc.background=new THREE.Color(INK);
  const pm=new THREE.PMREMGenerator(r);sc.environment=pm.fromScene(new RoomEnvironment(),.04).texture;sc.environmentIntensity=.9;
  const cam=new THREE.PerspectiveCamera(fov,1,.1,50);cam.position.set(0,0,z);
  let comp=null,bl={strength:0};if(bloom>0){const rt=new THREE.WebGLRenderTarget(1,1,{type:THREE.HalfFloatType,samples:2});comp=new EffectComposer(r,rt);comp.addPass(new RenderPass(sc,cam));bl=new UnrealBloomPass(new THREE.Vector2(256,256),bloom,.6,.82);comp.addPass(bl);comp.addPass(new OutputPass())}
  const size=(w,h)=>{r.setSize(w,h,false);comp&&comp.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix()};
  return{r,sc,cam,comp,bl,size}}
const CITIES=[['Dubai','Asia/Dubai','GMT+4','Our HQ'],['London','Europe/London','GMT',''],['Berlin','Europe/Berlin','GMT+1',''],['Amsterdam','Europe/Amsterdam','GMT+1',''],['Shenzhen','Asia/Shanghai','GMT+8',''],['Chengdu','Asia/Shanghai','GMT+8',''],['San Francisco','America/Los_Angeles','GMT−8','']];
let ci=0,active=false;window.globeCi=()=>ci;window.CITY_N=CITIES.length;
const OFFICE_CT={_:{n:'[Contact name]',t:'[Title]',p:'[Phone number]',a:'[Office address]'},
 Dubai:{n:'Tom Berne',t:'Managing Director (UAE)',p:'+971 58 575 9379',a:'F1-0548, Property Investment Office, DIP 1, Dubai, UAE'},
 Amsterdam:{n:'Ruby Beagan',t:'Client Services Director',p:'+31 20 2101611',a:'This is Crowd BV, Herengracht 420, 1017BZ Amsterdam'},
 Berlin:{n:'Ruby Beagan',t:'Client Services Director',p:'+31 20 2101611',a:'76/77 Rheinsberger Straße, 10115 Berlin, Germany'},
 'San Francisco':{n:'Deepa Pathak',t:'Managing Director (US)',p:'+1 415 548-8855',a:'911 Marina Way South, Studio E1, Richmond, CA 94804'},
 Shenzhen:{n:'Jensen Yan',t:'Managing Director (CN)',p:'+86 183 8010 9937',a:''},Chengdu:{n:'Jensen Yan',t:'Managing Director (CN)',p:'+86 183 8010 9937',a:''}};
function drawCity(){const c=CITIES[ci];$('#city').innerHTML=`<button class="x" aria-label="Close">×</button><p class="lab" style="color:var(--or)">${c[2]} · ${tm(c[1])} · ${c[3]?'HQ office':'Sales office'}</p><div style="margin-top:8px"><span class="d">${c[0]}</span></div>${(k=>{const o=OFFICE_CT[k]||OFFICE_CT._;const tel=o.p&&o.p[0]!=='['?o.p.replace(/[^+\d]/g,''):'';const map=o.a&&o.a[0]!=='['?'https://maps.google.com/?q='+encodeURIComponent(o.a):'#';
  return `<div class="oc">
  <a class="oc-r" href="${tel?'tel:'+tel:'#'}"><svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg><span>${o.p}</span></a>
  ${o.a?`<a class="oc-r" href="${map}" target="_blank" rel="noopener"><svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg><span>${o.a}</span></a>`:''}</div>
  ${o.a?`<a href="${map}" target="_blank" rel="noopener" class="oc-go">Visit the office <span aria-hidden="true">→</span></a>`:''}`})(c[0])}`;
  $('#planet').style.transform=`rotate(${-ci*(360/CITIES.length)}deg)`;$$('#cities button').forEach((b,i)=>b.setAttribute('aria-pressed',i===ci))}
$('#cities').innerHTML=CITIES.map((c,i)=>`<button data-c="${i}">${c[0]}</button>`).join('');
$('#cities').onclick=e=>{const b=e.target.closest('[data-c]');if(b){ci=+b.dataset.c;drawCity();$('#city').classList.add('on')}};
$('#city').addEventListener('click',e=>{if(e.target.closest('.x'))$('#city').classList.remove('on')});
window.globeSet=i=>{const c=$('#city');if(i<0){c.classList.remove('on');return}if(i!==ci||!c.classList.contains('on')){ci=i;drawCity();c.classList.add('on')}};
const ex=$('#explore');function setActive(v){active=v;ex.setAttribute('aria-pressed',v);ex.querySelector('span').textContent=v?'Exploring · Esc to exit':'Click to explore'}
ex.onclick=()=>setActive(!active);
addEventListener('keydown',e=>{if(!active)return;if(e.key==='Escape'){setActive(false);return}const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(d){e.preventDefault();ci=(ci+d+CITIES.length)%CITIES.length;drawCity();$('#city').classList.add('on')}});
$('#nlf').addEventListener('submit',e=>{e.preventDefault();$('#nlm').textContent='Thanks. Signup is not connected in this preview.'});
drawCity();setInterval(drawCity,30000);window.globeRefresh=drawCity;

/* FOOTER: Crowd planet (GLB, meshopt-compressed). Rolls the chosen office to the front; drag to spin. */
window.__3dReady=(async()=>{const cv=document.getElementById('g3d'),gbox=document.getElementById('globe');if(!cv)return;
  const S=stage(cv,{fov:30,z:9,bloom:0});S.sc.background=null;S.r.setClearColor(0,0);S.sc.environmentIntensity=.55;S.r.toneMappingExposure=1.05;
  S.r.shadowMap.enabled=false;
  const key=new THREE.DirectionalLight(0xffffff,2.2);key.position.set(3,5,6);S.sc.add(key);
  const rim=new THREE.DirectionalLight(0xff5f0f,1.4);rim.position.set(-5,-1,-4);S.sc.add(rim);S.sc.add(new THREE.HemisphereLight(0xffffff,0x202020,.5));
  const yaw=new THREE.Group(),pitch=new THREE.Group();pitch.add(yaw);S.sc.add(pitch);
  const LD=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);let gl;try{gl=await LD.loadAsync('/a/crowd-planet.glb')}catch(e){const t=await (await fetch('/a/crowd-planet.b64.txt')).text(),u=Uint8Array.from(atob(t.trim()),c=>c.charCodeAt(0));gl=await LD.parseAsync(u.buffer,'')}yaw.add(gl.scene);
  gl.scene.traverse(o=>{if(o.isMesh){o.frustumCulled=true;if(o.material)o.material.side=THREE.FrontSide}});
  /* office slots on the model (symbolic, evenly spaced) */
  const SL={dubai:[24,180],london:[24,0],berlin:[24,90],amsterdam:[-24,45],shenzhen:[24,270],chengdu:[-24,225],'san francisco':[-24,315]};
  const D2R=Math.PI/180;
  const sph=(la,lo)=>new THREE.Vector3(Math.cos(la*D2R)*Math.sin(lo*D2R),Math.sin(la*D2R),Math.cos(la*D2R)*Math.cos(lo*D2R));const DIR={};Object.keys(SL).forEach(k=>DIR[k]=sph(...SL[k]));


  const size=()=>S.size(cv.clientWidth,cv.clientHeight);size();addEventListener('resize',size);gbox.classList.add('on');
  S.cam.position.set(0,1.1,11.8);S.cam.lookAt(0,.35,0);
  S.r.compile(S.sc,S.cam);S.r.render(S.sc,S.cam);
  let vis=false;new IntersectionObserver(e=>vis=e[0].isIntersecting,{rootMargin:'200px'}).observe(gbox);
  let drag=null,dx=0;cv.addEventListener('pointerdown',e=>{drag=e.clientX;cv.setPointerCapture(e.pointerId);cv.style.cursor='grabbing'});
  cv.addEventListener('pointermove',e=>{if(drag===null)return;dx+=(e.clientX-drag)*.006;drag=e.clientX});
  const up=()=>{drag=null;cv.style.cursor='grab'};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  /* mobile/touch: a tap (not a drag) on the globe opens the nearest office */
  if(window.__MQ?.matches||window.__TOUCH?.matches){let t0=null;cv.addEventListener('pointerdown',e=>{t0={x:e.clientX,y:e.clientY,t:performance.now()}});cv.addEventListener('pointerup',e=>{const q=t0;t0=null;if(!q||Math.hypot(e.clientX-q.x,e.clientY-q.y)>10||performance.now()-q.t>500)return;window.__globeTap&&window.__globeTap(e.clientX,e.clientY)})}
  /* replace the model's rough landmarks with researched, recognisable ones (pads stay) */
  {const bs=new THREE.Sphere();gl.scene.updateMatrixWorld(true);const slots=[...Object.values(SL),[-24,135]].map(v=>sph(...v));
   gl.scene.traverse(o=>{if(!o.isMesh||!o.geometry)return;o.geometry.computeBoundingSphere();bs.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld);const L=bs.center.length();if(L<1.9||bs.radius>1.6)return;
     const n=bs.center.clone().normalize();const near=slots.some(d=>n.angleTo(d)<.34);if(!near)return;const isPad=bs.radius>.4&&L<2.12;const md=n.angleTo(sph(-24,135))<.34;if(!isPad||md)o.visible=false})}
  /* planet radius: biggest centred mesh */
  let PR=2;{const bs=new THREE.Sphere(),v=new THREE.Vector3();let best=0;gl.scene.updateMatrixWorld(true);gl.scene.traverse(o=>{if(!o.isMesh||!o.geometry)return;o.geometry.computeBoundingSphere();bs.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld);if(bs.center.length()<.35&&bs.radius<3.2&&bs.radius>best)best=bs.radius});if(best>.5)PR=best*.985}
  /* ---- office landmarks, modelled from reference: white maquette style, orange when TEAMO arrives ---- */
  const LMW=new THREE.MeshStandardMaterial({color:0xeeeeef,roughness:.45,metalness:.05}),LMD=new THREE.MeshStandardMaterial({color:0x2a2a2e,roughness:.6}),LMG=new THREE.MeshStandardMaterial({color:0xbfc6cf,roughness:.2,metalness:.55});
  const box=(w,h,d,m=LMW)=>{const g=new THREE.BoxGeometry(w,h,d);g.translate(0,h/2,0);return new THREE.Mesh(g,m)};
  const cyl=(r0,r1,h,seg=12,m=LMW)=>{const g=new THREE.CylinderGeometry(r0,r1,h,seg);g.translate(0,h/2,0);return new THREE.Mesh(g,m)};
  const at=(o,x,y,z,ry=0)=>{o.position.set(x,y,z);o.rotation.y=ry;return o};
  const band=(g,r,y,seg=6,rot=0)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,.008,seg),LMD);m.position.y=y;m.rotation.y=rot;g.add(m)};
  const LMP=new THREE.MeshStandardMaterial({color:0x6a6a70,roughness:.7});const plaza=(g,r)=>{const p=cyl(r,r*1.04,.03,32,LMP);p.position.y=-.03;g.add(p);const p2=cyl(r*1.08,r*1.12,.02,32,LMD);p2.position.y=-.05;g.add(p2)};
  const B={};
  /* Dubai — Burj Khalifa: Y-shaped plan, three wings round a hexagonal core, setbacks spiralling up, needle spire */
  B.dubai=()=>{const g=new THREE.Group();const T=24,th=.046;let y=.05;const len=[.24,.24,.24];
    /* steel finish: polished cladding, darker steel fins (reads like the stainless-steel reference) */
    const ST=new THREE.MeshStandardMaterial({color:0xf4f6f9,metalness:.86,roughness:.16,envMapIntensity:2}),SD=new THREE.MeshStandardMaterial({color:0x4d535c,metalness:.9,roughness:.3,envMapIntensity:1.4});
    const pod=box(.36,.03,.36,ST);g.add(pod);const pod2=box(.28,.025,.28,SD);pod2.position.y=.03;g.add(pod2);
    const finG=new THREE.BoxGeometry(.012,1,.014);finG.translate(0,.5,0);const fins=new THREE.InstancedMesh(finG,SD,T*15);let fi=0;const mx=new THREE.Matrix4(),q=new THREE.Quaternion(),sc=new THREE.Vector3(),ps=new THREE.Vector3(),YA=new THREE.Vector3(0,1,0);
    for(let i=0;i<T;i++){if(i>2)len[i%3]=Math.max(.035,len[i%3]-.022);const cr=.06*(1-i/T*.55);const core=cyl(cr,cr,th,6,ST);core.position.y=y;g.add(core);
      for(let k=0;k<3;k++){const a=k*2*Math.PI/3,ww=.075*(1-i/T*.45),w=box(ww,th,len[k],ST);w.position.set(Math.sin(a)*len[k]/2,y,Math.cos(a)*len[k]/2);w.rotation.y=a;g.add(w);
        /* three vertical fins per wing: the nose and both long faces */
        for(const [ox,oz] of [[0,len[k]+.004],[ww/2+.004,len[k]*.8],[-ww/2-.004,len[k]*.8],[ww/2+.004,len[k]*.45],[-ww/2-.004,len[k]*.45]]){ps.set(Math.sin(a)*oz+Math.cos(a)*ox,y,Math.cos(a)*oz-Math.sin(a)*ox);q.setFromAxisAngle(YA,a);sc.set(1,th*1.02,1);mx.compose(ps,q,sc);fins.setMatrixAt(fi++,mx)}}
      if(i%2===0)band(g,cr+.002,y+th*.5,6);y+=th}
    fins.count=fi;fins.instanceMatrix.needsUpdate=true;g.add(fins);
    const top=cyl(.025,.04,.08,6,ST);top.position.y=y;g.add(top);const sp=cyl(.006,.022,.38,8,ST);sp.position.y=y+.08;g.add(sp);plaza(g,.38);return g};
  /* London — Elizabeth Tower (Big Ben): square shaft, four clock faces, belfry, pointed iron spire */
  B.london=()=>{const g=new THREE.Group();g.add(box(.2,.72,.2));const ck=box(.24,.2,.24);ck.position.y=.72;g.add(ck);
    for(let k=0;k<4;k++){const f=new THREE.Mesh(new THREE.CircleGeometry(.075,24),LMD);const a=k*Math.PI/2;f.position.set(Math.sin(a)*.121,.82,Math.cos(a)*.121);f.rotation.y=a;g.add(f)}
    const bel=box(.2,.12,.2);bel.position.y=.92;g.add(bel);const roof=new THREE.Mesh(new THREE.ConeGeometry(.16,.3,4),LMW);roof.rotation.y=Math.PI/4;roof.position.y=1.19;g.add(roof);
    const ln=cyl(.03,.03,.08,8);ln.position.y=1.32;g.add(ln);const tip=new THREE.Mesh(new THREE.ConeGeometry(.025,.16,8),LMW);tip.position.y=1.48;g.add(tip);
    for(const sx of[-1,1])for(const sz of[-1,1]){const p=new THREE.Mesh(new THREE.ConeGeometry(.02,.12,4),LMW);p.position.set(sx*.11,1.08,sz*.11);g.add(p)}
    for(let k=0;k<4;k++){const a=k*Math.PI/2;for(const [l,r] of[[.05,.6],[.035,2.2]]){const hnd=box(.006,l,.004,LMW);hnd.position.set(Math.sin(a)*.123,.82,Math.cos(a)*.123);hnd.rotation.y=a;hnd.rotateZ(r);g.add(hnd)}
      for(let i=-2;i<=2;i++){const rib=box(.008,.66,.01,LMD);const off=i*.035;rib.position.set(Math.sin(a)*.101+Math.cos(a)*off,.03,Math.cos(a)*.101-Math.sin(a)*off);rib.rotation.y=a;g.add(rib)}}
    const wing=box(.5,.22,.16);wing.position.set(.34,0,0);g.add(wing);for(let i=0;i<5;i++){const t=box(.03,.3,.03);t.position.set(.13+i*.1,0,.08);g.add(t)}plaza(g,.32);return g};
  /* Berlin — Brandenburg Gate: twelve Doric columns, six per side, five passages, attic, Quadriga on top */
  B.berlin=()=>{const g=new THREE.Group();g.add(box(.9,.05,.26));
    for(let i=0;i<6;i++)for(const z of[-.09,.09]){const c=cyl(.028,.032,.4,10);c.position.set(-.375+i*.15,.05,z);g.add(c)}
    const ent=box(.94,.09,.28);ent.position.y=.45;g.add(ent);const att=box(.6,.1,.22);att.position.y=.54;g.add(att);const att2=box(.36,.05,.18);att2.position.y=.64;g.add(att2);
    const q=new THREE.Group();q.position.y=.69;g.add(q);const car=box(.1,.05,.08);q.add(car);for(let i=0;i<4;i++){const h=box(.03,.06,.1);h.position.set(-.06+i*.04,0,.08);q.add(h)}const fig=cyl(.015,.02,.12,6);fig.position.set(0,.05,-.01);q.add(fig);
    for(const sx of[-1,1]){const w=box(.12,.32,.22);w.position.set(sx*.56,.05,0);g.add(w)}for(let i=0;i<6;i++){const m=box(.06,.03,.285,LMD);m.position.set(-.375+i*.15,.47,0);g.add(m)}plaza(g,.55);return g};
  /* Amsterdam — canal houses: tall narrow fronts with step, neck and bell gables, hoist beams, gable windows */
  B.amsterdam=()=>{const g=new THREE.Group();const gable=(t,w,h)=>{const s=new THREE.Shape();s.moveTo(-w/2,0);
      if(t==='step'){const n=3;for(let i=0;i<n;i++){const x=w/2-i*w/(2*n+1);s.lineTo(-x,i*h/n);s.lineTo(-x+w/(2*n+1),i*h/n)}s.lineTo(-w/(2*n+1)/2,h);s.lineTo(w/(2*n+1)/2,h);for(let i=n-1;i>=0;i--){const x=w/2-i*w/(2*n+1);s.lineTo(x-w/(2*n+1),i*h/n);s.lineTo(x,i*h/n)}}
      else if(t==='neck'){s.lineTo(-w/2,h*.25);s.quadraticCurveTo(-w/4,h*.3,-w/4,h*.55);s.lineTo(-w/4,h*.9);s.lineTo(0,h);s.lineTo(w/4,h*.9);s.lineTo(w/4,h*.55);s.quadraticCurveTo(w/4,h*.3,w/2,h*.25)}
      else{s.bezierCurveTo(-w/2,h*.6,-w/4,h*.7,-w/5,h*.9);s.quadraticCurveTo(0,h*1.05,w/5,h*.9);s.bezierCurveTo(w/4,h*.7,w/2,h*.6,w/2,0)}
      s.lineTo(-w/2,0);const e=new THREE.ExtrudeGeometry(s,{depth:.2,bevelEnabled:false});e.translate(0,0,-.1);return new THREE.Mesh(e,LMW)};
    [['step',.15,.52],['neck',.13,.6],['bell',.14,.48],['step',.12,.56]].forEach(([t,w,h],i)=>{const x=-.21+i*.14;const b=box(w,h,.2);b.position.x=x;g.add(b);const gb=gable(t,w,.22);gb.position.set(x,h,0);g.add(gb);
      for(let r=0;r<3;r++){const win=new THREE.Mesh(new THREE.PlaneGeometry(w*.5,.07),LMD);win.position.set(x,.1+r*h/3.4,.101);g.add(win)}const hb=box(.012,.012,.05);hb.position.set(x,h+.15,.12);g.add(hb);const dr=new THREE.Mesh(new THREE.PlaneGeometry(w*.3,.09),LMD);dr.position.set(x,.045,.102);g.add(dr);const st=box(w*.5,.02,.05);st.position.set(x,0,.12);g.add(st)});const canal=box(.62,.012,.14,new THREE.MeshStandardMaterial({color:0x3a4a5a,roughness:.15,metalness:.4}));canal.position.set(0,0,.25);g.add(canal);plaza(g,.42);return g};
  /* Shenzhen — Ping An Finance Centre: square tower with chamfered corners, chevron stone fins rising to a tapered crown and needle */
  B.shenzhen=()=>{const g=new THREE.Group();const prof=[];for(let i=0;i<=10;i++){const t=i/10;prof.push(new THREE.Vector2(.17*(1-t*.38)-(t>.85?(t-.85)*.9:0),t*1.25))}
    const body=new THREE.Mesh(new THREE.LatheGeometry(prof,4),LMG);body.rotation.y=Math.PI/4;g.add(body);
    for(let k=0;k<4;k++){const a=k*Math.PI/2;const fin=box(.035,1.18,.035);fin.position.set(Math.sin(a)*.12,0,Math.cos(a)*.12);fin.rotation.y=a+Math.PI/4;fin.scale.set(1,1,1);fin.rotation.z=(k%2?1:-1)*.03;g.add(fin)}
    for(let yy=.12;yy<1.1;yy+=.05){band(g,.17*(1-yy/1.25*.38)+.003,yy,4,Math.PI/4)}const needle=cyl(.006,.02,.28,6);needle.position.y=1.24;g.add(needle);const pod=box(.5,.08,.36);g.add(pod);plaza(g,.36);return g};
  /* Chengdu — Tianfu Panda Tower (Sichuan TV tower): tapering shaft, observation pod, broadcast mast */
  B.chengdu=()=>{const g=new THREE.Group();for(let k=0;k<3;k++){const a=k*2*Math.PI/3;const leg=cyl(.025,.045,.42,8);leg.position.set(Math.sin(a)*.08,0,Math.cos(a)*.08);leg.rotation.z=Math.sin(a)*.18;leg.rotation.x=-Math.cos(a)*.18;g.add(leg)}
    g.add(at(cyl(.04,.07,.95,12),0,.05,0));const pod=new THREE.Mesh(new THREE.SphereGeometry(.13,24,16),LMW);pod.scale.set(1,.7,1);pod.position.y=.82;g.add(pod);
    const ring=new THREE.Mesh(new THREE.TorusGeometry(.15,.02,8,32),LMD);ring.rotation.x=Math.PI/2;ring.position.y=.82;g.add(ring);
    const p2=new THREE.Mesh(new THREE.SphereGeometry(.07,16,12),LMW);p2.position.y=1.02;g.add(p2);g.add(at(cyl(.008,.022,.34,6),0,1.06,0));for(let yy=.86;yy<.92;yy+=.025)band(g,.135,yy,24);plaza(g,.26);return g};
  /* San Francisco — Golden Gate Bridge: two Art Deco towers with stepped portals, main cables in catenary, suspenders, deck */
  B['san francisco']=()=>{const g=new THREE.Group();const OR=LMW;const L=1.1;
    const deck=box(L,.03,.08,OR);deck.position.set(-L/2,.22,0);deck.geometry.translate(L/2,0,0);g.add(deck);
    for(const x of[-.3,.3]){for(const z of[-.035,.035]){const leg=box(.03,.62,.03,OR);leg.position.set(x,0,z);leg.scale.set(1,1,1);g.add(leg)}for(const y of[.3,.42,.52,.6]){const b=box(.03,.03,.1,OR);b.position.set(x,y,0);g.add(b)}}
    for(const z of[-.04,.04]){const pts=[];for(let i=0;i<=40;i++){const x=-L/2+L*i/40;const inMain=Math.abs(x)<=.3;const y=inMain?.25+.36*Math.pow(x/.3,2):.61-(Math.abs(x)-.3)/(L/2-.3)*.36;pts.push(new THREE.Vector3(x,y,z))}
      g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),60,.006,5),OR));
      for(let i=1;i<20;i++){const x=-L/2+L*i/20;if(Math.abs(Math.abs(x)-.3)<.03)continue;const inMain=Math.abs(x)<=.3;const y=inMain?.25+.36*Math.pow(x/.3,2):.61-(Math.abs(x)-.3)/(L/2-.3)*.36;const s=box(.003,y-.24,.003,OR);s.position.set(x,.24,z);g.add(s)}}
    return g};
  const LMK={},LSIZE={dubai:1.0,london:.9,berlin:.85,amsterdam:.9,shenzhen:1,chengdu:.95,'san francisco':.95};
  const rc=new THREE.Raycaster(),solid=[];gl.scene.traverse(o=>{if(o.isMesh&&o.visible)solid.push(o)});
  const groundR=n=>{rc.set(n.clone().multiplyScalar(6),n.clone().negate());const h=rc.intersectObjects(solid,false)[0];return h?6-h.distance:PR};
  Object.keys(B).forEach(k=>{const g=B[k]();g.scale.setScalar(LSIZE[k]*PR/2);const n=DIR[k];g.position.copy(n).multiplyScalar(groundR(n)-.012);g.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),n);
    /* face the bridge/gate along the latitude line */g.rotateY(Math.atan2(n.x,n.z));yaw.add(g);LMK[k]=g;g.traverse(o=>{if(o.isMesh){o.userData.base=o.material}})});
  const LMO=new THREE.MeshStandardMaterial({color:0xff5f0f,roughness:.4,emissive:0xff5f0f,emissiveIntensity:.25});
  const lightUp=k=>{Object.entries(LMK).forEach(([n,g])=>g.traverse(o=>{if(o.isMesh)o.material=n===k?LMO:o.userData.base}))};
  /* ---- TEAMO: Crowd's toy mascot (from Social Pulse) ---- */
  const M=new THREE.Group();S.sc.add(M);
  const white=new THREE.MeshStandardMaterial({color:0xf7f7f9,roughness:.3,metalness:.02});
  const gc=document.createElement('canvas');gc.width=8;gc.height=256;const gx=gc.getContext('2d');const grad=gx.createLinearGradient(0,0,0,256);grad.addColorStop(0,'#f7a85c');grad.addColorStop(.45,'#ef7a36');grad.addColorStop(1,'#b2341a');gx.fillStyle=grad;gx.fillRect(0,0,8,256);
  const gtex=new THREE.CanvasTexture(gc);gtex.colorSpace=THREE.SRGBColorSpace;
  const bellInside=new THREE.MeshStandardMaterial({map:gtex,roughness:.55,side:THREE.BackSide,emissive:0xff5f0f,emissiveIntensity:.12});
  const mkLimb=(len,r0,r1)=>{const g=new THREE.CylinderGeometry(r0,r1,len,20);g.translate(0,-len/2,0);return g};
  const BODY=new THREE.SplineCurve([new THREE.Vector2(.001,.16),new THREE.Vector2(.42,.2),new THREE.Vector2(.6,.38),new THREE.Vector2(.67,.72),new THREE.Vector2(.65,1.05),new THREE.Vector2(.56,1.33),new THREE.Vector2(.42,1.55),new THREE.Vector2(.33,1.75)]).getPoints(48);
  const legs=[];for(const sx of[-1,1]){const hip=new THREE.Group();hip.position.set(.27*sx,.36,0);M.add(hip);hip.add(new THREE.Mesh(mkLimb(.22,.23,.25),white));const sole=new THREE.Mesh(new THREE.SphereGeometry(.25,24,12,0,Math.PI*2,Math.PI/2,Math.PI/2),white);sole.scale.set(1,.5,1.1);sole.position.y=-.22;hip.add(sole);legs.push(hip)}
  const torso=new THREE.Group();M.add(torso);torso.add(new THREE.Mesh(new THREE.LatheGeometry(BODY,56),white));
  {const lc=document.createElement('canvas');lc.width=lc.height=256;const lx=lc.getContext('2d');try{const path=new Path2D(LOGO_ICON);lx.translate(128,128);lx.scale(3.6,3.6);lx.translate(-93.2,-29.6);lx.fillStyle='#FF5F0F';lx.fill(path)}catch(e){}
    const lt=new THREE.CanvasTexture(lc);lt.colorSpace=THREE.SRGBColorSpace;const slice=BODY.filter(v=>v.y>=.62&&v.y<=1.18).map(v=>new THREE.Vector2(v.x*1.006,v.y));
    torso.add(new THREE.Mesh(new THREE.LatheGeometry(slice,32,-.52,1.04),new THREE.MeshStandardMaterial({map:lt,transparent:true,roughness:.35,polygonOffset:true,polygonOffsetFactor:-2,depthWrite:false})))}
  const arms=[];for(const sx of[-1,1]){const sh=new THREE.Group();sh.position.set(.6*sx,1.12,0);sh.rotation.z=.5*sx;torso.add(sh);sh.add(new THREE.Mesh(mkLimb(.3,.13,.12),white));const hand=new THREE.Mesh(new THREE.SphereGeometry(.17,20,12),white);hand.scale.set(1,1.15,.95);hand.position.y=-.38;sh.add(hand);arms.push(sh)}
  const head=new THREE.Group();head.position.set(0,2.3,-.25);head.rotation.x=-.12;torso.add(head);
  {const HORN=[];for(let i=0;i<=32;i++){const t=i/32;HORN.push(new THREE.Vector2(.36+.64*Math.pow(t,1.9),-.85+1.7*t))}const hg=new THREE.LatheGeometry(HORN,64);hg.rotateX(Math.PI/2);head.add(new THREE.Mesh(hg,white),new THREE.Mesh(hg,bellInside));
    const lip=new THREE.Mesh(new THREE.TorusGeometry(.995,.07,12,72),white);lip.position.z=.85;head.add(lip);
    const bc=new THREE.Mesh(new THREE.SphereGeometry(.36,24,12,0,Math.PI*2,0,Math.PI/2),white);bc.rotation.x=-Math.PI/2;bc.position.z=-.85;bc.scale.set(1,1,.45);head.add(bc);
    const dg=new THREE.CylinderGeometry(.3,.32,1.3,36);dg.rotateX(Math.PI/2);const dr=new THREE.Mesh(dg,white);dr.position.z=-.05;head.add(dr);const dc=new THREE.Mesh(new THREE.CircleGeometry(.3,36),white);dc.position.z=.602;head.add(dc);
    const rm=new THREE.MeshStandardMaterial({color:0xe9e9ef,roughness:.35});for(const[r,tb]of[[.23,.026],[.12,.03]]){const rg=new THREE.Mesh(new THREE.TorusGeometry(r,tb,10,40),rm);rg.position.z=.607;head.add(rg)}}
  const TS=.26*PR/2;/* TEAMO is ~3.4 units tall: about a third of the planet radius */
  /* where TEAMO stands: top-front of the planet, facing the viewer at rest */
  const CD=new THREE.Vector3(0,Math.sin(64*D2R),Math.cos(64*D2R)).normalize();
  const T1=new THREE.Vector3(0,1,0).sub(CD.clone().multiplyScalar(CD.y)).normalize();/* "up the globe" = away from the viewer */
  const T2=new THREE.Vector3().crossVectors(CD,T1);
  const KEYS={},MK={w:'f',arrowup:'f',s:'b',arrowdown:'b',a:'l',arrowleft:'l',d:'r',arrowright:'r'};
  addEventListener('keydown',e=>{if(!vis)return;const t=e.target;if(t&&t.closest&&t.closest('input,textarea,select,[contenteditable]'))return;const k=MK[e.key.toLowerCase()];if(k){KEYS[k]=true;e.preventDefault()}});
  addEventListener('keyup',e=>{const k=MK[e.key.toLowerCase()];if(k)KEYS[k]=false});addEventListener('blur',()=>{for(const k in KEYS)KEYS[k]=false});
  /* resting pose of the planet: Dubai just ahead of TEAMO */
  const AHEAD=CD.clone().applyAxisAngle(T2,-.62);
  const cq=new THREE.Quaternion().setFromUnitVectors(DIR.dubai,AHEAD);
  let walking=false,step=0,last=performance.now(),near=-1;const NAMES=['dubai','london','berlin','amsterdam','shenzhen','chengdu','san francisco'];
  window.__globeTap=(x,y)=>{const r=cv.getBoundingClientRect(),v=new THREE.Vector3(),cd=S.cam.position.clone().normalize();let best=-1,bd=80;NAMES.forEach((n,i)=>{const g=LMK[n];if(!g)return;g.getWorldPosition(v);if(v.clone().normalize().dot(cd)<.12)return;const pr=v.clone().project(S.cam),sx=r.left+(pr.x+1)/2*r.width,sy=r.top+(1-pr.y)/2*r.height,d=Math.hypot(sx-x,sy-y);if(d<bd){bd=d;best=i}});window.globeSet&&window.globeSet(best);lightUp(best>=0?NAMES[best]:null)};
  const RIGHT=T2.clone().negate();/* screen-right on the planet's top */
  const vel=new THREE.Vector3(),want=new THREE.Vector3(),face=new THREE.Vector3().copy(T2).negate().multiplyScalar(0).add(T1.clone().negate());/* at rest: face the viewer */
  const qa=new THREE.Quaternion(),ax=new THREE.Vector3(),tmp=new THREE.Vector3(),mq=new THREE.Quaternion(),bm=new THREE.Matrix4(),lean=new THREE.Quaternion();
  /* soft contact shadow + arrival ring at TEAMO's feet */
  const sc=document.createElement('canvas');sc.width=sc.height=64;{const x=sc.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(0,0,0,.55)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64)}
  const shadow=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(sc),transparent:true,depthWrite:false}));S.sc.add(shadow);
  const ring=new THREE.Mesh(new THREE.RingGeometry(.86,1,48),new THREE.MeshBasicMaterial({color:0xff5f0f,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide}));S.sc.add(ring);let ringT=1;
  const loop=t=>{requestAnimationFrame(loop);const dt=Math.min(.05,(t-last)/1000);last=t;if(!vis)return;
    if(drag===null&&dx){qa.setFromAxisAngle(tmp.set(0,1,0),dx);cq.premultiply(qa);dx=0}
    /* screen-relative controls: ↑ away, ↓ toward you, ← left, → right */
    const ix=(KEYS.r?1:0)-(KEYS.l?1:0),iy=(KEYS.f?1:0)-(KEYS.b?1:0);
    want.copy(T1).multiplyScalar(iy).addScaledVector(RIGHT,ix);if(want.lengthSq()>0)want.normalize().multiplyScalar(1.05);
    vel.lerp(want,1-Math.exp(-dt*(want.lengthSq()?7:9)));const sp=vel.length();walking=sp>.05;
    if(sp>1e-4){ax.crossVectors(CD,vel).normalize();qa.setFromAxisAngle(ax,-sp*dt);cq.premultiply(qa)}
    if(walking){face.lerp(tmp.copy(vel).normalize(),1-Math.exp(-dt*12)).normalize();step+=dt*11*Math.min(1,sp)}
    else if(!RM&&drag===null){qa.setFromAxisAngle(CD,dt*.05);cq.premultiply(qa)}
    yaw.quaternion.copy(cq);pitch.quaternion.identity();
    const stride=walking&&!RM?Math.sin(step):0,bounce=walking&&!RM?Math.abs(Math.sin(step))*.12:(RM?0:Math.sin(t*.003)*.03+.03);
    const rgt=tmp.crossVectors(face,CD).normalize();bm.makeBasis(rgt.clone().negate(),CD,face);mq.setFromRotationMatrix(bm);
    lean.setFromAxisAngle(new THREE.Vector3(1,0,0),RM?0:Math.min(.22,sp*.2));mq.multiply(lean);
    M.quaternion.slerp(mq,RM?1:1-Math.exp(-dt*14));M.position.copy(CD).multiplyScalar(PR+bounce*TS);M.scale.setScalar(TS);
    legs[0].rotation.x=stride*.75;legs[1].rotation.x=-stride*.75;arms[0].rotation.x=-stride*.65;arms[1].rotation.x=stride*.65;
    shadow.position.copy(CD).multiplyScalar(PR+.02);shadow.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),CD);shadow.scale.setScalar(TS*(1.6-bounce*2));
    /* office circle under TEAMO's feet opens its card, with an orange pulse */
    let hit=-1,bd=.3;NAMES.forEach((n,i)=>{const d=tmp.copy(DIR[n]).applyQuaternion(cq).angleTo(CD);if(d<bd){bd=d;hit=i}});if(hit<0&&near>=0&&tmp.copy(DIR[NAMES[near]]).applyQuaternion(cq).angleTo(CD)<.45)hit=near;
    if(hit!==near){near=hit;window.globeSet&&window.globeSet(hit);lightUp(hit>=0?NAMES[hit]:null);if(hit>=0)ringT=0}
    if(ringT<1){ringT=Math.min(1,ringT+dt*1.1);ring.position.copy(CD).multiplyScalar(PR+.03);ring.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),CD);ring.scale.setScalar(TS*(1+ringT*5));ring.material.opacity=(1-ringT)*.9}else ring.material.opacity=0;
    S.r.render(S.sc,S.cam)};requestAnimationFrame(loop)})().catch(e=>{console.warn('planet',e);document.getElementById('globe')?.classList.add('fail')});
(()=>{
  const hint=document.querySelector('.walkhint');let pad=null,txt=null;
  const KEYS={f:'ArrowUp',b:'ArrowDown',l:'ArrowLeft',r:'ArrowRight'};
  const send=(k,down)=>dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{key:KEYS[k],bubbles:true}));
  const buildPad=()=>{if(pad||!hint)return;pad=document.createElement('div');pad.className='tpad';pad.setAttribute('role','group');pad.setAttribute('aria-label','Walk TEAMO');
    pad.innerHTML=[['f','↑','up'],['l','←','left'],['b','↓','down'],['r','→','right']].map(([k,g,n])=>`<button type="button" data-k="${k}" aria-label="Walk ${n}">${g}</button>`).join('');
    pad.querySelectorAll('button').forEach(b=>{const k=b.dataset.k;const on=e=>{e.preventDefault();b.classList.add('on');b.setPointerCapture?.(e.pointerId);send(k,true)},off=()=>{if(!b.classList.contains('on'))return;b.classList.remove('on');send(k,false)};
      b.addEventListener('pointerdown',on);['pointerup','pointercancel','lostpointercapture'].forEach(ev=>b.addEventListener(ev,off));b.addEventListener('contextmenu',e=>e.preventDefault())});
    txt=[...hint.childNodes].find(n=>n.nodeType===3);if(txt){txt.__o=txt.textContent;txt.textContent='Tap a location on the globe to see the office'}
    hint.classList.add('touch')};
  const dropPad=()=>{if(!pad)return;pad=null;hint.classList.remove('touch');if(txt){txt.textContent=txt.__o;txt=null}};
  const ap=()=>(MQ.matches&&TOUCH.matches)?buildPad():dropPad();ap();MQ.addEventListener('change',ap);TOUCH.addEventListener('change',ap);
})();
