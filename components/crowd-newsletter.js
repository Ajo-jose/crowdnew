/* <crowd-newsletter>: global "Free monthly insights." section. Same on every page.
   Optional attributes: heading="Free monthly insights." · cta="Subscribe now" · action="https://…" (POST endpoint; without it the form only shows the thank-you state) */
(function(){
const ARW='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M4 12L12 4M5.5 4H12V10.5"/></svg>';
class CrowdNewsletter extends HTMLElement{
  connectedCallback(){
    if(this.firstChild)return;
    const h=this.getAttribute('heading')||'Free monthly insights.',c=this.getAttribute('cta')||'Subscribe now',act=this.getAttribute('action')||'';
    this.innerHTML=`<section class="cnl" id="newsletter" aria-label="Newsletter"><h2 class="cnl-h d">${h}</h2>
<form class="cnl-f" novalidate><label class="cnl-l" for="cnl-e">Email address</label><input id="cnl-e" class="cnl-i" type="email" name="email" placeholder="Your email" autocomplete="email" required><button class="pill cnl-b" type="submit">${c} ${ARW}</button></form><p class="cnl-m" role="status" aria-live="polite"></p></section>`;
    const f=this.querySelector('.cnl-f'),i=this.querySelector('.cnl-i'),m=this.querySelector('.cnl-m');
    f.addEventListener('submit',async e=>{e.preventDefault();
      if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(i.value.trim())){m.textContent='Please enter a valid email address.';m.className='cnl-m err';i.focus();return}
      if(act){try{await fetch(act,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:i.value.trim()})})}catch(err){m.textContent='Something went wrong. Please try again.';m.className='cnl-m err';return}}
      m.textContent='Thanks, you are on the list.';m.className='cnl-m ok';f.classList.add('done');i.value=''});
    const g=window.gsap;
    if(g&&window.ScrollTrigger&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
      const s=this.querySelector('.cnl');g.from(s.children,{y:30,opacity:0,duration:.9,stagger:.08,ease:'power3.out',scrollTrigger:{trigger:s,start:'top 85%',once:true}})}
  }
}
customElements.define('crowd-newsletter',CrowdNewsletter);
})();
