'use strict';
/* =========================================================
   ÉLAN — muscu • cardio • streak — v4 (reconstruction)
   ========================================================= */
globalThis.$=(s,r=document)=>r.querySelector(s);
globalThis.$$=(s,r=document)=>[...r.querySelectorAll(s)];
globalThis.uid=()=>Math.random().toString(36).slice(2,10);
globalThis.clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
/* accepte « 22,5 » comme 22.5 (clavier français) */
globalThis.num=v=>{const x=typeof v==='number'?v:parseFloat(String(v??'').replace(/,/g,'.').replace(/\s/g,''));return Number.isFinite(x)?x:0};
globalThis.fmtNum=v=>{const n=num(v);return Number.isInteger(n)?String(n):String(Math.round(n*100)/100).replace('.',',')};
/* une série : nombre strictement positif, borné, au plus 2 décimales, chaîne propre */
globalThis.setVal=v=>{const n=num(v);return Number.isFinite(n)&&n>0?String(Math.round(Math.min(n,100000)*100)/100):''};
globalThis.ymd=function ymd(d=new Date()){const z=new Date(d.getTime()-d.getTimezoneOffset()*60000);return z.toISOString().slice(0,10)}
globalThis.dayAdd=function dayAdd(s,n){const d=new Date(s+'T12:00:00');d.setDate(d.getDate()+n);return ymd(d)}
globalThis.fmtDate=function fmtDate(s,o={}){return new Date(s+'T12:00:00').toLocaleDateString('fr-FR',o)}
globalThis.fmtMin=function fmtMin(m){m=Math.round(m||0);return m>=60?Math.floor(m/60)+'h'+String(m%60).padStart(2,'0'):m+' min'}
globalThis.esc=function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
globalThis.toast=function toast(msg,field){
  const t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove('show'),2200);
  if(field&&field.setAttribute){
    field.setAttribute('aria-invalid','true');
    let e=field.parentElement?.querySelector('.field-error');
    if(!e){e=document.createElement('div');e.className='field-error';e.setAttribute('role','alert');field.parentElement?.appendChild(e)}
    if(e)e.textContent=msg;
    clearTimeout(field._et);field._et=setTimeout(()=>{e?.remove();field.removeAttribute('aria-invalid')},5000);
  }
}
/* Confirmation destructive : feuille native (Annuler / Confirmer), pas de window.confirm natif. */
globalThis.confirmState={msg:'',resolve:null};
globalThis.confirmDialog=function confirmDialog(msg,opts){
  return new Promise(res=>{
    globalThis.confirmState={msg,resolve:res};
    openSheet('Confirmation',`
      <div class="card"><b>${esc(msg)}</b></div>
      <div class="row" style="margin-top:12px;gap:8px">
        <button class="btn gh grow" data-act="cf-no">Annuler</button>
        <button class="btn danger grow" data-act="cf-yes">${esc(opts&&opts.danger?'Confirmer la suppression':'Confirmer')}</button>
      </div>`);
  });
}
/* Pas de confettis : la validation reste silencieuse. */
globalThis.burst=function burst(){}

/* ============ ATHLETE OS — icônes & indicateurs ============ */
globalThis.ICONS={
  cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/><path d="M9 15.5l2 2 4-4"/>',
  mus:'<path d="M6.5 6.5v11M3 9v6M17.5 6.5v11M21 9v6M6.5 12h11"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  run:'<circle cx="15" cy="4.5" r="1.8"/><path d="M13.5 8.5L10 11l3 2 1 4M10 11L6.5 12M15 11l3 1M9 21l2-4M17 21l-2-4"/>',
  chart:'<path d="M4 20V10M10 20V4M16 20v-7M21 20V8"/>',
  flame:'<path d="M12 3s5 4 5 9a5 5 0 0 1-10 0c0-2 1-3 1-3s0 3 2 3c0-4 2-9 2-9z"/>',
  gem:'<path d="M6 3h12l4 6-10 12L2 9z"/><path d="M2 9h20M6 3l4 6 2 12M18 3l-4 6-2 12"/>',
  target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
  check:'<path d="M4 12l5 5L20 6"/>',
  moon:'<path d="M20 15.5A8.5 8.5 0 0 1 8.5 4 8.5 8.5 0 1 0 20 15.5z"/>',
  palette:'<circle cx="12" cy="12" r="9"/><circle cx="8" cy="9" r="1.3"/><circle cx="15" cy="8" r="1.3"/><circle cx="16.5" cy="14" r="1.3"/><path d="M12 21a4 4 0 0 0 3-6.5"/>',
  menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>',
  bolt:'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
  trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14"/>',
  star:'<path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9z"/>',
  crown:'<path d="M3 18l2-11 5 4 2-7 2 7 5-4 2 11z"/>',
  shield:'<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/>',
  heart:'<path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
  down:'<path d="M12 3v12M7 11l5 5 5-5M4 21h16"/>',
  up:'<path d="M12 21V9M7 13l5-5 5 5M4 3h16"/>',
  chev:'<path d="M9 6l6 6-6 6"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',
  rest:'<path d="M20 15.5A8.5 8.5 0 0 1 8.5 4 8.5 8.5 0 1 0 20 15.5z"/><path d="M17 4v4M15 6h4"/>',
  shoe:'<path d="M3 16c0-2 3-3 4-6l3 2 4-1 3 4 4 1v3H3z"/>',
  scale:'<path d="M4 20h16M12 4v16M6 8h12l2 5H4z"/>'
};
globalThis.icon=function icon(n,cls=''){return `<svg class="ic-svg ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]||ICONS.info}</svg>`}
globalThis.sparkline=function sparkline(vals){
  const a=(vals||[]).map(num);if(!a.length)return '';
  const max=Math.max(...a,1);
  return `<div class="spark" role="img" aria-label="Minutes par jour sur 7 jours">${a.map(v=>`<i style="height:${Math.max(5,Math.round(v/max*100))}%" title="${fmtNum(v)}"></i>`).join('')}</div>`;
}
globalThis.progressRing=function progressRing(pct,label){
  const r=30,c=2*Math.PI*r,off=c*(1-clamp(pct,0,100)/100);
  return `<div class="ring-box" role="img" aria-label="${Math.round(pct)} % — ${esc(label||'objectif')}">
    <svg viewBox="0 0 76 76"><circle cx="38" cy="38" r="${r}" fill="none" stroke="var(--card3)" stroke-width="7"/><circle cx="38" cy="38" r="${r}" fill="none" stroke="var(--ac)" stroke-width="7" stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}"/></svg>
    <span class="ring-txt mono">${esc(label??Math.round(pct)+'%')}</span></div>`;
}
globalThis._countSeen={};
globalThis._countRaf={};
globalThis.REDUCE=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
globalThis.animateCounts=function animateCounts(){
  const reduce=REDUCE();
  $$('[data-count]').forEach(el=>{
    const key=el.dataset.countKey||el.dataset.count,v=num(el.dataset.count);
    if(_countRaf[key]){cancelAnimationFrame(_countRaf[key]);delete _countRaf[key]}
    if(reduce||_countSeen[key]===v){el.textContent=fmtNum(v);return}
    _countSeen[key]=v;
    const st=performance.now(),dur=420;
    el.classList.add('count-pop');
    const step=t=>{
      const p=clamp((t-st)/dur,0,1);
      el.textContent=fmtNum(Math.round(v*(1-Math.pow(1-p,3))));
      if(p<1)_countRaf[key]=requestAnimationFrame(step);
      else delete _countRaf[key];
    };
    _countRaf[key]=requestAnimationFrame(step);
  });
}

/* ============ CATALOGUES ============ */
globalThis.CARDIO=[
  {id:'course',nom:'Course à pied',ic:'',dist:true,km:true},
  {id:'velo',nom:'Vélo',ic:'',dist:true,km:true},
  {id:'corde',nom:'Corde à sauter',ic:'',dist:false,km:false},
  {id:'rameur',nom:'Rameur',ic:'',dist:true,km:true},
  {id:'hiit',nom:'HIIT / Tabata',ic:'',dist:false,km:false},
  {id:'marche',nom:'Marche rapide',ic:'',dist:true,km:true}
];
/* Bibliothèque complète : noms de machines, un seul exercice par variante, aucun doublon.
   Les ids historiques sont conservés pour ne pas casser les programmes enregistrés. */
globalThis.EX_GROUPS=['Pectoraux','Dos','Épaules','Biceps','Triceps','Jambes','Abdominaux','Cardio','Général'];
globalThis.MUSCU_EXOS=[
  /* Pectoraux */
  {id:'dev-couch',nom:'Développé couché (barre)',grp:'Pectoraux',cat:'exos'},
  {id:'dev-couch-halt',nom:'Développé couché (haltères)',grp:'Pectoraux',cat:'exos'},
  {id:'dev-couch-machine',nom:'Développé couché (machine)',grp:'Pectoraux',cat:'exos'},
  {id:'dev-couch-smith',nom:'Développé couché (Smith)',grp:'Pectoraux',cat:'exos'},
  {id:'dev-incline',nom:'Développé incliné (barre)',grp:'Pectoraux',cat:'exos'},
  {id:'dev-incline-halt',nom:'Développé incliné (haltères)',grp:'Pectoraux',cat:'exos'},
  {id:'dev-decline',nom:'Développé décliné',grp:'Pectoraux',cat:'exos'},
  {id:'ecarte-halt',nom:'Écarté haltères',grp:'Pectoraux',cat:'exos'},
  {id:'ecarte-poulie',nom:'Écarté poulie vis-à-vis',grp:'Pectoraux',cat:'exos'},
  {id:'pec-deck',nom:'Pec deck',grp:'Pectoraux',cat:'exos'},
  {id:'dips',nom:'Dips',grp:'Pectoraux',cat:'exos'},
  {id:'pompes',nom:'Pompes',grp:'Pectoraux',cat:'exos'},
  {id:'pull-over',nom:'Pull-over haltère',grp:'Pectoraux',cat:'exos'},
  /* Dos */
  {id:'tractions-pron',nom:'Tractions (pronation)',grp:'Dos',cat:'exos'},
  {id:'tractions-sup',nom:'Tractions (supination)',grp:'Dos',cat:'exos'},
  {id:'tractions-neutre',nom:'Tractions (prise neutre)',grp:'Dos',cat:'exos'},
  {id:'tractions-lestees',nom:'Tractions lestées',grp:'Dos',cat:'exos'},
  {id:'tirage-lat',nom:'Tirage vertical (prise large)',grp:'Dos',cat:'exos'},
  {id:'tirage-serree',nom:'Tirage vertical (prise serrée)',grp:'Dos',cat:'exos'},
  {id:'tirage-neutre',nom:'Tirage vertical (prise neutre)',grp:'Dos',cat:'exos'},
  {id:'tirage-horizontal',nom:'Tirage horizontal (poulie basse)',grp:'Dos',cat:'exos'},
  {id:'tirage-horizontal-machine',nom:'Tirage horizontal (machine)',grp:'Dos',cat:'exos'},
  {id:'row-barre',nom:'Rowing barre',grp:'Dos',cat:'exos'},
  {id:'row-halteres',nom:'Rowing haltère',grp:'Dos',cat:'exos'},
  {id:'row-tbar',nom:'Rowing T-bar',grp:'Dos',cat:'exos'},
  {id:'row-machine',nom:'Rowing machine',grp:'Dos',cat:'exos'},
  {id:'pull-over-poulie',nom:'Pull-over poulie',grp:'Dos',cat:'exos'},
  {id:'deadlift',nom:'Soulevé de terre',grp:'Dos',cat:'exos'},
  {id:'extension-lombaire',nom:'Extension lombaire',grp:'Dos',cat:'exos'},
  {id:'shrugs',nom:'Shrugs',grp:'Dos',cat:'exos'},
  /* Épaules */
  {id:'dev-mil',nom:'Développé militaire (barre)',grp:'Épaules',cat:'exos'},
  {id:'dev-mil-halt',nom:'Développé militaire (haltères)',grp:'Épaules',cat:'exos'},
  {id:'dev-mil-machine',nom:'Développé militaire (machine)',grp:'Épaules',cat:'exos'},
  {id:'lat-lateral',nom:'Élévations latérales (haltères)',grp:'Épaules',cat:'exos'},
  {id:'elev-lat-poulie',nom:'Élévations latérales (poulie)',grp:'Épaules',cat:'exos'},
  {id:'elev-front',nom:'Élévations frontales',grp:'Épaules',cat:'exos'},
  {id:'oiseau',nom:'Oiseau',grp:'Épaules',cat:'exos'},
  {id:'row-face',nom:'Face pull',grp:'Épaules',cat:'exos'},
  {id:'arnold',nom:'Arnold press',grp:'Épaules',cat:'exos'},
  {id:'tirage-menton',nom:'Tirage menton',grp:'Épaules',cat:'exos'},
  /* Biceps */
  {id:'barre-biceps',nom:'Curl barre droite',grp:'Biceps',cat:'exos'},
  {id:'curl-ez',nom:'Curl barre EZ',grp:'Biceps',cat:'exos'},
  {id:'curl-biceps',nom:'Curl haltères',grp:'Biceps',cat:'exos'},
  {id:'curl-marteau',nom:'Curl marteau',grp:'Biceps',cat:'exos'},
  {id:'curl-pupitre',nom:'Curl au pupitre',grp:'Biceps',cat:'exos'},
  {id:'curl-incline',nom:'Curl incliné',grp:'Biceps',cat:'exos'},
  {id:'curl-poulie',nom:'Curl poulie',grp:'Biceps',cat:'exos'},
  {id:'curl-concentre',nom:'Curl concentré',grp:'Biceps',cat:'exos'},
  /* Triceps */
  {id:'poulie-triceps',nom:'Extension poulie haute (corde)',grp:'Triceps',cat:'exos'},
  {id:'extension-triceps',nom:'Extension poulie haute (barre)',grp:'Triceps',cat:'exos'},
  {id:'barre-front',nom:'Barre au front',grp:'Triceps',cat:'exos'},
  {id:'extension-nuque',nom:'Extension nuque',grp:'Triceps',cat:'exos'},
  {id:'kickback',nom:'Kickback',grp:'Triceps',cat:'exos'},
  {id:'dips-banc',nom:'Dips banc',grp:'Triceps',cat:'exos'},
  {id:'dev-couch-serre',nom:'Développé couché prise serrée',grp:'Triceps',cat:'exos'},
  /* Jambes */
  {id:'squat',nom:'Squat (barre)',grp:'Jambes',cat:'exos'},
  {id:'squat-smith',nom:'Squat (Smith)',grp:'Jambes',cat:'exos'},
  {id:'squat-goblet',nom:'Squat goblet',grp:'Jambes',cat:'exos'},
  {id:'leg-press',nom:'Presse à cuisses',grp:'Jambes',cat:'exos'},
  {id:'hack-squat',nom:'Hack squat',grp:'Jambes',cat:'exos'},
  {id:'fentes',nom:'Fentes',grp:'Jambes',cat:'exos'},
  {id:'squat-bulgare',nom:'Squat bulgare',grp:'Jambes',cat:'exos'},
  {id:'leg-extension',nom:'Leg extension',grp:'Jambes',cat:'exos'},
  {id:'curl-ischio',nom:'Leg curl (assis)',grp:'Jambes',cat:'exos'},
  {id:'leg-curl-allonge',nom:'Leg curl (allongé)',grp:'Jambes',cat:'exos'},
  {id:'sld-roumain',nom:'Soulevé de terre roumain',grp:'Jambes',cat:'exos'},
  {id:'jambes-tendues',nom:'Jambes tendues',grp:'Jambes',cat:'exos'},
  {id:'hip-thrust',nom:'Hip thrust',grp:'Jambes',cat:'exos'},
  {id:'mollets',nom:'Mollets debout',grp:'Jambes',cat:'exos'},
  {id:'mollets-assis',nom:'Mollets assis',grp:'Jambes',cat:'exos'},
  {id:'mollets-presse',nom:'Mollets presse',grp:'Jambes',cat:'exos'},
  {id:'adducteurs',nom:'Adducteurs',grp:'Jambes',cat:'exos'},
  {id:'abducteurs',nom:'Abducteurs',grp:'Jambes',cat:'exos'},
  /* Abdominaux */
  {id:'ab-crunch',nom:'Crunch',grp:'Abdominaux',cat:'exos'},
  {id:'crunch-poulie',nom:'Crunch poulie',grp:'Abdominaux',cat:'exos'},
  {id:'releve-jambes-susp',nom:'Relevé de jambes (suspendu)',grp:'Abdominaux',cat:'exos'},
  {id:'releve-jambes-sol',nom:'Relevé de jambes (au sol)',grp:'Abdominaux',cat:'exos'},
  {id:'planche',nom:'Gainage',grp:'Abdominaux',cat:'exos'},
  {id:'gainage',nom:'Gainage latéral',grp:'Abdominaux',cat:'exos'},
  {id:'roue-abdo',nom:'Roue abdominale',grp:'Abdominaux',cat:'exos'},
  {id:'russian-twist',nom:'Russian twist',grp:'Abdominaux',cat:'exos'},
  /* Cardio */
  {id:'tapis',nom:'Tapis de course',grp:'Cardio',cat:'cardio'},
  {id:'velo-machine',nom:'Vélo',grp:'Cardio',cat:'cardio'},
  {id:'elliptique',nom:'Elliptique',grp:'Cardio',cat:'cardio'},
  {id:'rameur-machine',nom:'Rameur',grp:'Cardio',cat:'cardio'},
  {id:'stepper',nom:'Stepper',grp:'Cardio',cat:'cardio'},
  {id:'corde-a-sauter',nom:'Corde à sauter',grp:'Cardio',cat:'cardio'},
  {id:'marche-inclinee',nom:'Marche inclinée',grp:'Cardio',cat:'cardio'},
  /* Général */
  {id:'ep-court',nom:'Échauffement dynamique',grp:'Général',cat:'warm'},
  {id:'ep-roul',nom:'Foam roller',grp:'Général',cat:'warm'},
  {id:'etirement',nom:'Étirements globals',grp:'Général',cat:'stretch'}
];
globalThis.DEF_PROGRAMS=[
  {id:'debut',nom:'Débutant · poids du corps',ic:'',exos:['pompes','squat','fentes','planche']},
  {id:'push',nom:'Push',ic:'',exos:['dev-couch','dev-incline','dev-mil','lat-lateral','dips','poulie-triceps']},
  {id:'pull',nom:'Pull',ic:'',exos:['tirage-lat','row-barre','row-halteres','row-face','curl-biceps','deadlift']},
  {id:'legs',nom:'Legs',ic:'',exos:['squat','leg-press','fentes','curl-ischio','mollets','ab-crunch']},
  {id:'full',nom:'Full body',ic:'',exos:['squat','dev-couch','tirage-lat','dev-mil','curl-biceps','planche']}
];
globalThis.DEFIS=[
  {id:'d1',t:'Fais 20 pompes',ic:'',d:'2 séries de 10, poitrine et triceps.'},
  {id:'d2',t:'Planche 60 secondes',ic:'',d:'Gainé, dos droit, coudes sous les épaules.'},
  {id:'d3',t:'30 squats',ic:'',d:'Descends à angle droit, genoux dans l’axe des pieds.'},
  {id:'d4',t:'Course de 15 minutes',ic:'',d:'Allure tranquille : tu dois pouvoir parler.'},
  {id:'d5',t:'Jumping jacks 3 min',ic:'',d:'Étoiles sautées : bras et jambes ensemble.'},
  {id:'d6',t:'50 crunchs',ic:'',d:'Petits mouvements, bas du dos au sol.'},
  {id:'d7',t:'Pont fessier 3 × 15',ic:'',d:'Allongé, soulève les hanches en serrant les fessiers.'},
  {id:'d8',t:'Gainage 45 sec de chaque côté',ic:'',d:'Planche latérale, hanches bien hautes.'},
  {id:'d9',t:'HIIT de 10 minutes',ic:'',d:'30 s d’effort intense puis 30 s de repos, à répéter.'},
  {id:'d10',t:'Étirements 10 minutes',ic:'',d:'Doucement, 20 à 30 secondes par posture.'},
  {id:'d11',t:'Burpees × 10',ic:'',d:'Squat → planche → pompe → saut, enchaîné.'},
  {id:'d12',t:'Montées de genoux 3 min',ic:'',d:'Genoux hauts, rythme soutenu sur place.'},
  {id:'d13',t:'Fentes 12 par jambe',ic:'',d:'Un pas en avant, genou arrière vers le sol.'},
  {id:'d14',t:'Sauts latéraux 3 min',ic:'',d:'Saute de gauche à droite, atterris souplement.'},
  {id:'d15',t:'Nage en sec 3 min',ic:'',d:'Allongé sur le ventre, alterne bras et jambes.'},
  {id:'d16',t:'Superman 3 × 15',ic:'',d:'Allongé, lève bras et jambes sans cambrer.'},
  {id:'d17',t:'Wall sit 60 secondes',ic:'',d:'Dos au mur, cuisses horizontales.'},
  {id:'d18',t:'Marche rapide 20 min',ic:'',d:'Allure soutenue, bras qui balancent.'},
  {id:'d19',t:'Pompes diamant × 15',ic:'',d:'Mains proches l’une de l’autre, cible triceps.'},
  {id:'d20',t:'100 sauts sur place',ic:'',d:'Petits sauts légers, récupère si besoin.'},
  {id:'d21',t:'Tabata 4 minutes',ic:'',d:'8 séries de 20 s d’effort / 10 s de repos.'},
  {id:'d22',t:'Mobilité épaules 5 min',ic:'',d:'Cercles de bras et rotations lentes.'},
  {id:'d23',t:'Squat jump × 12',ic:'',d:'Squat puis saut, atterris souplement.'},
  {id:'d24',t:'Planche 2 minutes',ic:'',d:'Version longue : respire sans bouger.'}
];
globalThis.RANGS=[
  {n:'Éphèbe',min:0},{n:'Guerrier',min:5},{n:'Héros',min:10},{n:'Demi-dieu',min:20}
];
/* ============ BADGES DESSINÉS (or & laurier) ============ */
globalThis.BADGE_ART={
  n:'<circle cx="16" cy="17" r="7.5"/><path d="M8.5 8.5C5 12 4 18 6 24M23.5 8.5C27 12 28 18 26 24"/><path d="M9 11l-2-2M23 11l2-2M7 17H4M25 17h3M8 23l-2 2M24 23l2 2"/>',
  s:'<path d="M16 3c4.5 5.5 7.5 9 7.5 14a7.5 7.5 0 1 1-15 0c0-3.5 2-6 3.5-8 0 3 1.5 4.5 2.5 4.5C16 10.5 16 7 16 3z" fill="currentColor" stroke="none"/>',
  v:'<path d="M3 12h3v8H3zM6 14h4v4H6zM22 14h4v4h-4zM26 12h3v8h-3zM10 15h12v2H10z" fill="currentColor" stroke="none"/>',
  r:'<path d="M5 10l4.5 4L16 6l6.5 8L27 10l-2.5 15h-17z" fill="currentColor" stroke="none"/><path d="M9 22h14"/>',
  g:'<rect x="5" y="7" width="22" height="18" rx="3"/><path d="M9 12h14M10 18l3 3 6-6"/>',
  c:'<path d="M6 6h9c2 0 3 1 3 3v17c0-2-1-3-3-3H6zM26 6h-5c-2 0-3 1-3 3v17c0-2 1-3 3-3h5z"/>',
  q:'<path d="M6 6h9c2 0 3 1 3 3v17c0-2-1-3-3-3H6zM26 6h-5c-2 0-3 1-3 3v17c0-2 1-3 3-3h5z"/>',
  asyn:'<path d="M6 6h9c2 0 3 1 3 3v17c0-2-1-3-3-3H6zM26 6h-5c-2 0-3 1-3 3v17c0-2 1-3 3-3h5z"/>'
};
globalThis.badgeArt=function badgeArt(kind,level){
  return `<svg class="bart" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${BADGE_ART[kind]}<text x="27" y="29" font-size="9" font-weight="900" fill="currentColor" stroke="none" text-anchor="end">${level}</text></svg>`;
}

/* ============ BOUTIQUE — COSMÉTIQUES ============ */
globalThis.SHOP=[
  {id:'flame-gold',cat:'flame',nom:'Flamme dorée',ic:'',img:'assets/cos-flame-gold.jpg',price:8,desc:'Or olympien étincelant'},
  {id:'flame-ice',cat:'flame',nom:'Flamme glacée',ic:'',img:'assets/cos-flame-ice.jpg',price:10,desc:'Bleu polaire'},
  {id:'flame-rainbow',cat:'flame',nom:'Flamme arc-en-ciel',ic:'',img:'assets/cos-flame-rainbow.jpg',price:15,desc:'Toutes les couleurs'},
  {id:'title-pr',cat:'title',nom:'Tueur de PR',ic:'',img:'assets/cos-title-pr.jpg',price:10,desc:'Affiché à côté de ton prénom'},
  {id:'title-streak',cat:'title',nom:'Streak Beast',ic:'',img:'assets/cos-title-streak.jpg',price:12,desc:'Pour les réguliers'},
  {id:'title-olympe',cat:'title',nom:'Divinité',ic:'',img:'assets/cos-title-olympe.jpg',price:18,desc:'Le sommet de l’Olympe'},
  {id:'frame-gold',cat:'frame',nom:'Cadre or',ic:'',img:'assets/cos-frame-gold.jpg',price:15,desc:'Anneau doré'},
  {id:'frame-laurel',cat:'frame',nom:'Cadre laurier',ic:'',img:'assets/cos-frame-laurel.jpg',price:12,desc:'Feuilles d’or'},
  {id:'frame-volt',cat:'frame',nom:'Cadre électrique',ic:'',img:'assets/cos-frame-volt.jpg',price:18,desc:'Lime qui pulse'},
  {id:'banner-stade',cat:'banner',nom:'Bannière Stade',ic:'',img:'assets/cos-banner-stade.jpg',price:12,desc:'Béton et projecteurs'},
  {id:'banner-temple',cat:'banner',nom:'Bannière Temple',ic:'',img:'assets/cos-banner-temple.jpg',price:15,desc:'Marbre et or'},
  {id:'banner-neon',cat:'banner',nom:'Bannière Néon',ic:'',img:'assets/cos-banner-neon.jpg',price:18,desc:'Lumière électrique'}
];
globalThis.SHOP_CATS=[['flame','Flammes'],['title','Titres'],['frame','Cadres'],['banner','Bannières']];
globalThis.THEMES=[
  {n:'Obsidienne · lime',d:{bg:'#0b0d10',ac:'#c8ff3d'},l:{bg:'#f7f8f4',ac:'#4f6b00'}},
  {n:'Ardoise · bleu',d:{bg:'#0d1116',ac:'#79a8ff'},l:{bg:'#f4f6f9',ac:'#3b62b8'}},
  {n:'Anthracite · vert',d:{bg:'#0d1210',ac:'#66d9a0'},l:{bg:'#f3f7f4',ac:'#277a52'}},
  {n:'Graphite · blanc',d:{bg:'#0f0f10',ac:'#e8e8e8'},l:{bg:'#f7f7f7',ac:'#2a2a2a'}},
  {n:'Nuit · violet',d:{bg:'#101018',ac:'#b39bff'},l:{bg:'#f6f4fb',ac:'#6a4fc0'}},
  {n:'Sable · rouille',d:{bg:'#13110e',ac:'#e0a26a'},l:{bg:'#f8f4ee',ac:'#9a5c2e'}}
];
globalThis.SHOP_IDS=new Set(SHOP.map(x=>x.id));
globalThis.shopItem=function shopItem(id){return SHOP.find(x=>x.id===id)}
globalThis.equipped=function equipped(cat){return D?.cosmetics?.equipped?.[cat]||''}
globalThis.flameHTML=function flameHTML(){
  const s=equipped('flame');
  const filter=s==='flame-ice'?'hue-rotate(140deg)':s==='flame-rainbow'?'hue-rotate(70deg)':'';
  return `<span class="flame" style="${filter?`filter:${filter}`:''}" role="img" aria-label="Série en cours">🔥</span>`;
}
globalThis.titleHTML=function titleHTML(){const it=equipped('title')&&shopItem(equipped('title'));return it?`<span class="ttag">${esc(it.nom)}</span>`:''}
globalThis.avatarOptions=function avatarOptions(){
  return (D.profile?.photos||[]).map((src,i)=>({src,label:`Ma photo ${i+1}`,own:i}));
}
globalThis.avatarHTML=function avatarHTML(size){
  const f=equipped('frame'),ph=D.profile?.photo;
  return `<div class="avatar ${f||''} ${size==='lg'?'lg':''}" role="img" aria-label="Photo de profil">
    ${ph?`<img src="${esc(ph)}" alt="" width="60" height="60">`:`<svg viewBox="0 0 24 24" width="64%" height="64%" aria-hidden="true">
      <circle cx="12" cy="8.2" r="4.1" fill="currentColor"/>
      <path d="M3.8 21c0-4.5 3.7-8.2 8.2-8.2s8.2 3.7 8.2 8.2z" fill="currentColor"/>
    </svg>`}</div>`;
}
