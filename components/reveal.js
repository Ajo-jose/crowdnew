/* Global text reveal for inner pages, matching Home. HOUSE RULE:
     - titles (h1.d, h2.d): masked character rise, never the scramble;
     - body / sub text (<p>): the Cursor Scramble loading effect (components/type-scramble.js), never on titles.
   Opt out per element with data-reveal="off" (titles) or data-scramble="off" (body).
   Title reveal:
   Every display title (h1.d, h2.d) outside the shared components (nav, footer, next, newsletter, logo wall) is split into masked characters (.mk.ch > .mi, styled in site.css)
   and rises in, letter by letter, when it scrolls into view. Plays once. Titles added later (e.g. Team filters) are picked up too.
   Opt out with data-reveal="off" on the heading. Reduced motion: titles are shown as-is.
   Screen readers get the original text through aria-label; the split copy is aria-hidden (same as Home). */
(()=>{
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const SEL='h1.d,h2.d',SKIP='crowd-nav,crowd-footer,crowd-next,crowd-newsletter,crowd-logo-wall,.ft,.lw,.nx';
const css=document.createElement('style');
css.textContent='.rvt .wd,.rvt .mk.ch,.rvt .mi{display:inline-block!important;text-indent:0}.rvt .mi{transform:translateY(150%);transition:transform .8s cubic-bezier(.7,0,.15,1)}.rvt.rvt-on .mi{transform:none;transition-delay:var(--d,0s)}'+
'@media(prefers-reduced-motion:reduce){.rvt .mi{transform:none!important;transition:none!important}}';
document.head.appendChild(css);
/* same split as Home's maskChars: words stay whole, inline markup (<em>, <span class=or>) is kept, <br> is left alone */
const split=el=>{
  const t=el.textContent.replace(/\s+/g,' ').trim();if(t&&!el.hasAttribute('aria-label'))el.setAttribute('aria-label',t);
  const walk=n=>{[...n.childNodes].forEach(c=>{
    if(c.nodeType===3){const f=document.createDocumentFragment();
      c.textContent.split(/(\s+)/).forEach(w=>{if(!w)return;if(/^\s+$/.test(w)){f.appendChild(document.createTextNode(w));return}
        const wd=document.createElement('span');wd.className='wd';wd.setAttribute('aria-hidden','true');
        [...w].forEach(ch=>{const m=document.createElement('span');m.className='mk ch';const mi=document.createElement('span');mi.className='mi';mi.textContent=ch;m.appendChild(mi);wd.appendChild(m)});
        f.appendChild(wd)});
      c.replaceWith(f)}
    else if(c.nodeType===1&&c.tagName!=='BR'&&c.tagName!=='SMALL')walk(c)})};
  walk(el);
  el.querySelectorAll('.mi').forEach((m,j)=>m.style.setProperty('--d',(.08+Math.min(j,40)*.018).toFixed(3)+'s'))};
/* a title plays once its top passes 88% of the screen; titles already scrolled past play too, so a fast scroll never leaves one hidden */
const pending=new Set();let tk=0;
const check=()=>{tk=0;const lim=innerHeight*.88;pending.forEach(el=>{if(el.getBoundingClientRect().top<lim){el.classList.add('rvt-on');pending.delete(el)}})};
const ask=()=>{if(!tk&&pending.size)tk=requestAnimationFrame(check)};
addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);
const prep=el=>{if(el.dataset.rvt||el.dataset.reveal==='off'||el.closest(SKIP))return;el.dataset.rvt='1';if(RM)return;split(el);el.classList.add('rvt');/* let the hidden state paint first, or titles already on screen would skip the animation */setTimeout(()=>{pending.add(el);ask()},120)};
const scan=root=>{if(root.matches&&root.matches(SEL))prep(root);root.querySelectorAll&&root.querySelectorAll(SEL).forEach(prep)};
/* body copy: mark paragraphs for the scramble, then let type-scramble.js play them as they come into view */
const BODY='p',BSKIP=SKIP+',[data-scramble="off"],[aria-live],.lab,form,.sof-q,.svf-q,.fq,[hidden],.ts-t';
const markBody=root=>{let n=0;(root.querySelectorAll?root:document).querySelectorAll(BODY).forEach(p=>{if(p.hasAttribute('data-scramble')||p.closest(BSKIP)||!p.textContent.trim())return;p.setAttribute('data-scramble','');n++});
  if(root.matches&&root.matches(BODY)&&!root.hasAttribute('data-scramble')&&!root.closest(BSKIP)&&root.textContent.trim()){root.setAttribute('data-scramble','');n++}return n};
const runBody=()=>(document.fonts?document.fonts.ready:Promise.resolve()).then(()=>{if(window.TypeScramble)window.TypeScramble.scan();else if(!document.querySelector('script[src*="type-scramble"]')){const s=document.createElement('script');s.src='/components/type-scramble.js';document.head.appendChild(s)}});
const go=()=>{scan(document);markBody(document);runBody();new MutationObserver(ms=>{let b=0;ms.forEach(x=>x.addedNodes.forEach(n=>{if(n.nodeType!==1||n.closest('.ts-w,[data-scramble]'))return;scan(n);b+=markBody(n)}));if(b)runBody()}).observe(document.body,{childList:true,subtree:true});setInterval(ask,400)};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
})();
