'use strict';
globalThis.VIEWS={};

/* ---------- Aujourd'hui ---------- */
VIEWS.today=()=>{
  const p=D.profile,str=currentStreak(),best=Math.max(str,D.streak.best),d=ymd();
  const days=weekStatus(),taire=todayActivities(),challenge=challengeOfDay();
  const validated=!!D.challenges[d]?.includes(challenge.id);
  const wk=weeklyMinutes(),obj=p.rythme.muscu+p.rythme.cardio;
  const wkDone=D.activities.filter(a=>a.date>=dayAdd(d,-6)).length;
  const mood=D.moods[d],last=D.activities.slice(-4).reverse();
  const pct=clamp(taire.length,0,1)*100,progPct=obj?clamp(Math.round(wk/obj*100),0,100):0;
  const mins7=Array.from({length:7},(_,i)=>D.activities.filter(a=>a.date===dayAdd(d,i-6)).reduce((s,a)=>s+num(a.duree),0));
  const vol7=D.activities.filter(a=>a.date>=dayAdd(d,-6)&&a.type==='muscu').reduce((s,a)=>s+activitySets(a).reduce((t,x)=>t+num(x.kg)*num(x.reps),0),0);
  return `
  <h1 class="page">Bonjour${p.prenom?', '+esc(p.prenom):''}${titleHTML()}</h1>
  <p class="sub">${fmtDate(d,{weekday:'long',day:'numeric',month:'long'})}</p>

  <button class="btn pri block" style="margin:16px 0 0;min-height:54px" data-act="new">${icon('plus')} Nouvelle séance</button>

  <div class="bento">
    <div class="card hero span2">
      <div class="row between"><span class="kpi-lab">Série en cours</span><span class="pill ac">RECORD ${best} J</span></div>
      <div class="streak" style="margin-top:10px">
        ${flameHTML()}
        <div class="grow"><div class="xbig ac mono" data-count="${str}" data-count-key="streak">0</div><div class="kpi-sub">jours d'affilée</div></div>
        <div class="center"><div class="big mono">${best}</div><div class="kpi-lab">record</div></div>
      </div>
      <div class="week">${days.map(x=>{
        const st=isDone(x)?(D.streak.rest.includes(x)&&!D.activities.some(a=>a.date===x)?'rest':'done'):'';
        return `<div class="day"><i class="${st}">${st==='done'?'✓':''}</i><small>${fmtDate(x,{weekday:'short'}).replace('.','')}</small></div>`;
      }).join('')}</div>
      <div class="row" style="margin-top:14px;gap:8px">
        <button class="btn sm grow" data-act="rest">${D.streak.rest.includes(d)?`${icon('check')} Retirer le repos`:`${icon('rest')} Jour de repos`}</button>
        <button class="btn sm gh" data-act="reset-streak" title="Réinitialiser la série" aria-label="Réinitialiser la série">${icon('trash')}</button>
      </div>
    </div>

    <div class="card">
      <div class="kpi-lab">Objectif hebdo</div>
      <div class="row" style="gap:12px;margin-top:10px">
        ${progressRing(progPct,fmtMin(wk))}
        <div class="grow"><div class="kpi-val mono">${wkDone}<span class="kpi-sub" style="display:inline"> / ${obj} séances</span></div><div class="kpi-sub">cette semaine</div></div>
      </div>
      <div class="bar" style="margin-top:12px"><i style="width:${progPct}%"></i></div>
    </div>

    <div class="card">
      <div class="kpi-lab">Volume 7 jours</div>
      <div class="kpi-val ac mono" style="margin-top:6px" data-count="${Math.round(vol7)}" data-count-key="vol7">0</div>
      <div class="kpi-sub">kg soulevés</div>
      ${sparkline(mins7)}
      <div class="kpi-lab" style="margin-top:2px">Minutes par jour</div>
    </div>

    <div class="card span2">
      <div class="row between"><span class="kpi-lab">${icon('target')} Défi du jour</span><span class="pill ac">+1 ${icon('gem')}</span></div>
      <div style="margin:10px 0"><b>${esc(challenge.t)}</b>${challenge.d?`<div class="small muted" style="margin-top:4px">${esc(challenge.d)}</div>`:''}</div>
      <button class="btn ${validated?'':'pri'} block" data-act="valid-defi">${validated?`${icon('check')} Validé`:`${icon('check')} Valider le défi`}</button>
    </div>

    <div class="card">
      <div class="row between"><span class="kpi-lab">Humeur</span><span class="tiny dim">${mood?'Notée':'Aujourd’hui'}</span></div>
      <div class="seg" style="margin-top:10px">${[1,2,3,4,5].map(i=>`<button class="${mood===i?'on':''}" data-act="mood" data-v="${i}" aria-label="Humeur ${i} sur 5">${i}</button>`).join('')}</div>
    </div>

    <div class="card">
      <div class="kpi-lab">Objectif du jour</div>
      <div class="row" style="gap:10px;margin-top:10px">${progressRing(pct,'1/1')}<div class="grow"><div class="kpi-val mono">${taire.length}/1</div><div class="kpi-sub">séance validée</div></div></div>
    </div>
  </div>

  ${phase2HTML()}
  ${suggestionsHTML()}
  ${globalThis.academyNextHTML?globalThis.academyNextHTML():''}
  <div class="sec-title">Activités récentes</div>
  ${last.length?last.map(a=>activityRow(a)).join(''):'<div class="empty">Aucune séance pour le moment.</div>'}
  `;
};

globalThis.setsSummary=function setsSummary(a){
  const all=activitySets(a);
  const shown=all.slice(0,4).map(s=>`${fmtNum(s.reps)} × ${fmtNum(s.kg)} kg`);
  return shown.join(' · ')+(all.length>4?` · +${all.length-4}`:'');
}
globalThis.activityRow=function activityRow(a){
  const isM=a.type==='muscu';
  const mode=CARDIO.find(c=>c.id===a.mode);
  const detail=setsSummary(a);
  const value=isM?(totalActivitySets(a)?`${totalActivitySets(a)} série${totalActivitySets(a)>1?'s':''}`:(legacySets(a)?`${legacySets(a)} séries`:fmtMin(a.duree))):fmtMin(a.duree);
  return `<div class="list-row" style="flex-wrap:wrap">
    ${exFigure(isM?(a.exos?.[0]||a.program||'muscu'):(a.mode||'cardio'))}
    <div class="grow"><b>${isM?'Musculation':(mode?.nom||'Cardio')}</b>
      <div class="tiny muted">${fmtDate(a.date,{day:'numeric',month:'short'})}${a.program?' · '+esc(a.program):''}${a.avis?` · ${a.avis}/5`:''}</div>
    </div>
    <div class="center"><div class="small mono">${value}</div></div>
    <button class="btn sm gh" data-act="del-act" data-id="${a.id}" title="Supprimer" aria-label="Supprimer cette activité">×</button>
    ${detail?`<div class="tiny mono muted" style="flex-basis:100%;word-break:break-word">${esc(detail)}</div>`:''}
  </div>`;
}
globalThis.totalActivitySets=function totalActivitySets(a){return activitySets(a).length}
globalThis.CH_STRIDE=(()=>{const gcd=(a,b)=>b?gcd(b,a%b):a;let s=DEFIS.length-1;while(s>1&&gcd(s,DEFIS.length)!==1)s--;return s})();
globalThis.challengeIndex=function challengeIndex(date){
  const [y,m,d]=date.split('-').map(Number);
  const day=Math.floor(Date.UTC(y,m-1,d)/86400000);
  return ((day*CH_STRIDE+5)%DEFIS.length+DEFIS.length)%DEFIS.length;
}
globalThis.challengeOfDay=function challengeOfDay(){return DEFIS[challengeIndex(ymd())]}

/* ---------- Musculation ---------- */
VIEWS.muscu=()=>{
  const tab=SUB.muscu||'seance';
  return `<h1 class="page">${icon('mus')} Musculation</h1>
  <p class="sub">Séries, charges et programmes.</p>
  <div class="seg ac" style="margin:14px 0">
    ${[['seance','Séance'],['prog','Programmes'],['hist','Historique']].map(([k,l])=>
      `<button class="${tab===k?'on':''}" data-sub="muscu" data-v="${k}">${l}</button>`).join('')}
  </div>
  ${tab==='seance'?muscuSeance():tab==='prog'?muscuPrograms():muscuHistory()}`;
};
globalThis.allExos=function allExos(){return [...MUSCU_EXOS,...D.customExos.map(e=>({...e,custom:true}))]}
globalThis.exoById=function exoById(id){return allExos().find(e=>e.id===id)}
globalThis.EX_FIG_GROUPS={push:['Pectoraux','Triceps','Épaules'],pull:['Dos','Biceps'],legs:['Jambes'],core:['Abdominaux'],cardio:['Cardio'],stretch:['Général']};
globalThis.exFigKey=function exFigKey(e){
  const grp=(e&&e.grp)||'',cat=(e&&e.cat)||'',nom=(typeof e==='string'?e:(e&&e.nom)||'');
  if(cat==='cardio'||grp==='Cardio'||/course|vélo|rameur|hiit|marche|tapis|elliptique|stepper|corde/i.test(nom))return 'cardio';
  if(cat==='warm'||cat==='stretch'||/étirement|échauffement|foam/i.test(nom))return 'stretch';
  for(const k in EX_FIG_GROUPS)if(EX_FIG_GROUPS[k].includes(grp))return k;
  if(/squat|fente|leg|presse|mollet|hip|jamb/i.test(nom))return 'legs';
  if(/planche|gainage|crunch|abdo|roue|russian/i.test(nom))return 'core';
  if(/curl|row|tirage|traction|deadlift|shrug/i.test(nom))return 'pull';
  return 'push';
}
globalThis.EX_FIG_DATA={"cols":14,"rows":14,"map":{"dev-couch":0,"dev-couch-halt":1,"dev-couch-machine":2,"dev-couch-smith":3,"dev-incline":4,"dev-incline-halt":5,"dev-decline":6,"ecarte-halt":7,"ecarte-poulie":8,"pec-deck":9,"dips":10,"pompes":11,"pull-over":12,"tractions-pron":13,"tractions-sup":14,"tractions-neutre":15,"tractions-lestees":16,"tirage-lat":17,"tirage-serree":18,"tirage-neutre":19,"tirage-horizontal":20,"tirage-horizontal-machine":21,"row-barre":22,"row-halteres":23,"row-tbar":24,"row-machine":25,"pull-over-poulie":26,"deadlift":27,"extension-lombaire":28,"shrugs":29,"dev-mil":30,"dev-mil-halt":31,"dev-mil-machine":32,"lat-lateral":33,"elev-lat-poulie":34,"elev-front":35,"oiseau":36,"row-face":37,"arnold":38,"tirage-menton":39,"barre-biceps":40,"curl-ez":41,"curl-biceps":42,"curl-marteau":43,"curl-pupitre":44,"curl-incline":45,"curl-poulie":46,"curl-concentre":47,"poulie-triceps":48,"extension-triceps":49,"barre-front":50,"extension-nuque":51,"kickback":52,"dips-banc":53,"dev-couch-serre":54,"squat":55,"squat-smith":56,"squat-goblet":57,"leg-press":58,"hack-squat":59,"fentes":60,"squat-bulgare":61,"leg-extension":62,"curl-ischio":63,"leg-curl-allonge":64,"sld-roumain":65,"jambes-tendues":66,"hip-thrust":67,"mollets":68,"mollets-assis":69,"mollets-presse":70,"adducteurs":71,"abducteurs":72,"ab-crunch":73,"crunch-poulie":74,"releve-jambes-susp":75,"releve-jambes-sol":76,"planche":77,"gainage":78,"roue-abdo":79,"russian-twist":80,"tapis":81,"velo-machine":82,"elliptique":83,"rameur-machine":84,"stepper":85,"corde-a-sauter":86,"marche-inclinee":87,"ep-court":88,"ep-roul":89,"etirement":90,"course":91,"velo":92,"corde":93,"rameur":94,"hiit":95,"marche":96}};
globalThis.exFigure=function exFigure(e){
  const id=typeof e==='object'?(e.id||''):'',name=typeof e==='string'?e:(e.nom||'');
  let i=(id&&EX_FIG_DATA.map[id]!==undefined)?EX_FIG_DATA.map[id]:undefined;
  if(i===undefined){
    const g=(e&&e.grp)||'',m=EX_FIG_DATA.map;
    i=m[({Pectoraux:'dev-couch',Dos:'tirage-lat','Épaules':'dev-mil',Biceps:'curl-biceps',Triceps:'poulie-triceps',Jambes:'squat',Abdominaux:'ab-crunch',Cardio:'course','Général':'etirement'})[g]||'dev-couch'];
  }
  return `<span class="ex-fig" style="${exFigStyle(i)}" aria-hidden="true"></span>`;
}
globalThis.exFigStyle=function exFigStyle(i){
  const f=i*2,c=EX_FIG_DATA.cols;
  return `--fx0:${f%c};--fx1:${(f+1)%c};--fy:${Math.floor(f/c)}`;
}
globalThis.lastMeasure=function lastMeasure(exo,mesure){
  const arr=D.measurements.filter(m=>m.exo===exo&&m.mesure===mesure).sort((a,b)=>String(b.date).localeCompare(String(a.date)));
  return arr.length?arr[0].valeur:null;
}
globalThis.overloadHint=function overloadHint(exo){
  const kg=lastMeasure(exo,'kg'),reps=lastMeasure(exo,'répétitions'),series=lastMeasure(exo,'séries');
  if(kg===null&&reps===null&&series===null)return '';
  return [kg!==null?fmtNum(kg)+' kg':null,reps!==null?fmtNum(reps)+' rep':null,series!==null?fmtNum(series)+' séries':null].filter(Boolean).join(' · ');
}
globalThis.openOverload=function openOverload(i){
  syncWorkout();
  const e=EDIT.workout?.exos[i];if(!e)return;
  const kg=lastMeasure(e.nom,'kg'),reps=lastMeasure(e.nom,'répétitions'),series=lastMeasure(e.nom,'séries');
  const ref=kg!==null?`Dernière fois : ${kg} kg · ${reps??'—'} rep · ${series??'—'} séries`:'Pas encore d’historique pour cet exo.';
  const last=(e.sets||[]).at(-1)||{kg:'',reps:''};
  openSheet('Surcharge — '+e.nom,`
    <div class="hint">${esc(ref)}</div>
    <label class="f">Poids (kg)</label><input class="f" id="ov-kg" type="text" inputmode="decimal" value="${esc(last.kg||'')}" placeholder="${kg!==null?fmtNum(kg):'—'}">
    <label class="f">Répétitions</label><input class="f" id="ov-reps" type="text" inputmode="numeric" value="${esc(last.reps||'')}" placeholder="${reps!==null?fmtNum(reps):'—'}">
    <div class="tiny muted" style="margin-top:8px">Une série sera ajoutée avec ces valeurs.</div>
    <button class="btn pri block" style="margin-top:14px" data-act="ovapply" data-i="${i}">Ajouter la série </button>`);
}
globalThis.newExo=function newExo(id,targets){return {id,nom:exoById(id)?.nom||id,sets:(targets&&targets.length?targets.map(t=>({kg:t.kg||'',reps:t.reps||''})):[{kg:'',reps:''}]),note:''}}
globalThis.ensureWorkout=function ensureWorkout(){
  if(!EDIT.workout){
    const p=D.programs[0]||DEF_PROGRAMS[0];
    EDIT.workout={prog:p.id,exos:p.exos.map(x=>typeof x==='string'?newExo(x):newExo(x.id,x.targets))};
  }
  EDIT.workout.exos.forEach(e=>{if(!Array.isArray(e.sets))e.sets=e.kg||e.reps?[{kg:e.kg||'',reps:e.reps||''}]:[]});
  return EDIT.workout;
}
globalThis.muscuSeance=function muscuSeance(){
  const w=ensureWorkout();
  return `${restHTML()}
  <div class="card">
    <label class="f">Programme</label>
    <div class="seg">${D.programs.map(p=>`<button class="${w.prog===p.id?'on':''}" data-act="wprog" data-id="${p.id}">${esc(p.nom)}</button>`).join('')}
      <button class="${w.prog==='libre'?'on':''}" data-act="wprog" data-id="libre">Libre</button></div>
  </div>
  <div class="card">
    <div class="row between"><b>Exercices de la séance</b><span class="pill">${w.exos.length} exo · ${w.exos.reduce((n,e)=>n+(e.sets||[]).length,0)} séries</span></div>
    <div class="tiny muted" style="margin:6px 0 8px">Laisse vide si tu n'as pas fait l'exercice.</div>
    ${w.exos.map((e,i)=>{
      const hint=overloadHint(e.nom),sug=nextSuggestion(e.nom);
      return `<div class="exo-block">
        <div class="exo-head">${exFigure(exoById(e.id)||e.nom)}<div class="nm">${esc(e.nom)}${hint?`<div class="tiny muted">Dernière fois : ${esc(hint)}</div>`:''}${sug?`<div class="tiny ac">Suivant : ${fmtNum(sug.kg)} kg × ${sug.reps} · 1RM ${fmtNum(sug.oneRM)}</div>`:''}</div>
          <button class="btn sm gh" data-act="wrm" data-i="${i}" title="Retirer l'exercice" aria-label="Retirer ${esc(e.nom)}">✕</button></div>
        <div class="set-row" aria-hidden="true"><span></span><span class="set-cap">Poids (kg)</span><span class="set-cap">Répétitions</span><span></span></div>
        ${(e.sets||[]).map((s,j)=>`<div class="set-row">
          <span class="set-num">${j+1}</span>
          <input class="set-in" type="text" inputmode="decimal" placeholder="0" data-wset="${i}" data-s="${j}" data-k="kg" value="${esc(s.kg)}" aria-label="Poids ${esc(e.nom)} — série ${j+1}">
          <input class="set-in" type="text" inputmode="numeric" placeholder="0" data-wset="${i}" data-s="${j}" data-k="reps" value="${esc(s.reps)}" aria-label="Répétitions ${esc(e.nom)} — série ${j+1}">
          <button class="set-del" data-act="wsetdel" data-i="${i}" data-s="${j}" title="Supprimer la série ${j+1}" aria-label="Supprimer la série ${j+1}">✕</button>
        </div>`).join('')}
        <button class="set-add" data-act="wsetadd" data-i="${i}">＋ Ajouter une série</button>
        ${hint?`<button class="btn sm gh" style="margin-top:6px" data-act="surcharge" data-i="${i}">Surcharge</button>`:''}
      </div>`}).join('')||'<div class="empty tiny">Aucun exercice.</div>'}
    <button class="btn block" style="margin-top:12px" data-act="wadd">＋ Ajouter un exercice</button>
  </div>
  <label class="f">Durée (min)</label>
  <input class="f" id="w-duree" type="text" inputmode="numeric" placeholder="45" value="${esc(EDIT.wDuree||'')}">
  <label class="f">Note</label>
  <input class="f" id="w-note" placeholder="Optionnel" value="${esc(EDIT.wNote||'')}">
  <label class="f">Avis</label>
  <div class="seg">${[1,2,3,4,5].map(i=>`<button class="${(EDIT.wAvis||0)>=i?'on':''}" data-act="wavis" data-v="${i}" aria-label="Note ${i} sur 5">${i}</button>`).join('')}</div>
  <button class="btn pri block" style="margin-top:18px;min-height:52px" data-act="wsave">Terminer la séance</button>
  <button class="btn gh block" style="margin-top:6px" data-act="wreset">Vider</button>`;
}
globalThis.muscuPrograms=function muscuPrograms(){
  return `<div class="card">
    ${D.programs.map(p=>`<div class="list-row">
      <div class="grow"><b>${esc(p.nom)}</b><div class="tiny muted">${p.exos.length} exercices</div></div>
      <button class="btn sm" data-act="pedit" data-id="${p.id}">Modifier</button>
      ${D.programs.length>1?`<button class="btn sm gh" data-act="pdel" data-id="${p.id}" aria-label="Supprimer ${esc(p.nom)}">×</button>`:''}
    </div>`).join('')}
    <button class="btn sm block" style="margin-top:8px" data-act="pnew">＋ Nouveau programme</button>
  </div>
  <button class="btn block" style="margin-top:10px" data-go="exos">Catalogue d'exercices</button>`;
}
globalThis.muscuHistory=function muscuHistory(){
  const a=D.activities.filter(x=>x.type==='muscu').slice().reverse();
  return a.length?a.map(activityRow).join(''):'<div class="empty">Aucune séance de musculation.</div>';
}

/* ---------- Cardio ---------- */
VIEWS.cardio=()=>{
  const tab=SUB.cardio||'seance';
  return `<h1 class="page">${icon('run')} Cardio</h1>
  <p class="sub">Course, vélo, corde, rameur, HIIT.</p>
  <div class="seg ac" style="margin:14px 0">
    ${[['seance','Séance'],['records','Records'],['hist','Historique']].map(([k,l])=>
      `<button class="${tab===k?'on':''}" data-sub="cardio" data-v="${k}">${l}</button>`).join('')}
  </div>
  ${tab==='seance'?cardioSeance():tab==='records'?cardioRecords():cardioHistory()}`;
};
globalThis.cardioSeance=function cardioSeance(){
  const m=EDIT.cmode||'course',cfg=CARDIO.find(c=>c.id===m);
  return `<div class="row" style="gap:10px;margin-top:14px"><span class="ex-fig" style="${exFigStyle(EX_FIG_DATA.map['course'])}"></span>
    <div class="grow"><b>${cfg.nom}</b><div class="tiny muted">${cfg.dist?'Distance en km':'Séries / tours'}</div></div></div>
  ${gpsHTML()}
  <div class="card">
    <label class="f">Mode</label>
    <div class="seg">${CARDIO.map(c=>`<button class="${m===c.id?'on':''}" data-act="cmode" data-id="${c.id}">${c.nom}</button>`).join('')}</div>
  </div>
  <div class="card">
    <div class="grid2">
      <div><label class="f">Durée (min)</label><input class="f" id="c-duree" type="text" inputmode="numeric" placeholder="30" value="${EDIT.cDuree||''}"></div>
      <div><label class="f">${cfg.dist?'Distance (km)':'Séries / tours'}</label><input class="f" id="c-dist" type="text" inputmode="decimal" placeholder="${cfg.dist?'5':'ex: 8'}" value="${EDIT.cDist||''}"></div>
    </div>
    <label class="f">Note</label>
    <input class="f" id="c-note" placeholder="Optionnel" value="${esc(EDIT.cNote||'')}">
  </div>
  <label class="f">Avis</label>
  <div class="seg">${[1,2,3,4,5].map(i=>`<button class="${(EDIT.cAvis||0)>=i?'on':''}" data-act="cavis" data-v="${i}" aria-label="Note ${i} sur 5">${i}</button>`).join('')}</div>
  <button class="btn pri block" style="margin-top:18px;min-height:52px" data-act="csave">Terminer la séance</button>`;
}
globalThis.cardioRecords=function cardioRecords(){
  return CARDIO.map(c=>{
    const a=D.activities.filter(x=>x.type==='cardio'&&x.mode===c.id);
    if(!a.length)return '';
    const bestD=a.reduce((m,x)=>Math.max(m,x.distance||0),0);
    const bestT=a.reduce((m,x)=>Math.max(m,x.duree||0),0);
    return `<div class="card tight"><div class="row"><div class="grow"><b>${c.nom}</b></div>
      <div class="center"><div class="small mono">${bestD?bestD+' km':'—'}</div><div class="tiny muted">distance max</div></div>
      <div class="center"><div class="small mono">${fmtMin(bestT)}</div><div class="tiny muted">durée max</div></div></div></div>`;
  }).join('')||'<div class="empty">Aucun record cardio.</div>';
}
globalThis.cardioHistory=function cardioHistory(){
  const a=D.activities.filter(x=>x.type==='cardio').slice().reverse();
  return a.length?a.map(activityRow).join(''):'<div class="empty">Aucune séance de cardio.</div>';
}
/* ---------- Progrès ---------- */
VIEWS.progres=()=>{
  const mus=D.activities.filter(a=>a.type==='muscu').length,car=D.activities.filter(a=>a.type==='cardio').length;
  const total=mus+car,w=total?mus/total*100:50;
  const heat=buildHeat();
  const sport=SUB.psport||'muscu';
  const exos=[...new Set(D.measurements.filter(m=>m.sport===sport).map(m=>m.exo))];
  const exo=SUB.pexo||exos[0]||'';
  const mesures=[...new Set(D.measurements.filter(m=>m.sport===sport&&m.exo===exo).map(m=>m.mesure))];
  const mes=SUB.pmes||mesures[0]||'';
  const pts=D.measurements.filter(m=>m.sport===sport&&m.exo===exo&&m.mesure===mes).slice(-12);
  const weights=D.weights.slice(-12),bs=bestSet();
  return `<h1 class="page">Progrès</h1><p class="sub">Régularité et records.</p>
  <div class="bento">
    <div class="card"><div class="kpi-lab">${icon('flame')} Série</div><div class="kpi-val ac mono">${currentStreak()}</div><div class="kpi-sub">jours d'affilée</div></div>
    <div class="card"><div class="kpi-lab">${icon('clock')} 7 jours</div><div class="kpi-val mono">${fmtMin(weeklyMinutes())}</div><div class="kpi-sub">d'entraînement</div></div>
    <div class="card span2"><div class="kpi-lab">${icon('chart')} Séances</div><div class="kpi-val mono">${total}</div><div class="kpi-sub">${mus} muscu · ${car} cardio</div></div>
  </div>
  <div class="card"><span class="sec-title" style="margin:0">${icon('mus')} Séries</span>
    <div class="grid2" style="margin-top:12px">
      <div class="stat"><b class="ac mono">${fmtNum(volumeKg())}</b><span>volume (kg)</span></div>
      <div class="stat"><b class="mono">${fmtNum(maxKg())}</b><span>poids max</span></div>
      <div class="stat"><b class="mono">${bs?fmtNum(bs.kg)+' × '+fmtNum(bs.reps):'—'}</b><span>meilleure série</span></div>
      <div class="stat"><b class="mono">${D.records.length}</b><span>records</span></div>
    </div>
  </div>
  <div class="card"><b class="small">${icon('cal')} Régularité — 16 semaines</b><div class="heat" style="margin-top:10px" role="img" aria-label="Activité des 16 dernières semaines">${heat}</div>
    <div class="row tiny muted" style="justify-content:flex-end;gap:5px;margin-top:6px">moins <i style="display:inline-block;width:10px;height:10px;border-radius:3px;background:var(--card3)"></i><i style="width:10px;height:10px;border-radius:3px;background:var(--ac);opacity:.35"></i><i style="width:10px;height:10px;border-radius:3px;background:var(--ac);opacity:.7"></i><i style="width:10px;height:10px;border-radius:3px;background:var(--ac)"></i> plus</div>
  </div>
  <div class="card"><b class="small">${icon('chart')} Répartition</b>
    <div class="row" style="margin:10px 0 8px"><div style="width:${w}%;height:10px;background:var(--ac);border-radius:99px 0 0 99px"></div><div style="width:${100-w}%;height:10px;background:var(--info);border-radius:0 99px 99px 0"></div></div>
    <div class="row between small"><span class="ac">Muscu ${mus}</span><span class="muted">${total?Math.round(w)+'%':''}</span><span style="color:var(--info)">Cardio ${car}</span></div>
  </div>
  <div class="card"><div class="row between"><b class="small">${icon('scale')} Poids</b><span class="pill mono">${D.profile.poids} kg</span></div>
    ${weightChart(weights)}
    <div class="row" style="margin-top:10px"><input class="f" id="poids-input" type="text" inputmode="decimal" placeholder="Nouvelle pesée (kg)" style="flex:1">
      <button class="btn pri" data-act="add-poids">Ajouter</button></div>
    <div class="tiny muted" style="margin-top:8px">IMC : <b>${imc()}</b> — ${imcTxt()}</div>
  </div>
  <div class="card"><b class="small">Progression par exercice</b>
    <div class="seg" style="margin:10px 0">${['muscu','cardio'].map(s=>`<button class="${sport===s?'on':''}" data-act="psport" data-v="${s}">${s==='muscu'?'Muscu':'Cardio'}</button>`).join('')}</div>
    ${exos.length?`<select class="f" data-act="pexo">${exos.map(e=>`<option ${e===exo?'selected':''}>${esc(e)}</option>`).join('')}</select>
      <div class="seg" style="margin:8px 0;flex-wrap:wrap">${mesures.map(m=>`<button class="${mes===m?'on':''}" data-act="pmes" data-v="${esc(m)}">${esc(m)}</button>`).join('')}</div>
      ${lineChart(pts)}
      <div class="tiny muted" style="margin-top:8px">Dernières mesures</div>
      ${pts.slice().reverse().slice(0,6).map(m=>`<div class="row between small" style="padding:5px 0;border-bottom:1px solid var(--line)"><span class="muted">${fmtDate(m.date)}</span><b class="mono">${m.valeur}</b></div>`).join('')}
    `:'<div class="empty tiny">Enregistre des mesures depuis une séance muscu ou cardio pour voir ta progression ici.</div>'}
  ${exerciseHistory()}
  </div>`;
};
globalThis.buildHeat=function buildHeat(){
  const counts=new Map();D.activities.forEach(a=>counts.set(a.date,(counts.get(a.date)||0)+1));
  const rest=new Set(D.streak.rest),out=[],start=dayAdd(weekKey(ymd()),-7*15);
  for(let i=0;i<112;i++){const x=dayAdd(start,i),n=counts.get(x)||0;
    let c='';if(rest.has(x))c='rs';else if(n>=3)c='l3';else if(n===2)c='l2';else if(n===1)c='l1';
    out.push(`<i class="${c}" title="${x}"></i>`)}
  return out.join('');
}
globalThis.imc=function imc(){const h=(D.profile.taille||175)/100;return (D.profile.poids/(h*h)).toFixed(1)}
globalThis.imcTxt=function imcTxt(){const v=+imc();return v<18.5?'Insuffisance':v<25?'Zone normale':v<30?'Surpoids':'Obésité'}
globalThis.weightChart=function weightChart(pts){
  if(pts.length<2)return `<div class="empty tiny">Ajoute au moins 2 pesées pour voir la courbe.</div>`;
  const vs=pts.map(p=>p.kg),min=Math.min(...vs)-.5,max=Math.max(...vs)+.5,rng=max-min||1;
  const w=280,h=70;const xy=vs.map((v,i)=>[i/(vs.length-1)*w,h-(v-min)/rng*h]);
  const labels=xy.map((p,i)=>`<text x="${p[0]}" y="${Math.max(9,p[1]-8)}" font-size="8" font-weight="800" fill="var(--mut)" text-anchor="middle">${vs[i]}</text>`).join('');
  const dots=xy.map((p,i)=>`<circle cx="${p[0]}" cy="${p[1]}" r="3.5" fill="var(--ac)"><title>${pts[i].date} · ${vs[i]} kg</title></circle>`).join('');
  return `<svg role="img" aria-label="Courbe de poids sur ${pts.length} pesées" viewBox="0 0 ${w} ${h}" style="width:100%;height:88px;margin-top:8px;overflow:visible">${labels}<polyline points="${xy.map(p=>p.join(',')).join(' ')}" fill="none" stroke="var(--ac)" stroke-width="3" stroke-linejoin="round"/>${dots}</svg>
  <div class="row between tiny muted"><span>${fmtDate(pts[0].date,{day:'numeric',month:'short'})}</span><span>${fmtDate(pts[pts.length-1].date,{day:'numeric',month:'short'})}</span></div>`;
}
globalThis.lineChart=function lineChart(pts){
  if(pts.length<2)return `<div class="empty tiny">Pas assez de mesures pour tracer une courbe.</div>`;
  const vs=pts.map(p=>p.valeur),min=Math.min(...vs)*.95,max=Math.max(...vs)*1.05||1,rng=max-min||1;
  const w=280,h=70;const xy=vs.map((v,i)=>[i/(vs.length-1)*w,h-(v-min)/rng*h]);
  const labels=xy.map((p,i)=>`<text x="${p[0]}" y="${Math.max(9,p[1]-8)}" font-size="8" font-weight="800" fill="var(--mut)" text-anchor="middle">${vs[i]}</text>`).join('');
  const dots=xy.map((p,i)=>`<circle cx="${p[0]}" cy="${p[1]}" r="3.5" fill="var(--ac)"><title>${pts[i].date} · ${vs[i]}</title></circle>`).join('');
  return `<svg role="img" aria-label="Courbe de mesure sur ${pts.length} points" viewBox="0 0 ${w} ${h}" style="width:100%;height:88px;margin-top:10px;overflow:visible">${labels}<polyline points="${xy.map(p=>p.join(',')).join(' ')}" fill="none" stroke="var(--ac)" stroke-width="3" stroke-linejoin="round"/>${dots}</svg>
  <div class="row between tiny muted"><span>${fmtDate(pts[0].date,{day:'numeric',month:'short'})}</span><span>${fmtDate(pts[pts.length-1].date,{day:'numeric',month:'short'})}</span></div>`;
}

/* ---------- Exos ---------- */
VIEWS.exos=()=>{
  const cat=SUB.excat||'exos',q=SUB.exq||'',grp=SUB.exgrp||'';
  const groups=cat==='cardio'?['Cardio']:cat==='custom'?[...new Set(D.customExos.map(e=>e.grp).filter(Boolean))]:EX_GROUPS.filter(g=>g!=='Cardio');
  return `<h1 class="page">${icon('mus')} Exercices</h1><p class="sub">Bibliothèque et exercices personnalisés.</p>
  <div class="seg ac" style="margin:14px 0">${[['warm','Échauffement'],['exos','Exercices'],['cardio','Cardio'],['stretch','Étirements'],['custom','Perso']].map(([k,l])=>
    `<button class="${cat===k?'on':''}" data-sub="excat" data-v="${k}">${l}</button>`).join('')}</div>
  <div class="card">
    <input class="ex-search" id="ex-cat-search" type="search" placeholder="Rechercher un exercice" value="${esc(q)}" autocomplete="off" aria-label="Rechercher un exercice">
    <div class="grp-chips">${[['','Tous'],...groups.map(g=>[g,g])].map(([k,l])=>
      `<button class="${grp===k?'on':''}" data-act="exgrp" data-v="${esc(k)}">${esc(l)}</button>`).join('')}</div>
    <div id="exo-catalog-list">${exoCatalogHTML(cat,q,grp)}</div>
  </div>
  <button class="btn block" data-act="exnew">＋ Créer un exercice</button>
  <div class="hint" style="margin-top:12px">Une mesure enregistrée compte comme séance du jour.</div>`;
};
globalThis.exoCatalogHTML=function exoCatalogHTML(cat,q,grp){
  const checked=D.checked||{};
  const needle=q.trim().toLowerCase();
  const list=allExos().filter(e=>
    (cat==='custom'?!!e.custom:!e.custom&&(e.cat||'exos')===cat)&&
    (!grp||e.grp===grp)&&(!needle||e.nom.toLowerCase().includes(needle)||String(e.grp||'').toLowerCase().includes(needle)));
  const rows=list.map(e=>`<div class="exo-item">
    ${exFigure(e)}
    <button class="chk ${checked[e.id]?'on':''}" data-act="check-ex" data-id="${e.id}" aria-label="Cocher ${esc(e.nom)}">${checked[e.id]?'✓':''}</button>
    <div class="nm">${esc(e.nom)}<div class="tiny muted">${esc(e.grp||'')}</div></div>
    <button class="btn sm gh" data-act="exinfo" data-id="${e.id}">Fiche</button>
    <button class="btn sm" data-act="measure" data-id="${e.id}">Mesurer</button>
    ${e.custom?`<button class="btn sm gh" data-act="exedit" data-id="${e.id}" aria-label="Modifier ${esc(e.nom)}">Modifier</button><button class="btn sm gh" data-act="exdel" data-id="${e.id}" aria-label="Supprimer ${esc(e.nom)}">×</button>`:''}
  </div>`).join('');
  return `<div class="exo-count">${list.length} exercice${list.length>1?'s':''}</div>`+
    (rows||'<div class="empty tiny">Aucun exercice pour cette recherche / ce groupe.</div>');
}

/* ---------- Nutrition ---------- */
VIEWS.nutrition=()=>{
  const n=D.nutrition,p=D.profile;
  const bmr=10*p.poids+6.25*p.taille-5*p.age+(p.sexe==='femme'?-161:5);
  const tdee=Math.round(bmr*1.5);
  if(n.eauDate!==ymd()){n.eau=0;n.eauDate=ymd()}
  const water=n.eau||0;
  const mode=n.mode||'assiettes';
  return `<h1 class="page">${icon('heart')} Nutrition</h1><p class="sub">Repères simples.</p>
  <div class="card">
    <div class="row between"><b class="small">Besoin estimé</b><span class="pill">Mifflin-St Jeor</span></div>
    <div class="xbig mono ac" style="margin:10px 0">${tdee}<span class="small muted"> kcal/j</span></div>
    <div class="grid3"><div class="stat"><b class="mono">${Math.round(bmr)}</b><span>repos</span></div>
      <div class="stat"><b class="mono">${Math.round(tdee*.8)}</b><span>sèche</span></div>
      <div class="stat"><b class="mono">${Math.round(tdee*1.15)}</b><span>prise</span></div></div>
  </div>
  <div class="card">
    <div class="row between"><b class="small">Eau</b><span class="pill mono">${water} / 8</span></div>
    <div class="bar" style="margin:10px 0"><i style="width:${clamp(water/8*100,0,100)}%;background:var(--info)"></i></div>
    <div class="row"><button class="btn sm grow" data-act="water" data-v="-1">−</button><button class="btn sm pri grow" data-act="water" data-v="1">＋ Verre</button></div>
  </div>
  <div class="card">
    <label class="f">Mode de saisie</label>
    <div class="seg">${[['assiettes','Assiettes'],['plats','Plats pesés'],['direct','Direct']].map(([k,l])=>
      `<button class="${mode===k?'on':''}" data-act="nutmode" data-v="${k}">${l}</button>`).join('')}</div>
    <div class="tiny muted" style="margin:10px 0">${mode==='assiettes'?'Compte tes assiettes-types (légumes / protéines / féculents).':mode==='plats'?'Indique le poids en g ou le nombre d’assiettes.':'Saisis directement les calories.'}</div>
    <div class="row"><input class="f" id="nut-label" placeholder="Ex : poulet riz" style="flex:2">
      <input class="f" id="nut-cal" type="text" inputmode="numeric" placeholder="kcal" style="flex:1">
      <button class="btn pri" data-act="nutadd">＋</button></div>
  </div>
  <div class="sec-title">Repas du jour</div>
  ${(n.repas||[]).filter(r=>r.date===ymd()).map(r=>`<div class="list-row"><div class="grow"><b>${esc(r.label)}</b></div><div class="mono">${r.cal} kcal</div>
    <button class="btn sm gh" data-act="nutdel" data-id="${r.id}" aria-label="Supprimer ${esc(r.label)}">×</button></div>`).join('')||'<div class="empty tiny">Rien de noté.</div>'}`;
};

/* ---------- Défis ---------- */
VIEWS.defis=()=>{
  const d=ymd(),ch=challengeOfDay(),val=D.challenges[d]||[];
  const total=Object.values(D.challenges).reduce((s,a)=>s+(Array.isArray(a)?a.length:0),0);
  return `<h1 class="page">${icon('target')} Défis</h1><p class="sub">Un objectif par jour, sans équipement.</p>
  <div class="card">
    <div class="row between"><span class="sec-title" style="margin:0">🎯 Défi du jour</span><span class="pill">${fmtDate(d,{day:'numeric',month:'long'})}</span></div>
    <div style="margin:12px 0"><b>${esc(ch.t)}</b>${ch.d?`<div class="small muted" style="margin-top:4px">${esc(ch.d)}</div>`:''}</div>
    <button class="btn ${val.includes(ch.id)?'':'pri'} block" data-act="valid-defi">${val.includes(ch.id)?'✅ Validé':'✅ Valider le défi'}</button>
  </div>
  <div class="card"><span class="sec-title" style="margin:0">Défi partagé</span>
    <div class="row" style="gap:6px;margin-top:10px">
      <button class="btn sm grow" data-act="share-defi">Partager le défi du jour</button>
      <button class="btn sm grow" data-act="join-defi">Rejoindre un défi</button>
    </div>
    <div class="tiny muted" style="margin-top:8px">${D.settings.friendDefi?`Défi d'ami : ${esc(D.settings.friendDefi.t)} le ${esc(D.settings.friendDefi.date)}`:'Aucun défi d’ami pour le moment.'}</div>
  </div>
  <div class="card"><span class="sec-title" style="margin:0">Historique</span><div class="row between" style="margin-top:10px"><span class="small muted">Défis validés</span><b class="mono ac">${total}</b></div></div>
  <div class="sec-title">Tous les défis</div>
  <div class="card">${DEFIS.map(x=>`<div style="padding:9px 0;border-bottom:1px solid var(--line)"><span class="small">${x.t}</span>${x.d?`<div class="tiny muted" style="margin-top:2px">${esc(x.d)}</div>`:''}</div>`).join('')}</div>`;
};

/* ---------- Panthéon ---------- */
globalThis.badgeGroups=function badgeGroups(sp,got){
  const defs=badgeDefs().filter(b=>b.id.startsWith(sp+'-'));
  const groups=[
    {k:'-n',t:'Séances'},
    {k:'-s',t:'Streak'},
    {k:'-v',t:sp==='muscu'?'Volume soulevé':'Distance cumulée'},
    {k:'-r',t:'Records / PR'},
    {k:'-g',t:'Régularité hebdo'}
  ];
  return groups.map(g=>{
    const list=defs.filter(b=>b.id.includes(g.k));
    return `<div class="bgroup"><h4>${g.t}</h4><div class="badges">${list.map(b=>
      `<div class="bitem ${got.includes(b.id)?'got':''}">${b.art}<span>${esc(b.t)}</span></div>`).join('')}</div></div>`;
  }).join('');
}
VIEWS.pantheon=()=>{
  const got=D.badges;
  return `<h1 class="page">${icon('crown')} Badges</h1><p class="sub">Musculation et cardio.</p>
  <div class="card">
    <div class="row between"><span class="sec-title" style="margin:0">Niveau</span><span class="rank">${globalRank()}</span></div>
    <div class="bar" style="margin-top:12px"><i style="width:${clamp(got.length/40*100,0,100)}%"></i></div>
    <div class="small muted" style="margin-top:8px">${got.length} / 40 badges</div>
  </div>
  ${['muscu','cardio'].map(s=>{const r=rankOf(s),n=got.filter(b=>b.startsWith(s+'-')).length;
    const next=RANGS.find(x=>x.min>n);
    return `<div class="card"><div class="row between"><b>${s==='muscu'?'Musculation':'Cardio'}</b><span class="rank">${r.name}</span></div>
      <div class="bar" style="margin:10px 0"><i style="width:${clamp(n/20*100,0,100)}%"></i></div>
      <div class="tiny muted">${n} / 20 badges${next?` · prochain : ${next.n}`:''}</div></div>`}).join('')}
  ${['muscu','cardio'].map(s=>`<div class="card">
    <div class="row between"><span class="sec-title" style="margin:0">${s==='muscu'?'Musculation':'Cardio'}</span><span class="bcount">${got.filter(b=>b.startsWith(s+'-')).length} / 20</span></div>
    ${badgeGroups(s,got)}
  </div>`).join('')}`;
};

/* ---------- Cycle ---------- */
VIEWS.cycle=()=>{
  const c=D.cycle;
  if(!c.debut)return `<h1 class="page">${icon('moon')} Cycle</h1><div class="card"><b>Paramètre ton cycle</b>
    <label class="f">Date du début des dernières règles</label><input class="f" id="cy-debut" type="date" value="${ymd()}">
    <div class="grid2"><div><label class="f">Longueur du cycle (jours)</label><input class="f" id="cy-long" type="text" value="28"></div>
    <div><label class="f">Durée des règles (jours)</label><input class="f" id="cy-reg" type="text" value="5"></div></div>
    <button class="btn pri block" style="margin-top:12px" data-act="cysave">Enregistrer</button></div>`;
  const diff=Math.floor((new Date(ymd())-new Date(c.debut))/86400000);
  const day=((diff%c.longueur)+c.longueur)%c.longueur+1;
  let phase,conseil;
  if(day<=c.regles){phase='Règles';conseil='Récupération et mouvements doux.'}
  else if(day<=c.longueur/2){phase='Phase folliculaire';conseil='Énergie montante : séances intenses.'}
  else if(day<=c.longueur/2+2){phase='Ovulation';conseil='Pic d’énergie : charges lourdes possibles.'}
  else{phase='Phase lutéale';conseil='Ralentis, privilégie le cardio modéré.'}
  const y=SUB.cyYear||new Date().getFullYear(),m=SUB.cyMonth??new Date().getMonth();
  return `<h1 class="page">${icon('moon')} Cycle</h1><p class="sub">Jour ${day} · ${phase}</p>
  <div class="card"><div class="rank" style="font-size:22px">${phase}</div><div class="small muted" style="margin-top:4px">${conseil}</div>
    <div class="bar" style="margin-top:12px"><i style="width:${day/c.longueur*100}%"></i></div>
    <div class="row between tiny muted" style="margin-top:5px"><span>J1</span><span>J${c.longueur}</span></div>
  </div>
  <div class="card"><div class="row between"><b class="small">Calendrier</b><div class="row"><button class="btn sm" data-act="cym" data-v="-1">‹</button><button class="btn sm" data-act="cym" data-v="1">›</button></div></div>
    ${calendar(y,m)}</div>
  <div class="card"><b class="small">Réglages</b>
    <div class="grid2"><div><label class="f">Début</label><input class="f" id="cy-debut" type="date" value="${c.debut}"></div>
      <div><label class="f">Longueur</label><input class="f" id="cy-long" type="text" inputmode="numeric" value="${c.longueur}"></div>
      <div><label class="f">Règles</label><input class="f" id="cy-reg" type="text" inputmode="numeric" value="${c.regles}"></div></div>
    <button class="btn block" style="margin-top:8px" data-act="cysave">Mettre à jour</button></div>`;
};
globalThis.calendar=function calendar(y,m){
  const first=new Date(y,m,1).getDay()||7,days=new Date(y,m+1,0).getDate();
  let h='<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;text-align:center;margin-top:10px">';
  ['L','M','M','J','V','S','D'].forEach(x=>h+=`<div class="tiny dim">${x}</div>`);
  for(let i=1;i<first;i++)h+='<div></div>';
  for(let d=1;d<=days;d++){
    const ds=`${y}-${String(m+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
    const diff=Math.floor((new Date(ds)-new Date(D.cycle.debut))/86400000);
    const cd=((diff%D.cycle.longueur)+D.cycle.longueur)%D.cycle.longueur+1;
    let bg='';if(cd<=D.cycle.regles)bg='background:color-mix(in srgb,var(--bad) 28%,var(--card2))';
    else if(cd>D.cycle.longueur/2&&cd<=D.cycle.longueur/2+2)bg='background:color-mix(in srgb,var(--wa) 28%,var(--card2))';
    h+=`<div class="tiny" style="aspect-ratio:1;display:grid;place-items:center;border-radius:9px;${bg};${ds===ymd()?'outline:2px solid var(--ac)':''}">${d}</div>`;
  }
  return h+'</div>';
}

/* ---------- Boutique ---------- */
VIEWS.shop=()=>{
  const owned=D.cosmetics.owned||[];
  const nbDefis=new Set(Object.values(D.challenges).flat()).size;
  return `<h1 class="page">${icon('gem')} Boutique</h1>
  <div class="card"><div class="row between"><div><div class="tiny muted">Solde</div><div class="xbig mono" style="margin-top:4px">${D.gems||0}</div></div>
    <div class="center"><div class="big mono">${nbDefis}</div><div class="tiny muted">défis validés</div></div></div>
    <div class="hint" style="margin-top:12px">1 gem par défi validé. Cosmétique uniquement.</div>
  </div>
  ${SHOP_CATS.map(([cat,label])=>{
    const cur=equipped(cat);
    return `<div class="sec-title">${label}${cur&&cur!=='classic'?` <button class="btn sm gh" data-act="unequip" data-cat="${cat}">Retirer</button>`:''}</div>
    <div class="card tight">${SHOP.filter(x=>x.cat===cat).map(x=>{
      const has=owned.includes(x.id),on=cur===x.id;
      return `<div class="shop-item ${has?'owned':''}">
        <div class="shop-ic"><img src="${x.img}" alt="" width="44" height="44" loading="lazy" decoding="async"></div>
        <div class="grow"><b>${esc(x.nom)}</b><div class="tiny muted">${esc(x.desc)}</div></div>
        ${on?'<span class="pill ac">Équipé</span>':has?`<button class="btn sm" data-act="equip" data-id="${x.id}">Équiper</button>`:
          `<button class="btn sm ${D.gems>=x.price?'pri':''}" data-act="buy" data-id="${x.id}">💎 ${x.price}</button>`}
      </div>`}).join('')}</div>`;
  }).join('')}`;
};

/* ---------- Profil ---------- */
VIEWS.profil=()=>{
  const p=D.profile,cn=p.sexe==='femme'?'Athéna':'Apollon';
  return `<h1 class="page">${icon('user')} Profil</h1>
  <div class="card">
    <div class="row">${avatarHTML('lg')}<div class="grow"><b style="font-size:19px">${esc(p.prenom||'Toi')}</b>${titleHTML()}
      <div class="tiny muted">${esc(p.objectif||'')}</div></div><span class="gempill">💎 ${D.gems||0}</span></div>
  </div>
  <div class="card"><b class="small">Photo de profil</b>
    <div class="row wrap" style="margin-top:10px">
      ${avatarOptions().map((o,i)=>`<div class="pick-wrap">
        <button class="avatarpick ${p.photo===o.src?'on':''}" data-act="setavatar" data-i="${i}" data-label="${esc(o.label)}" aria-label="${esc(o.label)}"><img src="${esc(o.src)}" alt="" width="56" height="56"></button>
        ${o.own!==undefined?`<button class="pick-del" data-act="photo-del" data-i="${o.own}" aria-label="Supprimer ${esc(o.label)}">✕</button>`:''}
      </div>`).join('')}
      <button class="avatarpick silhouette ${!p.photo?'on':''}" data-act="photo-reset" aria-label="Silhouette">${avatarHTML()}</button>
    </div>
    <button class="btn block" style="margin-top:12px" data-act="photo-upload">＋ Importer une photo</button>
    <input type="file" id="photo-file" accept="image/*" multiple class="hidden">
    <div class="row between" style="margin-top:10px">
      <span class="tiny muted">${(p.photos||[]).length} photo${(p.photos||[]).length>1?'s':''} sur cet appareil</span>
      ${(p.photos||[]).length?'<button class="btn sm gh" data-act="photo-clear">Tout effacer</button>':''}
    </div>
    <div class="tiny muted" style="margin-top:6px">Stockées localement, redimensionnées en 256 × 256.</div>
  </div>
  ${syncSheetButton()}
  <div class="card"><b class="small">Licence</b>
    <div class="small muted" style="margin:8px 0">${D.settings.license?`Élan <b class="ac">${esc(D.settings.license.plan)}</b> actif${D.settings.license.exp?' · expire le '+esc(fmtDate(D.settings.license.exp.slice(0,10))):' · à vie'}`:'Version gratuite — toutes les fonctions de base sont disponibles.'}</div>
    <button class="btn sm block" data-act="license">${D.settings.license?'Gérer la licence':'Importer une licence'}</button>
  </div>
  <div class="card"><b class="small">Académie</b>
    <div class="small muted" style="margin:8px 0">Pack ${esc(D.academy?.pack?.version||globalThis.ACADEMY?.version||'')} · ${globalThis.academyOverall?academyOverall().done+'/'+academyOverall().total:''} leçons terminées.</div>
    <input type="file" id="aca-file" accept=".json,application/json" class="hidden" data-act="aca-do-import">
    <div class="row" style="gap:6px"><button class="btn sm grow" data-act="aca-import">Importer un pack</button><button class="btn sm gh grow" data-act="aca-reset">Réinitialiser</button></div>
  </div>
  <div class="card"><b class="small">Sauvegarde & portabilité</b>
    <div class="tiny muted" style="margin:8px 0">Dernière sauvegarde : ${D.settings.lastBackup?esc(fmtDate(D.settings.lastBackup.slice(0,10))):'jamais'}</div>
    <div class="row" style="gap:6px">
      <button class="btn sm grow" data-act="enc-export">Export chiffré</button>
      <button class="btn sm grow" data-act="enc-import">Importer chiffré</button>
    </div>
    <div class="tiny muted" style="margin-top:8px">Chiffrement AES-GCM avec ta phrase secrète. Aucun serveur.</div>
  </div>
  <div class="card"><b class="small">Identité</b>
    <div class="grid2"><div><label class="f">Prénom</label><input class="f" id="pf-prenom" value="${esc(p.prenom)}"></div>
      <div><label class="f">Sexe</label><select class="f" id="pf-sexe"><option value="homme" ${p.sexe==='homme'?'selected':''}>Homme</option><option value="femme" ${p.sexe==='femme'?'selected':''}>Femme</option></select></div></div>
    <div class="grid3"><div><label class="f">Âge</label><input class="f" id="pf-age" type="text" value="${p.age}"></div>
      <div><label class="f">Taille (cm)</label><input class="f" id="pf-taille" type="text" value="${p.taille}"></div>
      <div><label class="f">Poids (kg)</label><input class="f" id="pf-poids" type="text" inputmode="decimal" value="${p.poids}"></div></div>
    <label class="f">Objectif principal</label><input class="f" id="pf-objectif" value="${esc(p.objectif)}">
    <button class="btn pri block" style="margin-top:12px" data-act="pfsave">Enregistrer</button>
  </div>
  <div class="card"><b class="small">Rythme hebdo</b>
    <div class="grid2"><div><label class="f">Muscu / sem.</label><input class="f" id="pf-rm" type="text" value="${p.rythme.muscu}"></div>
      <div><label class="f">Cardio / sem.</label><input class="f" id="pf-rc" type="text" value="${p.rythme.cardio}"></div></div>
    <button class="btn block" style="margin-top:8px" data-act="rythmesave">Mettre à jour</button>
  </div>
  <div class="card"><b class="small">Niveaux</b>
    <div class="row between small"><span>Muscu</span><span class="rank">${rankOf('muscu').name} · ${rankOf('muscu').n} badges</span></div>
    <div class="row between small" style="margin-top:6px"><span>Cardio</span><span class="rank">${rankOf('cardio').name} · ${rankOf('cardio').n} badges</span></div>
  </div>
  <div class="card"><div class="row between"><b class="small">Compagnon</b><span class="pill ${COACH_HIDDEN?'':'ac'}">${COACH_HIDDEN?'Masqué':'Visible'}</span></div>
    <p class="tiny muted" style="margin-top:6px">${p.sexe==='femme'?'Athéna · mode bienveillant':'Apollon · mode solaire'} — conseils et questions sur l'entraînement, le sommeil, la nutrition et la régularité.</p>
    ${COACH_HIDDEN?`<div class="hint" style="margin-top:10px">${cn} est masqué. Tu peux le réafficher quand tu veux, ici ou depuis l’en-tête.</div>`:''}
    <div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap">
      <button class="btn grow" data-act="coach">Voir les messages</button>
      ${COACH_HIDDEN?`<button class="btn pri grow" data-act="coach-show" aria-label="Réafficher ${cn}">${icon('check')} Réafficher ${cn}</button>`:'<button class="btn gh grow" data-act="coach-toggle">Masquer</button>'}
    </div>
  </div>
  <div class="card"><b class="small">Apparence</b>
    <button class="btn block" id="btn-colors-profil" style="margin-top:8px" data-act="colors">Couleurs</button>
  </div>
  <div class="card"><b class="small">Données</b>
    <div class="row" style="margin-top:10px;gap:8px"><button class="btn grow" data-act="export">Exporter</button><button class="btn grow" data-act="import">Importer</button></div>
    <button class="btn danger block" style="margin-top:8px" data-act="wipe">Effacer mes données</button>
  </div>`;
};

/* ============ PHASE 1 — timer de repos ============ */
globalThis.REST={end:0,total:0,int:null};
globalThis.stopRest=function stopRest(){if(REST.int)clearInterval(REST.int);REST.int=null;REST.end=0}
globalThis.restTick=function restTick(){
  const el=$('#rest-countdown');if(!el){stopRest();return}
  const left=Math.max(0,Math.ceil((REST.end-Date.now())/1000));
  el.textContent=left?left+' s':'Prêt';
  const bar=$('#rest-bar');if(bar)bar.style.width=(REST.total?left/REST.total*100:0)+'%';
  if(!left){const t=REST.total;stopRest();if(t){toast('Repos terminé');burst('spark')}}
}
globalThis.startRest=function startRest(sec){
  stopRest();REST.end=Date.now()+sec*1000;REST.total=sec;
  REST.int=setInterval(restTick,250);restTick();toast('Repos '+sec+' s');
}
globalThis.restHTML=function restHTML(){
  return `<div class="card rest-box">
    <div class="row between"><span class="kpi-lab">${icon('clock')} Repos</span><span class="mono" id="rest-countdown">—</span></div>
    <div class="row" style="gap:6px;margin:10px 0 8px">${[60,90,120].map(v=>`<button class="btn sm grow" data-act="rest-start" data-v="${v}">${v} s</button>`).join('')}
      <button class="btn sm gh" data-act="rest-stop" aria-label="Arrêter le repos">✕</button></div>
    <div class="bar"><i id="rest-bar" style="width:0%"></i></div>
  </div>`;
}

/* ============ PHASE 1 — fiches exercices ============ */
globalThis.EX_INFO={
  'dev-couch':{d:'Développé couché : pectoraux, triceps et deltoïdes antérieurs. Allongé, barre ou haltères.',t:['Épaules basses et rentrées','Contrôle la descente','Pieds ancrés au sol']},
  'dev-couch-halt':{d:'Développé couché (haltères) : poussée horizontale, groupe pectoraux. Exécution contrôlée, amplitude complète.',t:['Épaules basses et rentrées','Contrôle la descente','Pousse jusqu’à l’extension complète']},
  'dev-couch-machine':{d:'Développé couché (machine) : poussée horizontale, groupe pectoraux. Exécution contrôlée, amplitude complète.',t:['Épaules basses et rentrées','Contrôle la descente','Pousse jusqu’à l’extension complète']},
  'dev-couch-smith':{d:'Développé couché (Smith) : poussée horizontale, groupe pectoraux. Exécution contrôlée, amplitude complète.',t:['Épaules basses et rentrées','Contrôle la descente','Pousse jusqu’à l’extension complète']},
  'dev-incline':{d:'Développé incliné (barre) : poussée horizontale, groupe pectoraux. Exécution contrôlée, amplitude complète.',t:['Épaules basses et rentrées','Contrôle la descente','Pousse jusqu’à l’extension complète']},
  'dev-incline-halt':{d:'Développé incliné (haltères) : poussée horizontale, groupe pectoraux. Exécution contrôlée, amplitude complète.',t:['Épaules basses et rentrées','Contrôle la descente','Pousse jusqu’à l’extension complète']},
  'dev-decline':{d:'Développé décliné : poussée horizontale, groupe pectoraux. Exécution contrôlée, amplitude complète.',t:['Épaules basses et rentrées','Contrôle la descente','Pousse jusqu’à l’extension complète']},
  'ecarte-halt':{d:'Écarté haltères : poussée horizontale, groupe pectoraux. Exécution contrôlée, amplitude complète.',t:['Épaules basses et rentrées','Contrôle la descente','Pousse jusqu’à l’extension complète']},
  'ecarte-poulie':{d:'Écarté poulie vis-à-vis : poussée horizontale, groupe pectoraux. Exécution contrôlée, amplitude complète.',t:['Épaules basses et rentrées','Contrôle la descente','Pousse jusqu’à l’extension complète']},
  'pec-deck':{d:'Pec deck : poussée horizontale, groupe pectoraux. Exécution contrôlée, amplitude complète.',t:['Épaules basses et rentrées','Contrôle la descente','Pousse jusqu’à l’extension complète']},
  'dips':{d:'Dips : poussée horizontale, groupe pectoraux. Exécution contrôlée, amplitude complète.',t:['Épaules basses et rentrées','Contrôle la descente','Pousse jusqu’à l’extension complète']},
  'pompes':{d:'Pompes : pectoraux, triceps et gainage au poids du corps.',t:['Corps aligné','Descente jusqu’au sol','Pousse jusqu’à extension complète']},
  'pull-over':{d:'Pull-over haltère : poussée horizontale, groupe pectoraux. Exécution contrôlée, amplitude complète.',t:['Épaules basses et rentrées','Contrôle la descente','Pousse jusqu’à l’extension complète']},
  'tractions-pron':{d:'Tractions en pronation : grand dorsal, trapèze inférieur et biceps.',t:['Épaules actives avant de tirer','Torse légèrement creusé','Descente complète et lente']},
  'tractions-sup':{d:'Tractions (supination) : tirage, groupe dos. Exécution contrôlée, amplitude complète.',t:['Épaules actives avant de tirer','Tire avec les coudes','Descente lente et complète']},
  'tractions-neutre':{d:'Tractions (prise neutre) : tirage, groupe dos. Exécution contrôlée, amplitude complète.',t:['Épaules actives avant de tirer','Tire avec les coudes','Descente lente et complète']},
  'tractions-lestees':{d:'Tractions lestées : tirage, groupe dos. Exécution contrôlée, amplitude complète.',t:['Épaules actives avant de tirer','Tire avec les coudes','Descente lente et complète']},
  'tirage-lat':{d:'Tirage vertical : grand dorsal. Poitrine contre le coussin, poignée vers le haut.',t:['Épaules basses','Tire avec les coudes','Ne pas se balancer en arrière']},
  'tirage-serree':{d:'Tirage vertical (prise serrée) : tirage, groupe dos. Exécution contrôlée, amplitude complète.',t:['Épaules actives avant de tirer','Tire avec les coudes','Descente lente et complète']},
  'tirage-neutre':{d:'Tirage vertical (prise neutre) : tirage, groupe dos. Exécution contrôlée, amplitude complète.',t:['Épaules actives avant de tirer','Tire avec les coudes','Descente lente et complète']},
  'tirage-horizontal':{d:'Tirage horizontal (poulie basse) : tirage, groupe dos. Exécution contrôlée, amplitude complète.',t:['Épaules actives avant de tirer','Tire avec les coudes','Descente lente et complète']},
  'tirage-horizontal-machine':{d:'Tirage horizontal (machine) : tirage, groupe dos. Exécution contrôlée, amplitude complète.',t:['Épaules actives avant de tirer','Tire avec les coudes','Descente lente et complète']},
  'row-barre':{d:'Rowing barre : tirage, groupe dos. Exécution contrôlée, amplitude complète.',t:['Épaules actives avant de tirer','Tire avec les coudes','Descente lente et complète']},
  'row-halteres':{d:'Rowing haltère : tirage, groupe dos. Exécution contrôlée, amplitude complète.',t:['Épaules actives avant de tirer','Tire avec les coudes','Descente lente et complète']},
  'row-tbar':{d:'Rowing T-bar : tirage, groupe dos. Exécution contrôlée, amplitude complète.',t:['Épaules actives avant de tirer','Tire avec les coudes','Descente lente et complète']},
  'row-machine':{d:'Rowing machine : tirage, groupe dos. Exécution contrôlée, amplitude complète.',t:['Épaules actives avant de tirer','Tire avec les coudes','Descente lente et complète']},
  'pull-over-poulie':{d:'Pull-over poulie : poussée horizontale, groupe dos. Exécution contrôlée, amplitude complète.',t:['Épaules basses et rentrées','Contrôle la descente','Pousse jusqu’à l’extension complète']},
  'deadlift':{d:'Soulevé de terre : chaîne postérieure complète. Barre au sol, hanches en arrière.',t:['Dos neutre, jamais arrondi','Barre collée au corps','Verrouille en haut sans cambrer']},
  'extension-lombaire':{d:'Extension lombaire : extension du bras, groupe dos. Exécution contrôlée, amplitude complète.',t:['Coudes serrés','Ne compense pas avec les épaules','Extension contrôlée']},
  'shrugs':{d:'Shrugs : tirage, groupe dos. Exécution contrôlée, amplitude complète.',t:['Épaules actives avant de tirer','Tire avec les coudes','Descente lente et complète']},
  'dev-mil':{d:'Développé militaire (barre) : poussée horizontale, groupe épaules. Exécution contrôlée, amplitude complète.',t:['Épaules basses et rentrées','Contrôle la descente','Pousse jusqu’à l’extension complète']},
  'dev-mil-halt':{d:'Développé militaire (haltères) : poussée horizontale, groupe épaules. Exécution contrôlée, amplitude complète.',t:['Épaules basses et rentrées','Contrôle la descente','Pousse jusqu’à l’extension complète']},
  'dev-mil-machine':{d:'Développé militaire (machine) : poussée horizontale, groupe épaules. Exécution contrôlée, amplitude complète.',t:['Épaules basses et rentrées','Contrôle la descente','Pousse jusqu’à l’extension complète']},
  'lat-lateral':{d:'Élévations latérales (haltères) : élévation latérale, groupe épaules. Exécution contrôlée, amplitude complète.',t:['Dos droit, pas d’arched','Monte à hauteur d’épaules','Charge légère, mouvement propre']},
  'elev-lat-poulie':{d:'Élévations latérales (poulie) : extension du bras, groupe épaules. Exécution contrôlée, amplitude complète.',t:['Coudes serrés','Ne compense pas avec les épaules','Extension contrôlée']},
  'elev-front':{d:'Élévations frontales : élévation latérale, groupe épaules. Exécution contrôlée, amplitude complète.',t:['Dos droit, pas d’arched','Monte à hauteur d’épaules','Charge légère, mouvement propre']},
  'oiseau':{d:'Oiseau : élévation latérale, groupe épaules. Exécution contrôlée, amplitude complète.',t:['Dos droit, pas d’arched','Monte à hauteur d’épaules','Charge légère, mouvement propre']},
  'row-face':{d:'Face pull : élévation latérale, groupe épaules. Exécution contrôlée, amplitude complète.',t:['Dos droit, pas d’arched','Monte à hauteur d’épaules','Charge légère, mouvement propre']},
  'arnold':{d:'Arnold press : élévation latérale, groupe épaules. Exécution contrôlée, amplitude complète.',t:['Dos droit, pas d’arched','Monte à hauteur d’épaules','Charge légère, mouvement propre']},
  'tirage-menton':{d:'Tirage menton : tirage, groupe épaules. Exécution contrôlée, amplitude complète.',t:['Épaules actives avant de tirer','Tire avec les coudes','Descente lente et complète']},
  'barre-biceps':{d:'Curl barre droite : flexion du bras, groupe biceps. Exécution contrôlée, amplitude complète.',t:['Coudes fixes le long du corps','Pas de balancier','Monte en supination']},
  'curl-ez':{d:'Curl barre EZ : flexion du bras, groupe biceps. Exécution contrôlée, amplitude complète.',t:['Coudes fixes le long du corps','Pas de balancier','Monte en supination']},
  'curl-biceps':{d:'Curl biceps : flexion du coude, bras au corps.',t:['Coudes fixes','Pas de balancier','Monte en supination']},
  'curl-marteau':{d:'Curl marteau : flexion du bras, groupe biceps. Exécution contrôlée, amplitude complète.',t:['Coudes fixes le long du corps','Pas de balancier','Monte en supination']},
  'curl-pupitre':{d:'Curl au pupitre : flexion du bras, groupe biceps. Exécution contrôlée, amplitude complète.',t:['Coudes fixes le long du corps','Pas de balancier','Monte en supination']},
  'curl-incline':{d:'Curl incliné : flexion du bras, groupe biceps. Exécution contrôlée, amplitude complète.',t:['Coudes fixes le long du corps','Pas de balancier','Monte en supination']},
  'curl-poulie':{d:'Curl poulie : flexion du bras, groupe biceps. Exécution contrôlée, amplitude complète.',t:['Coudes fixes le long du corps','Pas de balancier','Monte en supination']},
  'curl-concentre':{d:'Curl concentré : flexion du bras, groupe biceps. Exécution contrôlée, amplitude complète.',t:['Coudes fixes le long du corps','Pas de balancier','Monte en supination']},
  'poulie-triceps':{d:'Extension poulie haute (corde) : extension du bras, groupe triceps. Exécution contrôlée, amplitude complète.',t:['Coudes serrés','Ne compense pas avec les épaules','Extension contrôlée']},
  'extension-triceps':{d:'Extension poulie haute (barre) : extension du bras, groupe triceps. Exécution contrôlée, amplitude complète.',t:['Coudes serrés','Ne compense pas avec les épaules','Extension contrôlée']},
  'barre-front':{d:'Barre au front : extension du bras, groupe triceps. Exécution contrôlée, amplitude complète.',t:['Coudes serrés','Ne compense pas avec les épaules','Extension contrôlée']},
  'extension-nuque':{d:'Extension nuque : extension du bras, groupe triceps. Exécution contrôlée, amplitude complète.',t:['Coudes serrés','Ne compense pas avec les épaules','Extension contrôlée']},
  'kickback':{d:'Kickback : extension du bras, groupe triceps. Exécution contrôlée, amplitude complète.',t:['Coudes serrés','Ne compense pas avec les épaules','Extension contrôlée']},
  'dips-banc':{d:'Dips banc : poussée horizontale, groupe triceps. Exécution contrôlée, amplitude complète.',t:['Épaules basses et rentrées','Contrôle la descente','Pousse jusqu’à l’extension complète']},
  'dev-couch-serre':{d:'Développé couché prise serrée : poussée horizontale, groupe triceps. Exécution contrôlée, amplitude complète.',t:['Épaules basses et rentrées','Contrôle la descente','Pousse jusqu’à l’extension complète']},
  'squat':{d:'Squat : quadriceps, fessiers et ischio-jambiers. Barre sur le dos, descente profonde.',t:['Dos droit, regard droit','Genoux dans l’axe des pieds','Pousse depuis les talons']},
  'squat-smith':{d:'Squat (Smith) : poussée des jambes, groupe jambes. Exécution contrôlée, amplitude complète.',t:['Genoux dans l’axe des pieds','Dos neutre','Pousse depuis les talons']},
  'squat-goblet':{d:'Squat goblet : poussée des jambes, groupe jambes. Exécution contrôlée, amplitude complète.',t:['Genoux dans l’axe des pieds','Dos neutre','Pousse depuis les talons']},
  'leg-press':{d:'Presse à cuisses : poussée des jambes, groupe jambes. Exécution contrôlée, amplitude complète.',t:['Genoux dans l’axe des pieds','Dos neutre','Pousse depuis les talons']},
  'hack-squat':{d:'Hack squat : poussée des jambes, groupe jambes. Exécution contrôlée, amplitude complète.',t:['Genoux dans l’axe des pieds','Dos neutre','Pousse depuis les talons']},
  'fentes':{d:'Fentes : poussée des jambes, groupe jambes. Exécution contrôlée, amplitude complète.',t:['Genoux dans l’axe des pieds','Dos neutre','Pousse depuis les talons']},
  'squat-bulgare':{d:'Squat bulgare : poussée des jambes, groupe jambes. Exécution contrôlée, amplitude complète.',t:['Genoux dans l’axe des pieds','Dos neutre','Pousse depuis les talons']},
  'leg-extension':{d:'Leg extension : extension du bras, groupe jambes. Exécution contrôlée, amplitude complète.',t:['Coudes serrés','Ne compense pas avec les épaules','Extension contrôlée']},
  'curl-ischio':{d:'Leg curl (assis) : flexion du bras, groupe jambes. Exécution contrôlée, amplitude complète.',t:['Coudes fixes le long du corps','Pas de balancier','Monte en supination']},
  'leg-curl-allonge':{d:'Leg curl (allongé) : flexion du bras, groupe jambes. Exécution contrôlée, amplitude complète.',t:['Coudes fixes le long du corps','Pas de balancier','Monte en supination']},
  'sld-roumain':{d:'Soulevé de terre roumain : tirage, groupe jambes. Exécution contrôlée, amplitude complète.',t:['Épaules actives avant de tirer','Tire avec les coudes','Descente lente et complète']},
  'jambes-tendues':{d:'Jambes tendues : poussée des jambes, groupe jambes. Exécution contrôlée, amplitude complète.',t:['Genoux dans l’axe des pieds','Dos neutre','Pousse depuis les talons']},
  'hip-thrust':{d:'Hip thrust : fessiers et ischio-jambiers, barre ou poids sur les hanches.',t:['Menton rentré','Dos plat en haut','Serre les fessiers 1 s']},
  'mollets':{d:'Mollets debout : poussée des jambes, groupe jambes. Exécution contrôlée, amplitude complète.',t:['Genoux dans l’axe des pieds','Dos neutre','Pousse depuis les talons']},
  'mollets-assis':{d:'Mollets assis : poussée des jambes, groupe jambes. Exécution contrôlée, amplitude complète.',t:['Genoux dans l’axe des pieds','Dos neutre','Pousse depuis les talons']},
  'mollets-presse':{d:'Mollets presse : poussée des jambes, groupe jambes. Exécution contrôlée, amplitude complète.',t:['Genoux dans l’axe des pieds','Dos neutre','Pousse depuis les talons']},
  'adducteurs':{d:'Adducteurs : poussée des jambes, groupe jambes. Exécution contrôlée, amplitude complète.',t:['Genoux dans l’axe des pieds','Dos neutre','Pousse depuis les talons']},
  'abducteurs':{d:'Abducteurs : poussée des jambes, groupe jambes. Exécution contrôlée, amplitude complète.',t:['Genoux dans l’axe des pieds','Dos neutre','Pousse depuis les talons']},
  'ab-crunch':{d:'Crunch : gainage, groupe abdominaux. Exécution contrôlée, amplitude complète.',t:['Ventre rentré','Mouvement lent et contrôlé','Respire, ne retiens pas ton souffle']},
  'crunch-poulie':{d:'Crunch poulie : extension du bras, groupe abdominaux. Exécution contrôlée, amplitude complète.',t:['Coudes serrés','Ne compense pas avec les épaules','Extension contrôlée']},
  'releve-jambes-susp':{d:'Relevé de jambes (suspendu) : élévation latérale, groupe abdominaux. Exécution contrôlée, amplitude complète.',t:['Dos droit, pas d’arched','Monte à hauteur d’épaules','Charge légère, mouvement propre']},
  'releve-jambes-sol':{d:'Relevé de jambes (au sol) : élévation latérale, groupe abdominaux. Exécution contrôlée, amplitude complète.',t:['Dos droit, pas d’arched','Monte à hauteur d’épaules','Charge légère, mouvement propre']},
  'planche':{d:'Gainage : gainage, groupe abdominaux. Exécution contrôlée, amplitude complète.',t:['Ventre rentré','Mouvement lent et contrôlé','Respire, ne retiens pas ton souffle']},
  'gainage':{d:'Gainage latéral : gainage, groupe abdominaux. Exécution contrôlée, amplitude complète.',t:['Ventre rentré','Mouvement lent et contrôlé','Respire, ne retiens pas ton souffle']},
  'roue-abdo':{d:'Roue abdominale : gainage, groupe abdominaux. Exécution contrôlée, amplitude complète.',t:['Ventre rentré','Mouvement lent et contrôlé','Respire, ne retiens pas ton souffle']},
  'russian-twist':{d:'Russian twist : gainage, groupe abdominaux. Exécution contrôlée, amplitude complète.',t:['Ventre rentré','Mouvement lent et contrôlé','Respire, ne retiens pas ton souffle']},
  'tapis':{d:'Tapis de course : cardio, groupe cardio. Exécution contrôlée, amplitude complète.',t:['Échauffe 5 minutes','Garde un rythme régulier','Hydrate-toi avant et après']},
  'velo-machine':{d:'Vélo : cardio, groupe cardio. Exécution contrôlée, amplitude complète.',t:['Échauffe 5 minutes','Garde un rythme régulier','Hydrate-toi avant et après']},
  'elliptique':{d:'Elliptique : cardio, groupe cardio. Exécution contrôlée, amplitude complète.',t:['Échauffe 5 minutes','Garde un rythme régulier','Hydrate-toi avant et après']},
  'rameur-machine':{d:'Rameur : tirage, groupe cardio. Exécution contrôlée, amplitude complète.',t:['Épaules actives avant de tirer','Tire avec les coudes','Descente lente et complète']},
  'stepper':{d:'Stepper : cardio, groupe cardio. Exécution contrôlée, amplitude complète.',t:['Échauffe 5 minutes','Garde un rythme régulier','Hydrate-toi avant et après']},
  'corde-a-sauter':{d:'Corde à sauter : cardio, groupe cardio. Exécution contrôlée, amplitude complète.',t:['Échauffe 5 minutes','Garde un rythme régulier','Hydrate-toi avant et après']},
  'marche-inclinee':{d:'Marche inclinée : cardio, groupe cardio. Exécution contrôlée, amplitude complète.',t:['Échauffe 5 minutes','Garde un rythme régulier','Hydrate-toi avant et après']},
  'ep-court':{d:'Échauffement dynamique : mobilisation, groupe général. Exécution contrôlée, amplitude complète.',t:['Mouvement doux, sans à-coups','Respire profondément','Respecte ta amplitude']},
  'ep-roul':{d:'Foam roller : mobilisation, groupe général. Exécution contrôlée, amplitude complète.',t:['Mouvement doux, sans à-coups','Respire profondément','Respecte ta amplitude']},
  'etirement':{d:'Étirements globals : mobilisation, groupe général. Exécution contrôlée, amplitude complète.',t:['Mouvement doux, sans à-coups','Respire profondément','Respecte ta amplitude']},
  'course':{d:'Course à pied : cardio, groupe cardio. Exécution contrôlée, amplitude complète.',t:['Échauffe 5 minutes','Garde un rythme régulier','Hydrate-toi avant et après']},
  'velo':{d:'Vélo : cardio, groupe cardio. Exécution contrôlée, amplitude complète.',t:['Échauffe 5 minutes','Garde un rythme régulier','Hydrate-toi avant et après']},
  'corde':{d:'Corde à sauter : cardio, groupe cardio. Exécution contrôlée, amplitude complète.',t:['Échauffe 5 minutes','Garde un rythme régulier','Hydrate-toi avant et après']},
  'rameur':{d:'Rameur : tirage, groupe cardio. Exécution contrôlée, amplitude complète.',t:['Épaules actives avant de tirer','Tire avec les coudes','Descente lente et complète']},
  'hiit':{d:'HIIT / Tabata : cardio, groupe cardio. Exécution contrôlée, amplitude complète.',t:['Échauffe 5 minutes','Garde un rythme régulier','Hydrate-toi avant et après']},
  'marche':{d:'Marche rapide : cardio, groupe cardio. Exécution contrôlée, amplitude complète.',t:['Échauffe 5 minutes','Garde un rythme régulier','Hydrate-toi avant et après']},
  'push':{d:'Push : cardio, groupe cardio. Exécution contrôlée, amplitude complète.',t:['Échauffe 5 minutes','Garde un rythme régulier','Hydrate-toi avant et après']},
  'pull':{d:'Pull : cardio, groupe cardio. Exécution contrôlée, amplitude complète.',t:['Échauffe 5 minutes','Garde un rythme régulier','Hydrate-toi avant et après']},
  'legs':{d:'Legs : cardio, groupe cardio. Exécution contrôlée, amplitude complète.',t:['Échauffe 5 minutes','Garde un rythme régulier','Hydrate-toi avant et après']},
  'full':{d:'Full body : cardio, groupe cardio. Exécution contrôlée, amplitude complète.',t:['Échauffe 5 minutes','Garde un rythme régulier','Hydrate-toi avant et après']},
};
globalThis.exInfo=function exInfo(e){
  const key=typeof e==='object'?(e.id||''):e,base=EX_INFO[key]||null;
  const nom=typeof e==='object'?(e.nom||key):(e||'Exercice'),grp=(e&&e.grp)||'Général';
  const info=base||{d:`${nom} — groupe musculaire : ${grp}.`,t:['Garde une posture stable','Contrôle le mouvement','Ajuste la charge à ton niveau']};
  openSheet(nom,`<div class="row" style="gap:12px">
    <div class="ex-fig ex-fig-big" style="${exFigStyle((EX_FIG_DATA.map[key]??0))}" aria-hidden="true"></div>
    <div class="grow"><b>${esc(nom)}</b><div class="tiny muted">${esc(grp)}</div></div></div>
    <p class="small muted" style="margin-top:12px">${esc(info.d)}</p>
    <div class="sec-title" style="margin-top:14px">Points clés</div>
    ${info.t.map(x=>`<div class="list-row small"><span class="ac">✓</span><span class="grow">${esc(x)}</span></div>`).join('')}
    <div class="hint" style="margin-top:12px">Fiche indicative. Écoute ton corps et adapte la charge.</div>`);
}

/* ============ PHASE 1 — historique exercice / 1RM ============ */
globalThis.exerciseHistory=function exerciseHistory(){
  const acts=D.activities.filter(a=>a.type==='muscu'&&(a.exos||[]).length);
  const names=[...new Set(acts.flatMap(a=>a.exos.map(e=>e.nom)))];
  if(!names.length)return `<div class="card"><b class="small">${icon('chart')} Historique par exercice</b>
    <div class="empty tiny">Enregistre une séance muscu pour voir ta progression par exercice.</div></div>`;
  const nom=(SUB.hexo&&names.includes(SUB.hexo))?SUB.hexo:names[0];
  const rows=acts.filter(a=>a.exos.some(e=>e.nom===nom)).slice(-12).map(a=>{
    const st=bestSetFor(a,nom);
    return st?{date:a.date,valeur:st.kg,one:epley1RM(st.kg,st.reps),reps:st.reps}:null;
  }).filter(Boolean);
  const best1=rows.reduce((m,r)=>Math.max(m,r.one),0);
  const prs=rows.slice().sort((a,b)=>b.one-a.one).slice(0,3);
  const chart=rows.length>1?lineChart(rows):'<div class="empty tiny">Deux séances minimum pour tracer la courbe.</div>';
  return `<div class="card"><b class="small">${icon('chart')} Historique par exercice</b>
    <select class="f" data-act="hexo" style="margin-top:10px">${names.map(n=>`<option ${n===nom?'selected':''}>${esc(n)}</option>`).join('')}</select>
    <div class="grid2" style="margin-top:10px">
      <div class="stat"><b class="ac mono">${fmtNum(best1)}</b><span>1RM estimé (kg)</span></div>
      <div class="stat"><b class="mono">${rows.length}</b><span>séances</span></div>
    </div>
    ${chart}
    <div class="tiny muted" style="margin-top:8px">Meilleures séries</div>
    ${prs.map(x=>`<div class="row between small" style="padding:4px 0;border-bottom:1px solid var(--line)"><span class="muted">${fmtDate(x.date)}</span><b class="mono">${fmtNum(x.valeur)} × ${x.reps} · ${fmtNum(x.one)} 1RM</b></div>`).join('')||'<div class="tiny dim">—</div>'}
    <div class="tiny muted" style="margin-top:8px">1RM estimé par la formule d'Epley, indicatif.</div>
  </div>`;
}

/* ============ PHASE 4 — GPS cardio ============ */
globalThis.GPS={watch:null,active:false,last:null,meters:0,start:0};
globalThis.gpsDistance=function gpsDistance(a,b){
  const R=6371000,rad=x=>x*Math.PI/180;
  const dLat=rad(b.lat-a.lat),dLon=rad(b.lon-a.lon);
  const x=Math.sin(dLat/2)**2+Math.cos(rad(a.lat))*Math.cos(rad(b.lat))*Math.sin(dLon/2)**2;
  return 2*R*Math.asin(Math.sqrt(x));
}
globalThis.gpsHTML=function gpsHTML(){
  return `<div class="card" id="gps-card">
    <div class="row between"><span class="kpi-lab">${icon('shoe')} Suivi GPS</span><span class="mono" id="gps-dist">${GPS.active?(GPS.meters/1000).toFixed(2)+' km':'—'}</span></div>
    <div class="row" style="gap:6px;margin-top:10px">
      <button class="btn sm grow" data-act="gps-start">${GPS.active?'Reprendre':'Démarrer'}</button>
      <button class="btn sm gh" data-act="gps-stop" ${GPS.active?'':'disabled'}>Arrêter</button>
    </div>
    <div class="tiny muted" style="margin-top:8px">${GPS.active?'Enregistrement en cours…':'Localisation uniquement pendant la séance, jamais envoyée.'}</div>
  </div>`;
}
globalThis.gpsStart=function gpsStart(){
  if(!navigator.geolocation){toast('GPS indisponible sur cet appareil');return}
  if(GPS.watch)navigator.geolocation.clearWatch(GPS.watch);
  GPS.active=true;GPS.start=GPS.start||Date.now();
  GPS.watch=navigator.geolocation.watchPosition(p=>{
    const pt={lat:p.coords.latitude,lon:p.coords.longitude};
    if(GPS.last)GPS.meters+=gpsDistance(GPS.last,pt);
    GPS.last=pt;
    const el=$('#gps-dist');if(el)el.textContent=(GPS.meters/1000).toFixed(2)+' km';
  },()=>toast('Position indisponible'),{enableHighAccuracy:true,maximumAge:2000,timeout:10000});
  render();toast('Suivi GPS démarré');
}
globalThis.gpsStop=function gpsStop(){
  if(GPS.watch)navigator.geolocation.clearWatch(GPS.watch);
  GPS.watch=null;
  if(!GPS.active)return;
  const km=Math.round(GPS.meters/1000*100)/100,mins=Math.max(1,Math.round((Date.now()-GPS.start)/60000));
  GPS.active=false;GPS.last=null;
  if(km>0){
    D.activities.push({id:uid(),date:ymd(),type:'cardio',mode:EDIT.cmode||'course',duree:mins,distance:km,tours:0,note:'GPS',avis:0});
    D.streak.best=Math.max(D.streak.best,currentStreak());save();toast(km+' km enregistrés');
  }else toast('Distance trop faible — séance non enregistrée');
  GPS.meters=0;GPS.start=0;render();
}
