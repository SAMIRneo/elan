'use strict';
globalThis.enhanceA11y=function enhanceA11y(){
  $$('input,select,textarea').forEach(el=>{
    if(el.getAttribute('aria-label')||el.getAttribute('aria-labelledby'))return;
    const lab=el.previousElementSibling;
    if(lab&&lab.tagName==='LABEL'){el.setAttribute('aria-label',lab.textContent.trim());return}
    const box=el.parentElement?.previousElementSibling;
    if(box&&box.tagName==='LABEL'){el.setAttribute('aria-label',box.textContent.trim());return}
    if(el.placeholder)el.setAttribute('aria-label',el.placeholder);
  });
  $$('.seg button,.chk,.ptoggle,.avatarpick,.grp-chips button').forEach(b=>b.setAttribute('aria-pressed',b.classList.contains('on')?'true':'false'));
  $$('.nb').forEach(b=>{if(b.classList.contains('on'))b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
  $$('[data-act="mood"]').forEach(b=>b.setAttribute('aria-label',`Humeur ${b.dataset.v} sur 5`));
  $$('[data-act^="avis"],[data-act="wavis"],[data-act="cavis"]').forEach(b=>b.setAttribute('aria-label',`Note ${b.dataset.v} étoiles`));
  $$('[data-act="setavatar"]').forEach(b=>b.setAttribute('aria-label',b.dataset.label||'Avatar'));
}
globalThis._shellKey='';
globalThis.focusSig=el=>el&&el.dataset?[el.tagName,el.dataset.act||'',el.dataset.v||'',el.dataset.go||''].join('|'):'';
globalThis.render=function render(){
  const fn=VIEWS[VIEW]||VIEWS.today,y=window.scrollY;
  const key=[D?.profile?.photo,equipped('banner'),equipped('frame'),equipped('title'),D?.settings?.theme,I18N.lang,JSON.stringify(D?.settings?.pal),VIEW,ACCTS.length,D?.profile?.prenom].join('|');
  const view=$('#view'),same=key===_shellKey,sig=focusSig(document.activeElement);
  if(same&&view){
    view.innerHTML=fn(); // actions fréquentes : on ne reconstruit que la vue
  }else{
    _shellKey=key;
    $('#app').innerHTML=`<div class="wrap">${bannerHTML()}${header()}<main id="view">${fn()}</main></div>`+nav();
  }
  if(sig&&same&&!$('#sheet')?.classList.contains('open')){
    const cand=$$('button,input,select,textarea').find(x=>focusSig(x)===sig);
    cand?.focus({preventScroll:true});
  }
  applyTheme();enhanceA11y();updateCoach();animateCounts();applyI18n($('#app'));
  // on garde la position de scroll sans forcer de reflow synchrone après innerHTML
  if(y>0)requestAnimationFrame(()=>{
    const max=Math.max(0,document.documentElement.scrollHeight-window.innerHeight);
    if(max>0)window.scrollTo({top:Math.min(y,max),behavior:'instant'});
  });
}
globalThis.navigate=function navigate(v){
  if(VIEW==='cardio'&&v!=='cardio'&&globalThis.gpsStop)globalThis.gpsStop();
  VIEW=v;render();
  const h=$('#view h1');if(h){h.tabIndex=-1;h.focus({preventScroll:true})}
  window.scrollTo({top:0,behavior:'instant'});
}
addEventListener('hashchange',()=>{
  const v=location.hash.slice(1);
  if(v&&VIEWS[v]&&v!==VIEW)navigate(v);
});
