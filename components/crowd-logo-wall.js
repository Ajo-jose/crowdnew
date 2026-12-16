/* <crowd-logo-wall>: scrolling headline + grid of client logo tiles with an orange pointer glow.
   Attributes: heading="Brands we've made an <b>impact</b> for." (wrap the accent word in <b>), filters="All,Energy,Other" (optional; needs logo.sector),
   columns="5". Logos come from window.CROWD.logos ([{src, name?, sector?}]) or el.logos = [...]. */
(function(){
const D=window.CROWD;
class CrowdLogoWall extends HTMLElement{
  connectedCallback(){ if(this.firstChild)return; this.render(); }
  set logos(v){ this._logos=v; if(this.isConnected){ this.innerHTML=''; this.render(); } }
  get logos(){ return this._logos||D.logos; }
  render(){
    const head=(this.getAttribute('heading')||"Brands we've made an <b>impact</b> for.").replace(/<b>/g,'<span class="or">').replace(/<\/b>/g,'</span>');
    const filters=(this.getAttribute('filters')||'').split(',').map(s=>s.trim()).filter(Boolean);
    const cols=this.getAttribute('columns');
    const tiles=this.logos.map(l=>`<div class="lw-tile" role="img" aria-label="${l.name||'Client logo'}" data-sector="${l.sector||''}" style="background-image:url(${l.src})"></div>`).join('');
    this.innerHTML=`<section class="lw" aria-label="Clients">
  <div class="lw-big"><h2 class="d"><span class="mqh"><span>${head}&nbsp;—&nbsp;</span><span aria-hidden="true">${head}&nbsp;—&nbsp;</span></span></h2></div>
  <div class="pad">${filters.length?`<div class="filters" role="group" aria-label="Filter clients">${filters.map((f,i)=>`<button type="button" aria-pressed="${i===0}">${f}</button>`).join('')}</div>`:''}
  <div class="lw-grid"${cols?` style="grid-template-columns:repeat(${+cols},1fr)"`:''}>${tiles}</div></div>
</section>`;
    const root=this.querySelector('.lw');
    this.querySelectorAll('.filters button').forEach(b=>b.addEventListener('click',()=>{
      this.querySelectorAll('.filters button').forEach(x=>x.setAttribute('aria-pressed',x===b));
      const f=b.textContent;this.querySelectorAll('.lw-tile').forEach(t=>{t.hidden=!(f===filters[0]||t.dataset.sector===f)});
    }));
    if(matchMedia('(hover:hover) and (pointer:fine)').matches){
      let q=0,mx=0,my=0;const tl=[...this.querySelectorAll('.lw-tile')];
      const go=()=>{q=0;let any=false;for(const e of tl){const r=e.getBoundingClientRect(),gx=mx-r.left,gy=my-r.top;
        if(r.width<2||gx<-560||gy<-560||gx>r.width+560||gy>r.height+560){e.style.removeProperty('--gx');continue}
        any=true;e.style.setProperty('--gx',gx+'px');e.style.setProperty('--gy',gy+'px')}
        root.classList.toggle('glow',any)};
      addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY;if(!q)q=requestAnimationFrame(go)},{passive:true});
      addEventListener('scroll',()=>{if(!q)q=requestAnimationFrame(go)},{passive:true});
      document.addEventListener('pointerleave',()=>root.classList.remove('glow'));
    }
  }
}
customElements.define('crowd-logo-wall',CrowdLogoWall);
})();
