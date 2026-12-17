/* <crowd-logo-wall>: scrolling headline + drifting rows of client logos with an orange pointer glow (same behaviour as the Home wall).
   Attributes: heading="Brands we've made an <b>impact</b> for." (wrap the accent word in <b>), filters="All|Energy|Other" (optional, "|" separated; a click reshuffles the logos like the Home wall),
   rows="3" (4 on phones). Logos come from window.CROWD.logos ([{src, name?, sector?}]) or el.logos = [...]. */
(function(){
const D=window.CROWD;
class CrowdLogoWall extends HTMLElement{
  connectedCallback(){ if(this.firstChild)return; this.render(); }
  set logos(v){ this._logos=v; if(this.isConnected){ this.innerHTML=''; this.render(); } }
  get logos(){ return this._logos||D.logos; }
  render(){
    const head=(this.getAttribute('heading')||"Brands we've made an <b>impact</b> for.").replace(/<b>/g,'<span class="or">').replace(/<\/b>/g,'</span>');
    const filters=(this.getAttribute('filters')||'').split('|').map(s=>s.trim()).filter(Boolean);
    const L=this.logos,n=L.length;
    this.innerHTML=`<section class="lw" aria-label="Clients">
  <div class="lw-big"><h2 class="d"><span class="mqh"><span>${head}&nbsp;—&nbsp;</span><span aria-hidden="true">${head}&nbsp;—&nbsp;</span></span></h2></div>
  <div class="pad">${filters.length?`<div class="filters" role="group" aria-label="Filter clients">${filters.map((f,i)=>`<button type="button" aria-pressed="${i===0}">${f}</button>`).join('')}</div>`:''}</div>
  <div class="lw-rows" role="list" aria-label="Client logos"></div>
</section>`;
    const root=this.querySelector('.lw'),rowsEl=this.querySelector('.lw-rows');
    const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
    let shift=0,rows=[],span=0,step=0,th=0,gapPx=8,visible=true;
    const build=()=>{
      const mob=matchMedia('(max-width: 700px)').matches,R=+(this.getAttribute('rows')||(mob?4:3));
      rowsEl.innerHTML='';rows=[];
      th=parseFloat(getComputedStyle(rowsEl).getPropertyValue('--th'))||rowsEl.firstChild?.offsetHeight||120;
      const probe=document.createElement('div');probe.style.cssText='position:absolute;visibility:hidden;height:var(--th)';rowsEl.appendChild(probe);th=probe.offsetHeight;probe.remove();
      const tw=th*1.55;step=tw+gapPx;const W=rowsEl.clientWidth||innerWidth,lc=Math.ceil(W/step)+2;span=lc*step;
      for(let r=0;r<R;r++){const row=document.createElement('div');row.className='lw-row';row.setAttribute('role','presentation');
        const tiles=[];for(let c=0;c<lc;c++){const i=r*lc+c,l=L[(i+shift)%n],d=document.createElement('div');d.className='lw-tile';d.setAttribute('role','img');d.setAttribute('aria-label',l.name||'Client logo');d.style.backgroundImage=`url(${l.src})`;row.appendChild(d);tiles.push(d)}
        rowsEl.appendChild(row);rows.push(tiles)}
      draw(performance.now());
    };
    const draw=t=>{rows.forEach((tiles,r)=>{const off=RM?0:(t*(.028+r*.008)+r*step*.5)%span;tiles.forEach((d,c)=>{d.style.transform=`translate3d(${((c*step+off)%span)-step}px,0,0)`})})};
    const loop=t=>{if(visible)draw(t);if(hot)glow();requestAnimationFrame(loop)};
    new IntersectionObserver(es=>{visible=es[0].isIntersecting},{rootMargin:'100px'}).observe(rowsEl);
    let hot=false,glow=()=>{};
    this.querySelectorAll('.filters button').forEach(b=>b.addEventListener('click',()=>{
      this.querySelectorAll('.filters button').forEach(x=>x.setAttribute('aria-pressed',x===b));
      shift=b===this.querySelector('.filters button')?0:Math.floor(Math.random()*(n-1))+1;build()}));
    build();let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(build,150)});
    requestAnimationFrame(loop);
    if(matchMedia('(hover:hover) and (pointer:fine)').matches){
      let mx=0,my=0;
      glow=()=>{let any=false;for(const e of rowsEl.querySelectorAll('.lw-tile')){const r=e.getBoundingClientRect(),gx=mx-r.left,gy=my-r.top;
        if(r.width<2||gx<-560||gy<-560||gx>r.width+560||gy>r.height+560){e.style.removeProperty('--gx');continue}
        any=true;e.style.setProperty('--gx',gx+'px');e.style.setProperty('--gy',gy+'px')}
        root.classList.toggle('glow',any)};
      addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY;const r=root.getBoundingClientRect();hot=e.clientY>r.top-560&&e.clientY<r.bottom+560},{passive:true});
      document.addEventListener('pointerleave',()=>{hot=false;root.classList.remove('glow')});
    }
  }
}
customElements.define('crowd-logo-wall',CrowdLogoWall);
})();
