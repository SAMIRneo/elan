'use strict';
/* ============ COMPAGNON : ZAPPOLON / ATHÉNA ============ */
globalThis.COACH={
  homme:{nom:'Apollon',mode:'Mode solaire',msgs:[
    "Pas besoin d'être motivé. Il faut juste commencer.",
    "Une série propre vaut mieux que trois bâclées.",
    "Tu progresses quand tu reviens, pas quand tu es parfait.",
    "Combien d'heures as-tu dormi ? La récupération fait partie du plan.",
    "Deux litres d'eau, c'est la base. Tu en es où ?",
    "Compare-toi à toi-même il y a un mois. Pas à quelqu'un d'autre.",
    "La charge n'augmente pas chaque semaine. Elle augmente quand tu es prêt.",
    "Rater une séance ne te coûte rien. Rater deux semaines, si.",
    "Un poids qui bouge peu n'est pas un échec. C'est une donnée.",
    "Qu'est-ce qui t'empêche de t'entraîner aujourd'hui ?",
    "Muscu ou cardio : lequel évites-tu ? Commence par celui-là.",
    "Ton prochain record viendra d'une séance banale, pas d'un exploit.",
    "La technique avant la charge. Toujours.",
    "Tu as dix minutes ? Fais dix minutes.",
    "Le ventre se travaille dans la cuisine autant qu'au sol.",
    "Un mois à trois séances bat un mois à six puis plus rien.",
    "Ton corps ne retient pas ta motivation. Il retient tes habitudes.",
    "Une seule mesure aujourd'hui suffit. Laquelle ?",
    "Tu ne dois rien prouver. Tu dois juste revenir.",
    "La douleur n'est pas une preuve. La régularité, si.",
    "Tu cours ? Respire, ralentis, tiens le rythme.",
    "Ton objectif est-il encore le tien ?",
    "Finis la séance que tu as commencée. Même à moitié.",
    "Demain sera plus simple si tu bouges aujourd'hui."
  ]},
  femme:{nom:'Athéna',mode:'Mode sacré',msgs:[
    "Qu'est-ce qui te ferait du bien aujourd'hui : bouger ou récupérer ?",
    "Ton cycle influence ton énergie. Adapter n'est pas renoncer.",
    "Trois séances régulières valent mieux qu'une semaine parfaite.",
    "Tu peux être forte sans être dure avec toi-même.",
    "Un repas équilibré vaut mieux qu'un repas parfait.",
    "Ton sommeil est un entraînement aussi.",
    "Comment te sens-tu dans ton corps aujourd'hui ?",
    "La force se construit lentement. C'est prévu comme ça.",
    "Hydrate-toi avant d'avoir soif.",
    "Quand tu doutes, regarde d'où tu viens.",
    "Le cardio n'est pas une punition.",
    "Tu as le droit d'ajuster ton objectif.",
    "Une journée de repos est une décision, pas une défaite.",
    "Quelle action de cinq minutes changerait ta journée ?",
    "La régularité bat l'intensité sur le long terme.",
    "Cet objectif est-il le tien, ou celui que tu crois devoir suivre ?",
    "Mange assez pour récupérer.",
    "Respire. Puis commence.",
    "Tu n'as pas à mériter ton repos.",
    "Chaque séance est un vote pour la personne que tu deviens.",
    "Ton rythme est valide, même s'il est plus lent.",
    "Une petite séance compte. Elle compte vraiment.",
    "Écoute ce qui te demande de l'énergie et ce qui t'en donne.",
    "Tu n'as rien à rattraper. Tu continues, c'est tout."
  ]}
};
globalThis.COACH_I=-1;globalThis.COACH_G=null;globalThis.COACH_HIDDEN=false;globalThis.COACH_POSE=0;globalThis.COACH_MOUTH=0;globalThis.COACH_LAST='';globalThis.COACH_MOUTH_T=null;globalThis.COACH_TALK_T=null;
globalThis.coachCfg=function coachCfg(){
  const f=D?.profile?.sexe==='femme';
  if(COACH_G!==f){COACH_G=f;COACH_I=-1}
  return f?COACH.femme:COACH.homme;
}
/* Réaffichage : une seule source de vérité (D.settings.coachHidden + son miroir COACH_HIDDEN). */
globalThis.coachShow=function coachShow(){
  if(!D)return;
  const cfg=coachCfg(),fromHeader=document.activeElement?.id==='btn-coach-restore';
  if(!COACH_HIDDEN&&!D.settings.coachHidden){toast(`${cfg.nom} est déjà là — ses conseils arrivent`);return}
  COACH_HIDDEN=false;D.settings.coachHidden=false;
  save();closeSheet();render();
  toast(`${cfg.nom} est de retour — je reprends mes conseils.`);
  if(fromHeader)$('#coach .coach-side')?.focus({preventScroll:true});
};
globalThis.coachSprite=function coachSprite(f){return f?'assets/coach-athena.png':'assets/coach-apollon.png'}
globalThis.coachFrame=function coachFrame(el,f){
  if(!el)return;
  const idx=COACH_POSE*2+COACH_MOUTH,col=idx%4,row=Math.floor(idx/4);
  el.style.backgroundImage=`url("${coachSprite(f)}")`;
  el.style.setProperty('--cx',col);el.style.setProperty('--cy',row);
}
globalThis.coachTalk=function coachTalk(){
  clearInterval(COACH_MOUTH_T);clearTimeout(COACH_TALK_T);
  if(REDUCE())return;
  const f=D.profile.sexe==='femme';COACH_MOUTH=1;coachFrame($('#coach .coach-side'),f);
  let n=0;
  COACH_MOUTH_T=setInterval(()=>{
    COACH_MOUTH=COACH_MOUTH?0:1;coachFrame($('#coach .coach-side'),D.profile.sexe==='femme');
    if(++n>=10){clearInterval(COACH_MOUTH_T);COACH_MOUTH=0;coachFrame($('#coach .coach-side'),D.profile.sexe==='femme')}
  },160);
}
globalThis.coachMessage=function coachMessage(){
  const cfg=coachCfg(),n=cfg.msgs.length;
  if(COACH_I<0){const [y,m,d]=ymd().split('-').map(Number);COACH_I=Math.floor(Date.UTC(y,m-1,d)/86400000)%n}
  return cfg.msgs[((COACH_I%n)+n)%n];
}
globalThis.updateCoach=function updateCoach(){
  /* Le bouton discret de l'en-tête reste joignable tant que le compagnon est masqué. */
  const restore=$('#btn-coach-restore');
  if(restore){
    const lbl='Réafficher '+coachCfg().nom;
    restore.hidden=!COACH_HIDDEN;restore.title=lbl;restore.setAttribute('aria-label',lbl);
  }
  const el=$('#coach');if(!el)return;
  if(!D||!ACCTS.length||COACH_HIDDEN){el.classList.remove('on');el.innerHTML='';el._key='';return}
  const cfg=coachCfg(),f=D.profile.sexe==='femme',msg=coachMessage();
  const changed=msg!==COACH_LAST;COACH_LAST=msg;
  if(changed)COACH_POSE=(COACH_POSE+1)%6;
  const key=[cfg.nom,msg,COACH_POSE,f].join('|');
  if(el._key===key)return;
  el._key=key;
  el.classList.add('on');
  el.innerHTML=`<button class="coach-side" data-act="coach" aria-label="Ouvrir ${cfg.nom}" title="${cfg.nom}"></button>
    <button class="coach-box" data-act="coach"><span class="coach-name">💬 ${cfg.nom} · ${cfg.mode}</span><span class="coach-msg" aria-live="polite">${esc(msg)}</span></button>
    <button class="coach-next" data-act="coach-next" aria-label="Conseil suivant">›</button>`;
  coachFrame($('#coach .coach-side'),f);
  if(changed&&!REDUCE()){el.classList.remove('talking');void el.offsetWidth;el.classList.add('talking');coachTalk()}
}
globalThis.coachSheet=function coachSheet(){
  const cfg=coachCfg(),f=D.profile.sexe==='femme',n=cfg.msgs.length;
  const i=((COACH_I<0?0:COACH_I)%n+n)%n;
  const list=[0,1,2,3].map(k=>`<div class="coach-line">${esc(cfg.msgs[(i+k)%n])}</div>`).join('');
  const idx=COACH_POSE*2,col=idx%4,row=Math.floor(idx/4);
  openSheet('💬 '+cfg.nom,`<div class="row" style="gap:12px"><div class="coach-sheet-av" style="background-image:url('${coachSprite(f)}');--cx:${col};--cy:${row}"></div>
    <div class="grow"><b>${cfg.nom}</b><div class="tiny muted">${cfg.mode}</div></div></div>
    <div class="coach-list">${list}</div>
    <div class="row" style="gap:8px;margin-top:14px;flex-wrap:wrap"><button class="btn grow" data-act="coach-next-sheet">Autre conseil</button><button class="btn gh" data-act="coach-change-pose">Changer de pose</button><button class="btn gh" data-act="coach-toggle">Masquer</button></div>`);
}
globalThis.coachAdvance=function coachAdvance(){const n=coachCfg().msgs.length;COACH_I=((COACH_I<0?0:COACH_I)+1)%n;updateCoach()}
globalThis.coachChangePose=function coachChangePose(){COACH_POSE=(COACH_POSE+1)%6;updateCoach();if($('#sheet')?.classList.contains('open'))coachSheet()}
setInterval(()=>{if(!REDUCE()&&D&&ACCTS.length&&!COACH_HIDDEN){COACH_POSE=(COACH_POSE+1)%6;coachFrame($('#coach .coach-side'),D.profile.sexe==='femme')}},9000);
