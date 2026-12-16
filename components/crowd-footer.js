/* <crowd-footer>: the Crowd footer. Add the `globe` attribute on pages that run the office globe (Home). */
(function(){
const D=window.CROWD;
class CrowdFooter extends HTMLElement{
  connectedCallback(){
    if(this.firstChild)return;
    const fl=D.footerLinks.map(l=>`<a href="${l.href}">${l.label}</a>`).join('');
    const ll=D.legal.map(l=>`<a href="${l.href}">${l.label}</a>`).join('');
    const globe=this.hasAttribute('globe');
    this.innerHTML=`<footer class="ft" id="foot" data-s="foot">
  <div class="ft-top pad">
    <div class="ft-lead"><h2 class="ft-tag">${D.tagline}</h2>
      <div class="nl"><p>${D.newsletter}</p><form id="nlf"><label for="em" style="position:absolute;left:-9999px">Email</label><input id="em" type="email" placeholder="Email" required><button>Subscribe</button></form><p class="lab mut" id="nlm" style="margin-top:8px"></p><img class="iso" src="a/iso.svg" alt="ISO 42001 and ISO 27001 certified"></div></div>
    <nav class="links" aria-label="Footer"><div class="lk">${fl}</div>${D.socials}</nav>
  </div>
${globe?`
  <div class="world pad">
    <div class="ft-side"><div class="cities" id="cities" hidden></div><p class="walkhint lab">Use arrow keys to explore our offices</p></div>
    <div class="globe" id="globe"><img class="planet" id="planet" src="a/planet.png" alt="Low-poly planet with Crowd office landmarks; the orange Burj Khalifa marks Dubai HQ"><canvas id="g3d" aria-hidden="true"></canvas></div>
    <div class="city" aria-live="polite" id="city"></div>
  </div>
`:''}
    <div class="legal pad"><p>${D.copyright}</p><p>${D.companyNo}</p><nav aria-label="Legal">${ll}</nav></div>
${globe?`
  <button class="explore" id="explore" hidden></button>
`:''}
</footer>`;
  }
}
customElements.define('crowd-footer',CrowdFooter);
})();
