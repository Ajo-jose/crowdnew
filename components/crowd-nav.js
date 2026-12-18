/* <crowd-nav>: the Crowd navbar. Attributes: home="#hero" (logo link). Renders light DOM so site.css styles it. */
(function(){
const D=window.CROWD;
class CrowdNav extends HTMLElement{
  connectedCallback(){
    if(this.firstChild)return;
    const home=this.getAttribute('home')||'#hero';
    const links=D.nav.map(l=>`<li><a href="${l.href}">${l.label}</a></li>`).join('');
    this.innerHTML=`<header class="nav pad">
  <a href="${home}" class="logo" aria-label="Crowd home"><img src="${D.logo}" alt="Crowd" class="lg-img"></a>
  <ul>${links}</ul>
  <div class="r"><span class="lab lang mut">EN / 中文</span><a class="pill cta" href="${D.cta.href}" data-brief>${D.cta.label} <svg class="i" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 12L12 4M5.5 4H12V10.5"/></svg></a></div>
</header>`;
    this.rollLetters();this.frost();
    if(!document.querySelector('script[data-px]')){const s=document.createElement('script');s.src='/components/pixel-ink.js';s.dataset.px='';document.head.appendChild(s)}/* global pixel-ink hover on all black & white media */
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>this.mobile());else this.mobile();
  }
  /* links split into letters for the masked roll */
  rollLetters(){
    this.querySelectorAll('.nav ul a').forEach(a=>{const t=a.textContent;a.setAttribute('aria-label',t);a.innerHTML='<span class="rl" aria-hidden="true">'+[...t].map((c,i)=>`<span style="--i:${i}"><i>${c}</i><i>${c}</i></span>`).join('')+'</span>'});
  }
  /* sticky nav strip: frosted square tiles + cursor glow (desktop), shrink on scroll */
  frost(){
(()=>{const nav=document.querySelector('.nav');if(nav){const g=document.createElement('div');g.className='navgrid';const w=document.createElement('div');w.className='navglow';for(const e of [w,g]){e.setAttribute('aria-hidden','true');nav.prepend(e)}
  if(matchMedia('(hover:hover) and (pointer:fine)').matches){let q=0,mx=0,my=0;addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY;if(q)return;q=requestAnimationFrame(()=>{q=0;const r=nav.getBoundingClientRect(),hot=my<r.bottom+70;document.body.classList.toggle('navhot',hot);if(hot){w.style.setProperty('--gx',mx-r.left+'px');w.style.setProperty('--gy',my-r.top+'px')}})},{passive:true});document.addEventListener('pointerleave',()=>document.body.classList.remove('navhot'))}}
  const upd=()=>document.body.classList.toggle('navsolid',scrollY>innerHeight*.6);upd();addEventListener('scroll',upd,{passive:true})})();
  }
  /* mobile pill + menu sheet. Runs only under 992px. */
  mobile(){
    window.__MQ=window.__MQ||matchMedia('(max-width:991px)');
(()=>{const MQ=window.__MQ;if(!MQ)return;const $=s=>document.querySelector(s);
  const ARW='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 12L12 4M5.5 4H12V10.5"/></svg>';
  let pill=null,menu=null;
  const close=()=>{if(!menu)return;menu.classList.remove('on');pill.classList.remove('open');pill.querySelector('.mp-menu').setAttribute('aria-expanded','false');document.body.classList.remove('mm-open')};
  const build=()=>{if(pill)return;
    pill=document.createElement('div');pill.className='mpill';
    pill.innerHTML=`<a class="mp-cta" href="#cta">Start a project ${ARW}</a><button class="mp-menu" type="button" aria-label="Menu" aria-expanded="false" aria-controls="mmenu"><i></i><i></i></button>`;
    menu=document.createElement('div');menu.className='mmenu';menu.id='mmenu';menu.setAttribute('role','dialog');menu.setAttribute('aria-modal','true');menu.setAttribute('aria-label','Menu');
    const links=[...document.querySelectorAll('.nav ul a')].map((a,i)=>`<a href="${a.getAttribute('href')}" style="--i:${i}">${a.getAttribute('aria-label')||a.textContent}</a>`).join('');
    const soc=document.querySelector('.links .soc');
    menu.innerHTML=`<nav aria-label="Mobile">${links}</nav><div class="mm-meta"><span>EN / 中文</span><div class="mm-soc">${soc?[...soc.querySelectorAll('a')].slice(0,4).map(a=>`<a href="${a.getAttribute('href')}" aria-label="${a.getAttribute('aria-label')||a.textContent.trim()}">${a.querySelector('svg')?.outerHTML||''}</a>`).join(''):''}</div></div>`;
    document.body.append(menu,pill);
    const btn=pill.querySelector('.mp-menu');
    btn.addEventListener('click',ev=>{const on=!menu.classList.contains('on');if(!on){close();return}menu.classList.add('on');pill.classList.add('open');btn.setAttribute('aria-expanded','true');document.body.classList.add('mm-open');if(ev.detail===0)menu.querySelector('nav a')?.focus({preventScroll:true})});
    menu.addEventListener('click',e=>{if(e.target.closest('a'))close()});
    addEventListener('keydown',e=>{if(e.key==='Escape')close()});
    /* trap focus inside the open sheet + pill */
    addEventListener('keydown',e=>{if(e.key!=='Tab'||!menu.classList.contains('on'))return;const f=[...menu.querySelectorAll('a'),btn];const i=f.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus()}});
    /* Start a project opens the same brief dialog as desktop */
    pill.querySelector('.mp-cta').addEventListener('click',e=>{const d=document.querySelector('[data-brief]');if(d){e.preventDefault();close();d.click()}});
  };
  const teardown=()=>{close();pill?.remove();menu?.remove();pill=menu=null};
  const apply=()=>MQ.matches?build():teardown();apply();MQ.addEventListener('change',apply);
})();
  }
}
customElements.define('crowd-nav',CrowdNav);
})();
