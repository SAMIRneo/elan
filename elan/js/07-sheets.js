'use strict';
/* ---------- Menus / modales ---------- */
globalThis.moreSheet=function moreSheet(){
  const extra=[['exos','Exercices'],['academy','Académie'],['shop','Boutique'],['nutrition','Nutrition'],['defis','Défis'],['pantheon','Badges']];
  if(D.profile.sexe==='femme')extra.push(['cycle','Cycle']);
  extra.push(['profil','Profil'],['compte','Changer de compte']);
  openSheet('Menu',`<div class="row between" style="margin-bottom:12px"><span class="small muted">Solde</span><span class="gempill">💎 ${D.gems||0}</span></div>
    <div class="grid2">${extra.map(([id,l])=>`<button class="btn" style="justify-content:flex-start" ${id==='compte'?'data-act="compte"':`data-go="${id}"`}>${l}</button>`).join('')}</div>`);
}
globalThis.colorsSheet=function colorsSheet(){
  const sh=$('#sheet'),ret=sh?.classList.contains('open')?sh.dataset.return:null;
  const dark=D.settings.theme==='dark',p=D.settings.pal[dark?'dark':'light'];
  const themes=THEMES.map((t,i)=>{
    const c=t[dark?'d':'l'],on=p.bg===c.bg&&p.ac===c.ac;
    return `<button class="pill ${on?'ac':''}" data-act="theme-preset" data-i="${i}" aria-pressed="${on}" aria-label="Thème ${esc(t.n)}"><span style="display:inline-block;width:12px;height:12px;border-radius:4px;background:${c.bg};border:1px solid var(--line2)"></span><span style="color:${themeColor(c.ac,dark).c}">■ ${esc(t.n)}</span></button>`;
  }).join('');
  const acText=themeColor(p.ac,dark).c;
  openSheet('Couleurs',`<p class="small muted">Fond et couleur d'action. Réglages séparés pour le mode ${dark?'sombre':'clair'}.</p>
    <div class="row between" style="margin:12px 0 8px"><b class="small">Mode ${dark?'sombre':'clair'}</b><button class="btn sm gh" data-act="theme">Basculer</button></div>
    <div class="row" style="margin-bottom:14px;gap:8px">
      <div class="grow" id="prev-bg" style="background:${p.bg};color:${luminance(p.bg)<.18?'#fff':'#000'};border:1px solid var(--line);border-radius:12px;padding:10px;text-align:center;font-weight:900">Fond</div>
      <div class="grow" id="prev-ac" style="background:${acText};color:${luminance(acText)<.18?'#fff':'#000'};border-radius:12px;padding:10px;text-align:center;font-weight:900">Boutons</div>
    </div>
    <label class="f">Thèmes</label><div class="row wrap">${themes}</div>
    <label class="f">Fond de l’app</label>
    <div class="row" style="gap:8px"><input type="color" id="col-bg" class="f" value="${p.bg}" data-act="bg-custom" aria-label="Fond libre"><button class="btn sm" data-act="pick-bg" aria-label="Choisir le fond">Choisir</button></div>
    <label class="f">Actions</label>
    <div class="row" style="gap:8px"><input type="color" id="col-ac" class="f" value="${p.ac}" data-act="accent-custom" aria-label="Couleur des actions"><button class="btn sm" data-act="pick-ac" aria-label="Choisir la couleur d'action">Choisir</button></div>
    <p class="tiny muted" style="margin-top:10px">Les couleurs sont sauvegardées automatiquement, séparément pour chaque mode.</p>`);
  if(ret)$('#sheet').dataset.return=ret;
}
globalThis.setPal=function setPal(k,v){
  if(!/^#[0-9a-f]{6}$/i.test(v))return;
  const mode=D.settings.theme==='dark'?'dark':'light';
  if(k==='ac'){
    const cur=themeColor(v,mode==='dark').c,bg=D.settings.pal[mode].bg;
    if(luminanceRatio(cur,bg)<3){toast('Cette couleur est trop peu lisible — choisis-en une autre');colorsSheet();return}
  }
  D.settings.pal[mode][k]=v;applyTheme();save();
  const pre=$('#prev-'+k),c=k==='ac'?themeColor(v,mode==='dark').c:v;
  if(pre){pre.style.background=c;pre.style.color=luminance(c)<.18?'#fff':'#000'}
}
globalThis.accountSheet=function accountSheet(){
  openSheet('Comptes',`<div>${ACCTS.map(a=>`<div class="list-row"><div class="grow"><b>${esc(a.nom)}</b>${a.id===CUR?'<div class="tiny ac">actif</div>':''}</div>
    <button class="btn sm" data-act="useacct" data-id="${esc(a.id)}">${a.id===CUR?'Actif':'Ouvrir'}</button>
    ${ACCTS.length>1?`<button class="btn sm gh" data-act="delacct" data-id="${esc(a.id)}" aria-label="Supprimer ${esc(a.nom)}">×</button>`:''}</div>`).join('')}</div>
    <button class="btn pri block" style="margin-top:8px" data-act="newacct">＋ Nouveau compte</button>
    <button class="btn block" style="margin-top:8px" data-act="hevy">Importer depuis Hevy</button>`);
}
globalThis.onboarding=function onboarding(){
  return `<div class="wrap" style="padding-top:48px">
    <div class="center"><div class="logo" style="justify-content:center;font-size:32px">élan<span class="dotac"></span></div>
      <p class="sub" style="margin-top:8px">Musculation, cardio, régularité.</p></div>
    <div class="card" style="margin-top:28px">
      <b>Comment t'appelles-tu ?</b><input class="f" id="ob-prenom" placeholder="Prénom" style="margin-top:8px">
      <label class="f">Sexe</label><select class="f" id="ob-sexe"><option value="homme">Homme</option><option value="femme">Femme</option></select>
      <div class="grid2"><div><label class="f">Âge</label><input class="f" id="ob-age" type="text" value="28"></div>
        <div><label class="f">Taille (cm)</label><input class="f" id="ob-taille" type="text" value="175"></div></div>
      <label class="f">Poids (kg)</label><input class="f" id="ob-poids" type="text" inputmode="decimal" value="75">
      <label class="f">Objectif</label><input class="f" id="ob-objectif" value="Progresser">
      <div class="grid2"><div><label class="f">Muscu / sem.</label><input class="f" id="ob-rm" type="text" value="3"></div>
        <div><label class="f">Cardio / sem.</label><input class="f" id="ob-rc" type="text" value="2"></div></div>
      <button class="btn pri block" style="margin-top:16px;min-height:56px" data-act="obdone">C'est parti →</button>
    </div>
  </div>`;
}
/* ============ MODALES ============ */
globalThis.openSheet=function openSheet(title,html){
  const sh=$('#sheet'),prev=document.activeElement;
  if(sh._trap)document.removeEventListener('keydown',sh._trap);
  sh.innerHTML=`<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title"><div class="grab"></div><div class="sh-head"><h2 id="sheet-title">${esc(title)}</h2><button class="icobtn" data-act="close" aria-label="Fermer">✕</button></div>${html}</div>`;
  sh.classList.add('open');
  sh.dataset.return=prev?.id||'';
  sh._returnEl=prev;
  ['#app','#coach'].forEach(sel=>{const el=$(sel);if(el){el.inert=true;el.setAttribute('aria-hidden','true')}});
  sh._trap=e=>{
    if(e.key==='Escape'){e.preventDefault();closeSheet();return}
    if(e.key!=='Tab')return;
    const f=$$('#sheet button,#sheet input,#sheet select,#sheet textarea').filter(x=>!x.disabled&&x.getClientRects().length);
    if(!f.length)return;
    const first=f[0],last=f[f.length-1];
    if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
    else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
  };
  document.addEventListener('keydown',sh._trap);
  enhanceA11y();applyI18n(sh);
  requestAnimationFrame(()=>sh.querySelector('button,input,select,textarea')?.focus());
}
globalThis.closeSheet=function closeSheet(){
  const sh=$('#sheet'),was=sh.classList.contains('open'),ret=sh._returnEl||document.getElementById(sh.dataset.return||'');
  if(sh._trap){document.removeEventListener('keydown',sh._trap);sh._trap=null}
  ['#app','#coach'].forEach(sel=>{const el=$(sel);if(el){el.inert=false;el.removeAttribute('aria-hidden')}});
  sh.classList.remove('open');
  setTimeout(()=>{if(!sh.classList.contains('open'))sh.innerHTML=''},200);
  if(was&&ret&&typeof ret.focus==='function')ret.focus();
}
globalThis.commit=function commit(){syncBadges();save();render()}
globalThis.val=function val(id){return $(id)?.value??''}
globalThis.numv=id=>num(val(id));

globalThis._lastAct={};
