'use strict';
/* ============ LOGIQUE MÉTIER ============ */
globalThis._doneKey='';globalThis._doneSet=null;
globalThis.doneDays=function doneDays(){
  const ad=D.academy?.done||{},aks=Object.keys(ad);
  const k=[D.activities.length,D.activities.at(-1)?.id,D.streak.rest.length,D.streak.rest.at(-1),aks.length,ad[aks.at(-1)]?.date||''].join('|');
  if(k===_doneKey&&_doneSet)return _doneSet;
  _doneKey=k;_doneSet=new Set(D.activities.map(a=>a.date));D.streak.rest.forEach(r=>_doneSet.add(r));
  aks.forEach(id=>{if(ad[id]?.date)_doneSet.add(ad[id].date)});
  return _doneSet;
}
globalThis.isDone=function isDone(date){const s=doneDays();return s.has(date)}
globalThis.currentStreak=function currentStreak(){
  let n=0,d=ymd(),s=doneDays();
  if(!s.has(d))d=dayAdd(d,-1); // le jour en cours n'est pas encore validé
  while(s.has(d)){n++;d=dayAdd(d,-1)}
  return n;
}
globalThis.streakSport=function streakSport(sp){
  const days=new Set(D.activities.filter(a=>a.type===sp).map(a=>a.date));
  let n=0,d=ymd();if(!days.has(d))d=dayAdd(d,-1);
  while(days.has(d)){n++;d=dayAdd(d,-1)}
  return n;
}
globalThis.lessonStreak=function lessonStreak(){
  const ad=globalThis.D?.academy?.done||{},days=new Set(Object.values(ad).map(x=>x.date).filter(Boolean));
  let n=0,d=ymd();if(!days.has(d))d=dayAdd(d,-1);
  while(days.has(d)){n++;d=dayAdd(d,-1)}
  return n;
};
globalThis.weekStatus=function weekStatus(){
  const out=[];let d=ymd();for(let i=6;i>=0;i--)out.push(dayAdd(d,-i));return out;
}
globalThis.todayActivities=function todayActivities(){const t=ymd();return D.activities.filter(a=>a.date===t)}
globalThis.recordMeasure=function recordMeasure(sport,exo,mesure,valeur){
  if(valeur===null||valeur===undefined||valeur==='')return null;
  const m={id:uid(),date:ymd(),sport,exo,mesure,valeur:Number(valeur)||0};
  D.measurements.push(m);return m;
}
globalThis.detectRecords=function detectRecords(items,sport){
  const batch=new Set(items.map(i=>i.id).filter(Boolean));
  const idx=new Map();
  D.measurements.forEach(m=>{
    if(batch.has(m.id))return;
    const k=m.exo+'|'+m.mesure,v=idx.get(k);
    if(v===undefined||m.valeur>v)idx.set(k,m.valeur);
  });
  return items.filter(it=>{
    const mx=idx.get(it.exo+'|'+it.mesure);
    return mx!==undefined&&it.valeur>mx; // première mesure = référence
  }).map(({exo,mesure,valeur})=>({exo,mesure,valeur,sport:sport||'muscu'}));
}
globalThis.weeklyMinutes=function weeklyMinutes(){return D.activities.filter(a=>a.date>=dayAdd(ymd(),-6)).reduce((s,a)=>s+(a.duree||0),0)}
globalThis.badgeDefs=function badgeDefs(){
  const out=[];
  const add=(sp,k,i,t,ok)=>out.push({id:sp+'-'+k+i,kind:k,level:i,art:badgeArt(k,i),t,ok});
  ['muscu','cardio'].forEach(sp=>{
    const label=sp==='muscu'?'muscu':'cardio';
    [10,25,50,100].forEach((n,i)=>add(sp,'n',i+1,`${n} séances ${label}`,()=>D.activities.filter(a=>a.type===sp).length>=n));
    [3,7,14,30].forEach((n,i)=>add(sp,'s',i+1,`Streak de ${n} jours`,()=>streakSport(sp)>=n));
    if(sp==='muscu'){
      [1000,5000,10000,25000].forEach((n,i)=>add(sp,'v',i+1,`${n>=1000?(n/1000)+' t soulevée':n+' kg soulevés'}`,()=>volumeKg()>=n));
    }else{
      [10,25,50,100].forEach((n,i)=>add(sp,'v',i+1,`${n} km cumulés`,()=>volumeKm()>=n));
    }
    [1,5,15,30].forEach((n,i)=>add(sp,'r',i+1,`${n} record${n>1?'s':''} battu${n>1?'s':''}`,()=>(D.records||[]).filter(r=>(r.sport||'muscu')===sp).length>=n));
    [[2,2],[3,4],[4,8],[5,12]].forEach(([n,w],i)=>add(sp,'g',i+1,`${n} séances/sem. pendant ${w} sem.`,()=>bestWeeklyRun(n,sp)>=w));
  });
  const courseDone=()=>Object.keys(globalThis.D?.academy?.done||{}).length;
  const quizDone=()=>Object.values(globalThis.D?.academy?.done||{}).filter(x=>x.score!=null).length;
  [[1,'1 leçon terminée'],[10,'10 leçons terminées'],[30,'30 leçons terminées']].forEach(([n,t],i)=>
    add('course','n',i+1,t,()=>courseDone()>=n));
  [7,14,30].forEach(n=>add('course','s',n,`Série de ${n} jours de cours`,()=>lessonStreak()>=n));
  add('course','q',10,'10 quiz validés',()=>quizDone()>=10);
  add('course','asyn',1,'Bilan du mois validé',()=>!!globalThis.D?.checked?.['aca-nps']);
  return out;
}
globalThis._badgeKey='';
globalThis.syncBadges=function syncBadges(){
  const key=[CUR,D.activities.length,D.measurements.length,D.records.length,currentStreak(),D.activities.at(-1)?.date||'',(D.gemLog||[]).length,Object.keys(D.academy?.done||{}).length,lessonStreak()].join('|');
  if(key===_badgeKey)return;
  _badgeKey=key;
  const defs=badgeDefs(),ids=new Set(defs.map(b=>b.id));
  D.badges=(D.badges||[]).filter(id=>ids.has(id));
  defs.forEach(b=>{if(b.ok()&&!D.badges.includes(b.id))D.badges.push(b.id)});
}
globalThis.rankOf=function rankOf(sp){const n=D.badges.filter(b=>b.startsWith(sp+'-')).length;let r=RANGS[0];for(const x of RANGS)if(n>=x.min)r=x;return {name:r.n,n}}
globalThis.olympe=function olympe(){return ['muscu','cardio'].filter(s=>rankOf(s).n>=20).length}
globalThis.globalRank=function globalRank(){
  const total=D.badges.length;
  if(total>=badgeDefs().length)return 'Divinité';
  if(total>=20)return 'Demi-dieu';
  if(total>=10)return 'Héros';
  if(total>=4)return 'Guerrier';
  return 'Éphèbe';
}
globalThis.weekKey=function weekKey(date){
  const d=new Date(date+'T12:00:00');d.setDate(d.getDate()-((d.getDay()+6)%7));return ymd(d);
}
globalThis.bestWeeklyRun=function bestWeeklyRun(min,sp){
  const weeks={};
  D.activities.forEach(a=>{if(sp&&a.type!==sp)return;const k=weekKey(a.date);weeks[k]=(weeks[k]||0)+1});
  let run=0,best=0,cur=weekKey(ymd());
  for(let i=0;i<52;i++){
    if((weeks[cur]||0)>=min){run++;best=Math.max(best,run)}else run=0;
    const d=new Date(cur+'T12:00:00');d.setDate(d.getDate()-7);cur=ymd(d);
  }
  return best;
}
/* Parcours unique des séries d'une séance, utilisé par les stats et l'historique */
globalThis.activitySets=function activitySets(a){
  return (a.exos||[]).flatMap(e=>(e.sets||[]).filter(s=>num(s.kg)||num(s.reps)).map(s=>({exo:e.nom,kg:num(s.kg),reps:num(s.reps),date:a.date})));
}
globalThis.legacySets=function legacySets(a){return (a.exos||[]).reduce((n,e)=>n+(num(e.series)||0),0)}
/* Toutes les séries de toutes les séances (migration v4 incluse) */
globalThis.allSets=function allSets(){return D.activities.flatMap(activitySets)}
/* mesure manuelle « Mesurer » : 1 kg + 1 répétitions = un volume */
globalThis.manualWork=function manualWork(){
  return D.activities.filter(a=>a.program==='Mesure'&&!(a.exos||[]).some(e=>(e.sets||[]).length)).map(a=>{
    const ms=D.measurements.filter(m=>(a.mids||[]).includes(m.id));
    return {kg:ms.find(m=>m.mesure==='kg')?.valeur||0,reps:ms.find(m=>m.mesure==='répétitions')?.valeur||1};
  }).filter(x=>x.kg>0); /* une mesure sans poids n'est pas une série */
}
globalThis.volumeKg=function volumeKg(){
  const sets=allSets().reduce((s,x)=>s+x.kg*x.reps,0);
  const manual=manualWork().reduce((s,x)=>s+x.kg*x.reps,0);
  return Math.round((sets+manual)*100)/100;
}
globalThis.maxKg=function maxKg(){return Math.max(0,...allSets().map(x=>x.kg),...manualWork().map(x=>x.kg))}
globalThis.bestSet=function bestSet(){return allSets().concat(manualWork()).reduce((b,x)=>x.kg*x.reps>(b?.kg||0)*(b?.reps||0)?x:b,null)}
globalThis.totalSets=function totalSets(){return allSets().length+manualWork().length}
globalThis.volumeKm=function volumeKm(){return D.activities.filter(a=>a.type==='cardio').reduce((s,a)=>s+(a.distance||0),0)}
/* ============ VUES ============ */
globalThis.header=function header(){
  const th=D.settings.theme==='dark'?'☼':'☾',rn=(globalThis.coachCfg?coachCfg().nom:'Apollon');
  return `<header class="top"><div class="topin">
    <div class="row" style="gap:10px"><div class="logo">élan<span class="dotac"></span></div><span class="gempill">${icon('gem')} ${D.gems||0}</span></div>
    <div class="topbtns">
      <button class="icobtn" id="btn-colors" data-act="colors" title="Couleurs" aria-label="Choisir les couleurs">${icon('palette')}</button>
      <button class="icobtn" data-act="lang" title="Langue / Language" aria-label="Changer de langue">${I18N.lang==='fr'?'FR':'EN'}</button>
      <button class="icobtn coach-restore" id="btn-coach-restore" data-act="coach-show" title="Réafficher ${rn}" aria-label="Réafficher ${rn}" hidden>${icon('bolt')}</button>
      <button class="icobtn" data-act="theme" title="Changer de thème" aria-label="Changer de thème">${th}</button>
      <button class="icobtn" data-act="more" title="Menu" aria-label="Menu">${icon('menu')}</button>
      <button class="icobtn avatar-btn" data-act="compte" title="Compte" aria-label="Compte">${avatarHTML()}</button>
    </div>
  </div></header>`;
}
globalThis.nav=function nav(){
  const it=[['today','cal','Jour'],['muscu','mus','Muscu'],['add','plus','Ajouter'],['cardio','run','Cardio'],['progres','chart','Progrès']];
  return `<nav id="nav"><div class="navin">${it.map(([id,ic,lb])=>
    id==='add'?`<button class="nb add" data-act="new" aria-label="Ajouter une activité"><i>${icon('plus')}</i></button>`:
    `<a class="nb ${VIEW===id?'on':''}" href="#${id}" data-go="${id}"><span class="nb-ic">${icon(ic)}</span><span>${lb}</span></a>`).join('')}</div></nav>`;
}
globalThis.bannerHTML=function bannerHTML(){
  const bn=equipped('banner');
  const key=bn.replace('banner-','');
  return ['stade','temple','neon'].includes(key)?`<button class="banner banner-${key}" data-act="gotoprofil" aria-label="Modifier la bannière"></button>`:'';
}

/* ============ PHASE 1 — progression ============ */
globalThis.lastSessionFor=function lastSessionFor(nom){
  const a=D.activities.filter(x=>x.type==='muscu'&&(x.exos||[]).some(e=>e.nom===nom)).slice().reverse();
  return a[0]||null;
}
globalThis.bestSetFor=function bestSetFor(a,nom){
  const e=(a.exos||[]).find(x=>x.nom===nom);if(!e)return null;
  return (e.sets||[]).filter(x=>num(x.kg)>0||num(x.reps)>0).reduce((b,x)=>{
    const kg=num(x.kg),reps=num(x.reps);
    return !b||kg*reps>b.kg*b.reps?{kg,reps}:b;
  },null);
}
globalThis.epley1RM=function epley1RM(kg,reps){return kg>0&&reps>0?Math.round(kg*(1+reps/30)*10)/10:0}
globalThis.nextSuggestion=function nextSuggestion(nom){
  const a=lastSessionFor(nom),set=a&&bestSetFor(a,nom);if(!set)return null;
  const kg=set.kg,reps=set.reps;
  return {
    kg:reps>=8?Math.round((kg+2.5)*10)/10:kg,
    reps:reps>=8?Math.max(6,reps-1):reps+1,
    oneRM:epley1RM(kg,reps),date:a.date
  };
}
globalThis.suggestionsHTML=function suggestionsHTML(){
  const names=[...new Set(D.activities.filter(a=>a.type==='muscu').slice(-8).reverse().flatMap(a=>(a.exos||[]).map(e=>e.nom)))].slice(0,3);
  if(!names.length)return '';
  return `<div class="card"><div class="kpi-lab">${icon('bolt')} Prochain pas</div>
    ${names.map(n=>{const v=nextSuggestion(n);return v?`<div class="row between small" style="padding:6px 0"><span class="grow">${esc(n)}</span><b class="ac mono">${fmtNum(v.kg)} kg × ${v.reps}</b></div>`:''}).join('')}
    <div class="tiny muted" style="margin-top:6px">Calculé à partir de ta dernière séance. À toi d'ajuster.</div></div>`;
}

/* ============ PHASE 2 — intelligence ============ */
globalThis.PERIODS={
  force:{nom:'Force',desc:'3 à 5 séries lourdes, 4–6 reps, repos 2 à 3 min.',reps:'4–6',kg:+2.5},
  volume:{nom:'Volume',desc:'3 à 4 séries, 8–12 reps, repos 60–90 s.',reps:'8–12',kg:+2.5},
  endurance:{nom:'Endurance',desc:'2 à 3 séries, 15–20 reps, repos 45 s.',reps:'15–20',kg:0},
  equilibre:{nom:'Équilibre',desc:'Alternance force et volume selon ta récupération.',reps:'6–12',kg:+2.5}
};
globalThis.lastSessionsFor=function lastSessionsFor(nom,n){
  return D.activities.filter(a=>a.type==='muscu'&&(a.exos||[]).some(e=>e.nom===nom)).slice(-(n||3)).reverse();
}
globalThis.stagnationList=function stagnationList(){
  const names=[...new Set(D.activities.filter(a=>a.type==='muscu').flatMap(a=>(a.exos||[]).map(e=>e.nom)))];
  return names.filter(nom=>{
    const a=lastSessionsFor(nom,3).map(x=>bestSetFor(x,nom)).filter(Boolean);
    if(a.length<3)return false;
    const r=a.map(x=>epley1RM(x.kg,x.reps));
    return r[2]<=r[1]&&r[1]<=r[0];
  });
}
globalThis.weeklyReport=function weeklyReport(){
  const all=D.activities,week=all.filter(a=>a.date>=dayAdd(ymd(),-6));
  const prev=all.filter(a=>a.date>=dayAdd(ymd(),-13)&&a.date<dayAdd(ymd(),-6));
  const mins=a=>a.reduce((s,x)=>s+(x.duree||0),0);
  const out=[];
  out.push(week.length?`${week.length} séance${week.length>1?'s':''} cette semaine · ${fmtMin(mins(week))} d'entraînement.`
                      :'Aucune séance cette semaine : 20 minutes suffisent pour relancer la série.');
  const ad=Object.values(D.academy?.done||{}),lw=ad.filter(x=>x.date>=dayAdd(ymd(),-6)).length;
  out.push(`${lw} leçon${lw>1?'s':''} terminée${lw>1?'s':''} cette semaine · série de ${lessonStreak()} j.`);
  const m1=mins(week),m2=mins(prev);
  if(m1&&m2){const pct=Math.round((m1-m2)/m2*100);
    out.push(pct>=0?`Temps d'entraînement en hausse de ${pct} % sur 7 jours.`:`Temps d'entraînement en baisse de ${Math.abs(pct)} % sur 7 jours.`)}
  const st=stagnationList();
  if(st.length)out.push(`Stagnation sur ${st.slice(0,2).map(esc).join(', ')} : change la charge ou le nombre de séries.`);
  else if(D.records?.length)out.push(`${D.records.length} record${D.records.length>1?'s':''} enregistré${D.records.length>1?'s':''} au total.`);
  return out.slice(0,4);
}
globalThis.phase2HTML=function phase2HTML(){
  const per=PERIODS[D.settings.period]||PERIODS.equilibre,rep=weeklyReport();
  return `<div class="card"><div class="row between"><span class="kpi-lab">${icon('target')} Cycle d'entraînement</span><span class="pill ac">${per.reps} reps</span></div>
    <div class="tiny muted" style="margin:8px 0 10px">${esc(per.desc)}</div>
    <div class="seg">${Object.entries(PERIODS).map(([k,v])=>`<button class="${D.settings.period===k?'on':''}" data-act="period" data-v="${k}">${v.nom}</button>`).join('')}</div>
  </div>
  <div class="card"><span class="kpi-lab">${icon('bolt')} Rapport de la semaine</span>
    ${rep.map(x=>`<div class="row small" style="gap:8px;padding:5px 0;align-items:flex-start"><span class="ac">•</span><span class="grow">${esc(x)}</span></div>`).join('')}
    <button class="btn sm block" style="margin-top:8px" data-act="notify">${D.settings.notify?'Rappels activés':'Activer les rappels'}</button>
  </div>`;
}
globalThis.notify=function notify(title,body){
  if('Notification' in window&&Notification.permission==='granted'){try{new Notification(title,{body})}catch{}}
}
globalThis.askNotify=function askNotify(){
  if(!('Notification' in window)){toast('Notifications non supportées');return}
  Notification.requestPermission().then(p=>{
    if(p==='granted'){D.settings.notify=true;save();render();toast('Rappels activés')}
    else toast('Notifications refusées');
  });
}
globalThis.academyReminder=function academyReminder(){
  if(!D||!D.settings.notify||Notification.permission!=='granted')return;
  if(!globalThis.ACADEMY||!globalThis.academyUnlocked)return;
  const s=globalThis.academyState?.();if(!s)return;
  const t=ymd();
  D.settings.noticeLog=D.settings.noticeLog||{};
  for(const c of ACADEMY.courses){
    const l=(c.lessons||[]).find(x=>!s.done[x.id]&&academyUnlocked(x.id));
    if(!l)continue;
    const key='lesson-'+l.id;
    if(D.settings.noticeLog[key]!==t){
      D.settings.noticeLog[key]=t;save();
      notify('Élan — prochain cours',`${l.titre} · ${l.duree} min`);
    }
    break;
  }
};
globalThis.checkReminder=function checkReminder(){
  if(!D||!D.settings.notify||Notification.permission!=='granted')return;
  const h=new Date().getHours(),t=ymd();
  if(h===D.settings.notifyHour&&D.settings.lastNotify!==t){
    D.settings.lastNotify=t;save();notify('Élan — heure de bouger !',weeklyReport()[0]);
  }
  academyReminder();
}
