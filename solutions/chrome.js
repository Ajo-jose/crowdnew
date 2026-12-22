/* How we work: chrome 3D icons, one per step. Same chrome as the Home CTA logo (metal, clearcoat, RoomEnvironment, orange rim light).
   Listen: sound rings. Create: spark. Launch: rocket. Optimise: rising bars. Swaps with a spin when the step changes. */
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
const box=document.querySelector('.sow-v');
try{
  if(!box)throw 0;
  const RM=matchMedia('(prefers-reduced-motion:reduce)').matches,FINE=matchMedia('(hover:hover) and (pointer:fine)').matches;
  const cv=box.querySelector('canvas');
  const r=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});r.setClearColor(0,0);r.outputColorSpace=THREE.SRGBColorSpace;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.1;
  const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,.1,50);cam.position.set(0,0,5.2);
  const pm=new THREE.PMREMGenerator(r);sc.environment=pm.fromScene(new RoomEnvironment(),.04).texture;sc.environmentIntensity=1.25;
  const kl=new THREE.DirectionalLight(0xffffff,1.4);kl.position.set(3,4,5);sc.add(kl);
  const rl=new THREE.DirectionalLight(0xff5f0f,2.2);rl.position.set(-4,-2,-3);sc.add(rl);
  /* brushed metal: a streak texture drives roughness, bump and a faint colour grain; anisotropy stretches the highlights along the grain */
  const brushed=(()=>{const N=1024,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d');x.fillStyle='#8a8a8a';x.fillRect(0,0,N,N);
    for(let i=0;i<9000;i++){const y=Math.random()*N,l=60+Math.random()*N*.9,x0=Math.random()*N,v=Math.random()<.5?255:0;x.strokeStyle=`rgba(${v},${v},${v},${(.04+Math.random()*.1).toFixed(3)})`;x.lineWidth=.5+Math.random()*1.4;
      x.beginPath();x.moveTo(x0,y);x.lineTo(x0+l,y+(Math.random()-.5)*2);x.stroke();if(x0+l>N){x.beginPath();x.moveTo(x0-N,y);x.lineTo(x0+l-N,y);x.stroke()}}
    const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(2,2);t.anisotropy=8;return t})();
  const grain=brushed.clone();grain.colorSpace=THREE.SRGBColorSpace;
  const MODE=box.dataset.mat||'brushed';
  const glass=new THREE.MeshPhysicalMaterial({color:new THREE.Color('#ffffff'),metalness:0,roughness:.04,transmission:1,thickness:1.1,ior:1.5,dispersion:5,iridescence:.45,iridescenceIOR:1.3,iridescenceThicknessRange:[200,600],
    clearcoat:1,clearcoatRoughness:.03,specularIntensity:1,attenuationColor:new THREE.Color('#ffb08a'),attenuationDistance:5,envMapIntensity:1.5});
  const metal=new THREE.MeshPhysicalMaterial({color:0xd8dadc,metalness:1,roughness:.42,roughnessMap:brushed,bumpMap:brushed,bumpScale:.6,map:grain,
    anisotropy:.85,anisotropyRotation:0,clearcoat:.25,clearcoatRoughness:.35,envMapIntensity:2.2});
  const mat=MODE==='brushed'?metal:glass;
  const M=g=>new THREE.Mesh(g,mat);
  if(MODE!=='brushed'){
    /* the glass needs something to bend: soft orange glow and thin light bars behind it (as on the Home glass logo) */
    {const sc0=r.setClearColor.bind(r);r.setClearColor=(c,a)=>sc0(c,0);r.getClearAlpha=()=>1}
    const INK=getComputedStyle(document.documentElement).getPropertyValue('--ink').trim()||'#111111';const gc=document.createElement('canvas');gc.width=gc.height=256;const gx=gc.getContext('2d'),gr=gx.createRadialGradient(128,128,0,128,128,128);gx.fillStyle=INK;gx.fillRect(0,0,256,256);gr.addColorStop(0,'#6a2406');gr.addColorStop(.4,'#26140c');gr.addColorStop(1,INK);gx.fillStyle=gr;gx.fillRect(0,0,256,256);
    const gt=new THREE.CanvasTexture(gc);gt.colorSpace=THREE.SRGBColorSpace;
    const glow=new THREE.Mesh(new THREE.PlaneGeometry(3.7,3.7),new THREE.MeshBasicMaterial({map:gt,toneMapped:false}));glow.position.z=-1.6;sc.add(glow);
    const bars=new THREE.Group();[-.7,-.1,.5].forEach(y=>{const b=new THREE.Mesh(new THREE.PlaneGeometry(1.9,.03),new THREE.MeshBasicMaterial({color:0x8a8a8a,toneMapped:false}));b.position.set(0,y,-1.4);bars.add(b)});bars.rotation.z=-.45;sc.add(bars);
    window.__sowBars=bars}
  const norm=g=>{const b=new THREE.Box3().setFromObject(g),s=b.getSize(new THREE.Vector3()),c=b.getCenter(new THREE.Vector3());const w=new THREE.Group();g.position.sub(c);w.add(g);w.scale.setScalar(1.9/Math.max(s.x,s.y,s.z));return w};
  /* listen: concentric rings and a dot */
  const listen=(()=>{const g=new THREE.Group();[.32,.58,.84].forEach(R=>g.add(M(new THREE.TorusGeometry(R,.07,24,96))));g.add(M(new THREE.SphereGeometry(.14,32,20)));return norm(g)})();
  /* create: a four-point spark, bevelled */
  const create=(()=>{const s=new THREE.Shape();for(let i=0;i<8;i++){const a=i*Math.PI/4+Math.PI/2,rr=i%2?.26:1,x=Math.cos(a)*rr,y=Math.sin(a)*rr;i?s.lineTo(x,y):s.moveTo(x,y)}s.closePath();
    const g=new THREE.ExtrudeGeometry(s,{depth:.2,bevelEnabled:true,bevelThickness:.12,bevelSize:.08,bevelSegments:12,curveSegments:8});g.center();return norm(M(g))})();
  /* launch: rocket with three fins and a window */
  const launch=(()=>{const g=new THREE.Group(),P=[];for(let i=0;i<=40;i++){const t=i/40,y=-.9+1.9*t;const rr=y>.35?.32*Math.sqrt(Math.max(0,1-((y-.35)/.65)**2)):y>-.75?.32:.32-(-.75-y)*1.2;P.push(new THREE.Vector2(Math.max(.001,rr),y))}
    g.add(M(new THREE.LatheGeometry(P,64)));
    const f=new THREE.Shape();f.moveTo(0,0);f.lineTo(.36,-.32);f.lineTo(.36,-.02);f.lineTo(0,.42);f.closePath();
    for(let i=0;i<3;i++){const fg=new THREE.ExtrudeGeometry(f,{depth:.05,bevelEnabled:true,bevelThickness:.02,bevelSize:.02,bevelSegments:4});fg.translate(.28,-.5,-.025);const m=M(fg);m.rotation.y=i*Math.PI*2/3;g.add(m)}
    const w=M(new THREE.TorusGeometry(.12,.035,16,48));w.position.set(0,.25,.31);g.add(w);
    g.rotation.z=-.55;return norm(g)})();
  /* optimise: rising rounded bars */
  const optim=(()=>{const g=new THREE.Group();[.45,.8,1.2,1.65].forEach((h,i)=>{const m=M(new RoundedBoxGeometry(.32,h,.32,4,.06));m.position.set(-.6+i*.4,h/2-.8,0);g.add(m)});return norm(g)})();
  const icons=[listen,create,launch,optim];icons.forEach((m,i)=>{m.visible=i===0;sc.add(m)});
  /* swap: old icon spins and shrinks out, new one spins and grows in */
  let cur=0,next=0,sw=1,t0=performance.now(),vis=false,raf=0,tx=0,ty=0,mx=0,my=0;
  const to=i=>{if(i===cur&&sw>=1)return;next=i;if(RM){icons[cur].visible=false;cur=i;icons[i].visible=true;sw=1;render(performance.now());return}sw=0;go()};
  addEventListener('sow:step',e=>to(e.detail));
  const size=()=>{const w=box.clientWidth,h=box.clientHeight;r.setPixelRatio(Math.min(devicePixelRatio,2));r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()};
  const ease=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
  let last=0;
  function render(now){const dt=last?Math.min(.05,(now-last)/1000):0;last=now;const t=(now-t0)/1000;tx+=(mx-tx)*.06;ty+=(my-ty)*.06;
    if(sw<1){sw=Math.min(1,sw+dt/.7);if(sw>=.5&&cur!==next){icons[cur].visible=false;cur=next;icons[cur].visible=true}}
    const ph=sw<.5?ease(1-sw*2):ease((sw-.5)*2),s=sw>=1?1:Math.max(.001,ph),spin=sw<1?(sw<.5?sw*2:-(1-sw)*2)*Math.PI:0;
    icons.forEach((m,i)=>{if(!m.visible)return;m.scale.setScalar(m.userData.s0||(m.userData.s0=m.scale.x));m.scale.multiplyScalar(s);
      m.rotation.y=(RM?-.35:Math.sin(t*.5)*.5-.2)+tx*.8+spin;m.rotation.x=.12+ty*.5+(RM?0:Math.sin(t*.7)*.06);m.position.y=RM?0:Math.sin(t*1.1)*.05});
    if(window.__sowBars&&!RM)window.__sowBars.rotation.z=-.45+Math.sin(t*.3)*.25;
    r.render(sc,cam)}
  function loop(n){raf=0;if(!vis&&sw>=1)return;render(n);if(!RM||sw<1)raf=requestAnimationFrame(loop)}
  function go(){if(!raf)raf=requestAnimationFrame(loop)}
  new IntersectionObserver(es=>{vis=es[0].isIntersecting;if(vis){last=0;go()}}).observe(box);
  new ResizeObserver(()=>{size();render(performance.now())}).observe(box);
  if(FINE){const sec=box.closest('section');sec.addEventListener('pointermove',e=>{const b=box.getBoundingClientRect();mx=Math.max(-1,Math.min(1,(e.clientX-b.left-b.width/2)/b.width));my=Math.max(-1,Math.min(1,(e.clientY-b.top-b.height/2)/b.height))});sec.addEventListener('pointerleave',()=>{mx=my=0})}
  size();to(window.__sowStep||0);render(performance.now());box.classList.add('chrome');
}catch(e){dispatchEvent(new Event('sow:fallback'))}
