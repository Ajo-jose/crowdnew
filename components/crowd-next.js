/* <crowd-next>: "Keep going" closing section. Centred rows linking to the next places to go, with a cursor-following preview.
   Optional attributes: heading="Keep <span class='or'>going.</span>" · items='[["Results","/#cases","/a/t-head-bw.jpg"],...]' */
(function(){
const DEF=[['Results','/#cases','/a/t-head-bw.jpg'],['Solutions','/#wwd','/a/t-sumsub-bw.jpg'],['Join Us','#foot','/a/face-p04-bw.jpg']];
const ARW='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M4 12L12 4M5.5 4H12V10.5"/></svg>';
class CrowdNext extends HTMLElement{
  connectedCallback(){
    if(this.firstChild)return;
    let items=DEF;try{if(this.getAttribute('items'))items=JSON.parse(this.getAttribute('items'))}catch(e){}
    const head=this.getAttribute('heading')||'Keep <span class="or">going.</span>';
    this.innerHTML=`<section class="cn" id="next" aria-label="Keep going"><h2 class="cn-h d">${head}</h2>
<div class="cn-rows">${items.map((n,i)=>`<a href="${n[1]}" data-img="${n[2]||''}"><span class="cn-num">0${i+1}</span><span class="cn-t d">${n[0]}</span><span class="cn-arw">${ARW}</span><span class="cn-mq" aria-hidden="true"><span class="cn-mq-tr">${('<span class="cn-mq-i d">'+n[0]+'.</span>').repeat(16)}</span></span></a>`).join('')}</div>
<div class="cn-peek" aria-hidden="true"><img alt=""></div></section>`;
    const peek=this.querySelector('.cn-peek'),pimg=peek.querySelector('img');let tx=0,ty=0,cx=0,cy=0,on=false,raf=0;
    const loop=()=>{cx+=(tx-cx)*.14;cy+=(ty-cy)*.14;if(on){peek.style.left=cx+'px';peek.style.top=cy+'px';raf=requestAnimationFrame(loop)}else raf=0};
    this.querySelectorAll('.cn-rows a').forEach(a=>{
      const tr=a.querySelector('.cn-mq-tr');a.addEventListener('pointerenter',()=>{tr.style.animationDuration=(tr.scrollWidth/2/140)+'s'});/* same speed (140px/s) for every title length */
      if(!a.dataset.img)return;
      a.addEventListener('pointerenter',e=>{pimg.src=a.dataset.img;on=true;peek.classList.add('on');cx=tx=e.clientX;cy=ty=e.clientY;if(!raf)loop()});
      a.addEventListener('pointerleave',()=>{on=false;peek.classList.remove('on')});
      a.addEventListener('pointermove',e=>{tx=e.clientX;ty=e.clientY})});
  }
}
customElements.define('crowd-next',CrowdNext);
})();
