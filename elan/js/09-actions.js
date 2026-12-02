'use strict';
/* ============ ACTIONS ============ */
globalThis.syncWorkout=function syncWorkout(){
  syncSets();
  const n=$('#w-note');if(n)EDIT.wNote=n.value;
}
globalThis.syncSets=function syncSets(){
  $$('[data-wset]').forEach(x=>{
    if(!EDIT.workout)return;
    const s=EDIT.workout.exos[+x.dataset.wset]?.sets?.[+x.dataset.s];
    if(s)s[x.dataset.k]=x.value;
  });
}
globalThis.openExoPicker=function openExoPicker(){
  openSheet('Ajouter un exercice',`
    <input class="f" id="ex-search" placeholder="Rechercher un exercice…" autocomplete="off">
    <div class="tiny muted" style="margin-top:8px">Bibliothèque complète + tes exercices personnalisés.</div>
    <div id="ex-results" style="margin-top:10px">${exoListHTML('')}</div>`);
  $('#ex-search').addEventListener('input',e=>{$('#ex-results').innerHTML=exoListHTML(e.target.value)});
}
globalThis.exoListHTML=function exoListHTML(q){
  const l=allExos().filter(e=>e.cat!=='cardio'&&(e.nom.toLowerCase().includes(q.toLowerCase())||String(e.grp||'').toLowerCase().includes(q.toLowerCase())));
  return l.map(e=>`<button class="list-row" style="width:100%;text-align:left" data-act="pick-exo" data-id="${e.id}">
    ${exFigure(e)}<div class="grow"><b>${esc(e.nom)}</b><div class="tiny muted">${esc(e.grp||'')}</div></div><div class="ac">＋</div>
  </button>`).join('')||'<div class="empty tiny">Aucun résultat.</div>';
}
globalThis.saveWorkout=function saveWorkout(){
  syncWorkout();
  const w=EDIT.workout;
  const exos=w.exos.map(e=>({...e,sets:(e.sets||[]).map(s=>({kg:setVal(s.kg),reps:setVal(s.reps)})).filter(s=>s.kg||s.reps)})).filter(e=>e.sets.length);
  if(!exos.length){toast('Renseigne au moins une série (poids ou répétitions)');return}
  const items=[];
  exos.forEach(e=>{
    e.sets.forEach(s=>{
      const kg=num(s.kg),reps=num(s.reps);
      if(kg>0)items.push({exo:e.nom,mesure:'kg',valeur:kg});
      if(reps>0)items.push({exo:e.nom,mesure:'répétitions',valeur:reps});
    });
    items.push({exo:e.nom,mesure:'séries',valeur:e.sets.length});
  });
  const mids=[],rids=[];
  items.forEach(i=>{const meas=recordMeasure('muscu',i.exo,i.mesure,i.valeur);if(meas){mids.push(meas.id);i.id=meas.id}});
  const recs=detectRecords(items,'muscu');
  recs.forEach(r=>{const rec={id:uid(),date:ymd(),...r};D.records.push(rec);rids.push(rec.id)});
  const prog=D.programs.find(p=>p.id===w.prog);
  D.activities.push({id:uid(),date:ymd(),type:'muscu',program:prog?.nom||(w.prog==='libre'?'Libre':''),exos,note:EDIT.wNote||'',avis:EDIT.wAvis||0,duree:clamp(numv('#w-duree')||+EDIT.wDuree||0,0,1440),mids,rids});
  D.streak.best=Math.max(D.streak.best,currentStreak());
  EDIT.workout=null;EDIT.wNote='';EDIT.wAvis=0;EDIT.wDuree='';
  burst(recs.length?'laurel':'spark');
  commit();
  toast(recs.length?`Séance enregistrée · ${recs.length} record${recs.length>1?'s':''}`:'Séance enregistrée');
}
globalThis.saveCardio=function saveCardio(){
  const m=EDIT.cmode||'course',cfg=CARDIO.find(c=>c.id===m);
  const duree=numv('#c-duree'),dist=numv('#c-dist');
  if(!duree||duree<=0){toast('Indique une durée en minutes',$('#c-duree'));return}
  if(cfg.dist&&(!dist||dist<=0)){toast('Indique la distance en km',$('#c-dist'));return}
  D.activities.push({id:uid(),date:ymd(),type:'cardio',mode:m,duree,distance:cfg.dist?dist:0,tours:cfg.dist?0:dist,note:val('#c-note'),avis:EDIT.cAvis||0});
  D.streak.best=Math.max(D.streak.best,currentStreak());
  EDIT.cDuree='';EDIT.cDist='';EDIT.cNote='';EDIT.cAvis=0;
  burst('volt');commit();toast('Séance cardio enregistrée');
}
globalThis.openProgramEditor=function openProgramEditor(p){
  const all=allExos().filter(e=>e.cat!=='cardio'&&e.cat!=='warm'&&e.cat!=='stretch');
  openSheet(p?'Modifier '+p.nom:'Nouveau programme',`
    <label class="f">Nom</label><input class="f" id="pg-nom" value="${esc(p?.nom||'')}" placeholder="Ex : Push A">
    <label class="f">Icône</label><input class="f" id="pg-ic" value="${esc(p?.ic||'')}" maxlength="4">
    <label class="f">Exercices</label>
    <div style="max-height:40vh;overflow:auto;border:1px solid var(--line);border-radius:13px;padding:6px">
      ${all.map(e=>`<button class="list-row ptoggle ${p?.exos.includes(e.id)?'on':''}" data-act="ptoggle" data-id="${e.id}" style="width:100%;text-align:left;border-color:${p?.exos.includes(e.id)?'var(--ac)':'var(--line)'}">
        <div class="chk ${p?.exos.includes(e.id)?'on':''}">${p?.exos.includes(e.id)?'✓':''}</div><div class="grow small">${esc(e.nom)}</div></button>`).join('')}
    </div>
    <div class="pg-targets" style="margin-top:10px">
      ${all.map(e=>{
        const idx=(p?.exos||[]).findIndex(x=>typeof x==='string'?x===e.id:x.id===e.id);
        const t=idx>=0&&typeof p.exos[idx]==='object'?((p.exos[idx].targets||[])[0]||null):null;
        return `<div class="pg-target" data-pg="${e.id}" style="display:${idx>=0?'flex':'none'};gap:6px;align-items:center;padding:5px 0;border-bottom:1px solid var(--line)">
          <span class="grow small">${esc(e.nom)}</span>
          <input class="f" data-pg-kg style="width:70px;min-height:38px" inputmode="decimal" placeholder="kg" value="${esc(t?.kg||'')}" aria-label="Objectif kg ${esc(e.nom)}">
          <input class="f" data-pg-reps style="width:58px;min-height:38px" inputmode="numeric" placeholder="reps" value="${esc(t?.reps||'')}" aria-label="Objectif répétitions ${esc(e.nom)}">
        </div>`;
      }).join('')}
    </div>
    <div class="tiny muted" style="margin-top:8px">Objectifs facultatifs : ils pré-rempliront les séries de la séance.</div>
    <button class="btn pri block" style="margin-top:12px" data-act="psaveProg" data-id="${p?.id||''}">Enregistrer</button>`);
}
globalThis.saveProgram=function saveProgram(){
  const nom=val('#pg-nom').trim();if(!nom){toast('Donne un nom au programme');return}
  const exos=$$('.ptoggle.on').map(x=>{
    const id=x.dataset.id,row=document.querySelector('.pg-target[data-pg="'+id+'"]');
    const kg=row?.querySelector('[data-pg-kg]')?.value||'',reps=row?.querySelector('[data-pg-reps]')?.value||'';
    return (kg||reps)?{id,targets:[{kg,reps}]}:id;
  });
  if(!exos.length){toast('Choisis au moins un exercice');return}
  const pid=document.querySelector('[data-act="psaveProg"]')?.dataset.id||'';
  const data={nom,ic:val('#pg-ic').trim()||'',exos};
  if(pid){const p=D.programs.find(x=>x.id===pid);if(p)Object.assign(p,data)}
  else D.programs.push({id:uid(),...data});
  if(EDIT.workout)EDIT.workout=null;
  closeSheet();commit();toast('Programme enregistré');
}
globalThis.openMeasure=function openMeasure(exoid){
  const e=exoById(exoid),sport=SUB.msport==='cardio'?'cardio':'muscu';
  openSheet('Mesurer '+(e?e.nom:'un exercice'),`
    <label class="f">Sport</label><div class="seg">${['muscu','cardio'].map(s=>`<button class="${sport===s?'on':''}" data-act="msport" data-v="${s}">${s==='muscu'?' Muscu':' Cardio'}</button>`).join('')}</div>
    ${e?`<input type="hidden" id="ms-exo" value="${esc(e.id)}">`:`<label class="f">Exercice</label><select class="f" id="ms-exo">${allExos().map(x=>`<option value="${x.id}">${esc(x.nom)}</option>`).join('')}</select>`}
    <div class="grid2">
      <div><label class="f">Poids (kg)</label><input class="f" id="ms-kg" type="text" inputmode="decimal" placeholder="—"></div>
      <div><label class="f">Répétitions</label><input class="f" id="ms-reps" type="text" inputmode="numeric" placeholder="—"></div>
      <div><label class="f">Séries</label><input class="f" id="ms-series" type="text" inputmode="numeric" placeholder="—"></div>
      <div><label class="f">Temps (mm:ss)</label><input class="f" id="ms-temps" placeholder="2:30"></div>
      <div><label class="f">Distance (km)</label><input class="f" id="ms-dist" type="text" inputmode="decimal" placeholder="—"></div>
      <div><label class="f">Vitesse (km/h)</label><input class="f" id="ms-vit" type="text" inputmode="decimal" placeholder="auto"></div>
    </div>
    <label class="f">Note</label><input class="f" id="ms-note" placeholder="Optionnel">
    <button class="btn pri block" style="margin-top:14px" data-act="saveMeasure">Enregistrer la mesure</button>
    <div class="tiny muted" style="margin-top:8px">Chaque mesure compte comme une séance pour ta streak.</div>`);
}
globalThis.parseTemps=function parseTemps(s){if(!s)return 0;const p=s.split(':').map(Number);return p.length===2?(p[0]*60+p[1]):(p[0]||0)}
globalThis.saveMeasure=function saveMeasure(){
  const id=$('#ms-exo').value,e=exoById(id),nom=e?.nom||'Exercice';
  const vals={kg:numv('#ms-kg'),reps:numv('#ms-reps'),series:numv('#ms-series'),temps:parseTemps(val('#ms-temps')),distance:numv('#ms-dist'),vitesse:numv('#ms-vit')};
  const LABEL={kg:'kg',reps:'répétitions',series:'séries',temps:'temps',distance:'distance',vitesse:'vitesse'};
  const items=[];
  for(const k in vals)if(vals[k]>0)items.push({exo:nom,mesure:LABEL[k],valeur:vals[k]});
  if(!items.length){toast('Renseigne au moins une mesure',$('#ms-kg'));return}
  const sport=SUB.msport==='cardio'?'cardio':'muscu';
  const mids=[],rids=[];
  items.forEach(i=>{const meas=recordMeasure(sport,i.exo,i.mesure,i.valeur);if(meas){mids.push(meas.id);i.id=meas.id}});
  const recs=detectRecords(items,sport);
  recs.forEach(r=>{const rec={id:uid(),date:ymd(),...r};D.records.push(rec);rids.push(rec.id)});
  D.activities.push({id:uid(),date:ymd(),type:sport,program:'Mesure',exos:[{id,nom,note:val('#ms-note')}],note:val('#ms-note'),avis:0,duree:clamp(vals.temps?Math.round(vals.temps/60):0,0,1440),mids,rids});
  D.streak.best=Math.max(D.streak.best,currentStreak());
  burst(recs.length?'laurel':'spark');
  closeSheet();commit();toast(recs.length?'Mesure enregistrée · record':'Mesure enregistrée');
}
globalThis.openExoEditor=function openExoEditor(e){
  openSheet(e?'Modifier l’exercice':'Nouvel exercice',`
    <label class="f">Nom</label><input class="f" id="xe-nom" value="${esc(e?.nom||'')}" placeholder="Ex : Rowing cable">
    <label class="f">Groupe musculaire</label><input class="f" id="xe-grp" list="xe-grps" value="${esc(e?.grp||'')}" placeholder="Ex : Dos">
    <datalist id="xe-grps">${EX_GROUPS.map(g=>`<option value="${esc(g)}"></option>`).join('')}</datalist>
    <label class="f">Catégorie</label><select class="f" id="xe-cat">
      ${[['exos','Exercices'],['cardio','Cardio'],['warm','Échauffement'],['stretch','Étirements']].map(([k,l])=>`<option value="${k}" ${e?.cat===k?'selected':''}>${l}</option>`).join('')}
    </select>
    <button class="btn pri block" style="margin-top:12px" data-act="saveExo" data-id="${e?.id||''}">Enregistrer</button>`);
}
globalThis.saveExo=function saveExo(){
  const nom=val('#xe-nom').trim();if(!nom){toast('Donne un nom',$('#xe-nom'));return}
  const id=document.querySelector('[data-act="saveExo"]')?.dataset.id||'';
  const key=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
  if(allExos().some(e=>e.id!==id&&key(e.nom)===key(nom))){toast('Cet exercice existe déjà dans la bibliothèque');return}
  const data={nom,grp:val('#xe-grp').trim()||'Général',cat:val('#xe-cat')};
  if(id){const e=D.customExos.find(x=>x.id===id);if(e)Object.assign(e,data)}
  else D.customExos.push({id:uid(),...data,custom:true});
  closeSheet();commit();toast('Exercice enregistré');
}
globalThis.saveCycle=function saveCycle(){
  const debut=val('#cy-debut'),longueur=clamp(Math.round(numv('#cy-long')||28),20,45);
  if(!debut){toast('Choisis une date');return}
  D.cycle={debut,longueur,regles:clamp(Math.round(numv('#cy-reg')||D.cycle.regles||5),1,15)};
  commit();toast('Cycle mis à jour');
}
globalThis.doExport=function doExport(){
  const blob=new Blob([JSON.stringify(D)],{type:'application/json'});
  const u=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=u;a.download='elan-'+ymd()+'.json';document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(u),10000);
  toast('Export téléchargé');
}


/* ============ PHASE 1 — import Hevy ============ */
globalThis.normKey=function normKey(k){return String(k||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'')}
globalThis.dateValid=function dateValid(v){
  if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v))return ymd();
  const d=new Date(v+'T12:00:00');
  return Number.isFinite(+d)&&ymd(d)===v?v:ymd();
}
globalThis.parseCSV=function parseCSV(text){
  const first=text.split('\n')[0]||'';
  let delim=',',best=0;
  for(const d of [',',';','\t']){const n=first.split(d).length-1;if(n>best){best=n;delim=d}}
  const rows=[],row=[];let cell='',q=false;
  for(let i=0;i<text.length;i++){
    const c=text[i];
    if(c==='"'){if(q&&text[i+1]==='"'){cell+='"';i++}else q=!q;continue}
    if(!q&&c===delim){row.push(cell);cell='';continue}
    if(!q&&(c==='\n'||c==='\r')){row.push(cell);if(row.some(x=>x!==''))rows.push(row.slice());row.length=0;cell='';if(c==='\r'&&text[i+1]==='\n')i++;continue}
    cell+=c;
  }
  row.push(cell);if(row.some(x=>x!==''))rows.push(row.slice());
  if(!rows.length)return [];
  const head=rows[0].map(normKey);
  return rows.slice(1).map(r=>{const o={};head.forEach((h,i)=>o[h]=r[i]??'');return o});
}
globalThis.HEVY_FIELDS={
  date:['starttime','date','workoutdate','start','day','time'],
  exo:['exercisetitle','exercise','exercisename','name'],
  reps:['reps','repetitions'],
  kg:['weightkg','weight','charge','kg','load'],
  duree:['durationseconds','duration','time','temps'],
  distance:['distancekm','distance'],
  titre:['title','workouttitle','name'],
  note:['notes','note','comments']
};
globalThis.hfield=function hfield(row,list){for(const k of list){const nk=normKey(k);if(row[nk]!==undefined&&String(row[nk]).trim()!=='')return row[nk]}return ''}
globalThis.matchHevyExo=function matchHevyExo(name){
  const n=normKey(name),all=allExos();
  let e=all.find(x=>normKey(x.nom)===n)||all.find(x=>normKey(x.nom).includes(n)||n.includes(normKey(x.nom)));
  if(!e){
    const id='hv-'+uid();
    D.customExos.push({id,nom:String(name).slice(0,80),grp:'Général',cat:'exos',custom:true});
    return id;
  }
  return e.id;
}
globalThis.hevyImport=function hevyImport(text){
  const rows=text.trim().startsWith('[')||text.trim().startsWith('{')
    ? (Array.isArray(safeParse(text,null))?safeParse(text,null):(safeParse(text,null)?.workouts||[]))
    : parseCSV(text);
  if(!Array.isArray(rows)||!rows.length){toast('Aucune séance trouvée dans ce fichier');return}
  const groups=new Map();
  rows.forEach(r=>{
    const date=dateValid(String(hfield(r,HEVY_FIELDS.date)||'').slice(0,10));
    const titre=String(hfield(r,HEVY_FIELDS.titre)||'Hevy').slice(0,40);
    const key=date+'|'+titre;
    if(!groups.has(key))groups.set(key,{date,program:titre,note:String(hfield(r,HEVY_FIELDS.note)||'').slice(0,300),exos:new Map(),sec:0});
    const g=groups.get(key),nom=String(hfield(r,HEVY_FIELDS.exo)||'Exercice').slice(0,80);
    const kg=setVal(String(hfield(r,HEVY_FIELDS.kg)||'').replace(/\s/g,''));
    const reps=setVal(String(hfield(r,HEVY_FIELDS.reps)||'').replace(/\s/g,''));
    const id=matchHevyExo(nom);
    if(!g.exos.has(id))g.exos.set(id,{id,nom,sets:[],note:''});
    if(kg||reps)g.exos.get(id).sets.push({kg,reps});
    const sec=num(hfield(r,HEVY_FIELDS.duree));if(Number.isFinite(sec)&&sec<86400)g.sec+=sec;
  });
  const existing=new Set(D.activities.filter(a=>a.src==='hevy').map(a=>a.date+'|'+a.program));
  const plan=[];
  groups.forEach(g=>{
    const key=g.date+'|'+g.program;
    if(existing.has(key))return;
    const exos=[...g.exos.values()].filter(e=>e.sets.length);
    if(!exos.length)return;
    plan.push({date:g.date,program:g.program,exos,note:g.note,duree:Math.round(g.sec/60)});
  });
  if(!plan.length){toast('Aucune nouvelle séance à importer');return}
  (async()=>{
    if(await confirmDialog(`Importer ${plan.length} séance${plan.length>1?'s':''} Hevy ? Tes données actuelles sont conservées et fusionnées.`,{danger:false})){
      plan.forEach(g=>D.activities.push({id:uid(),date:g.date,type:'muscu',program:g.program,exos:g.exos,note:g.note,avis:0,duree:g.duree,mids:[],rids:[],src:'hevy'}));
      D.activities.sort((a,b)=>String(a.date).localeCompare(String(b.date)));
      adoptData(D);closeSheet();navigate('muscu');
      toast(plan.length+' séances Hevy importées');
    }
  })();
}
globalThis.openHevySheet=function openHevySheet(){
  openSheet('Importer depuis Hevy',`
    <div class="hint">Exporte tes séances depuis Hevy au format CSV ou JSON, puis sélectionne le fichier. Tes données actuelles sont conservées et fusionnées.</div>
    <label class="f">Fichier d'export Hevy</label>
    <input class="f" type="file" accept=".csv,.json,text/csv,application/json" data-act="hevy-file" style="padding:9px">
    <div class="tiny muted" style="margin-top:10px">Les exercices inconnus sont créés dans ta bibliothèque personnelle. Les doublons de séances sont ignorés.</div>`);
}

globalThis.doImport=function doImport(){
  openSheet('Importer des données',`<p class="small muted">Choisis un fichier JSON exporté depuis Élan.</p>
    <input class="f" type="file" accept="application/json,.json" data-act="import-file" style="margin-top:12px;padding:8px">
    <button class="btn gh block" style="margin-top:10px" data-act="close">Annuler</button>`);
}

/* ============ PHASE 3 — export chiffré ============ */
globalThis.deriveKey=async function deriveKey(pass,salt){
  const base=await crypto.subtle.importKey('raw',new TextEncoder().encode(pass),'PBKDF2',false,['deriveKey']);
  return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:120000,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
globalThis.encExport=async function encExport(pass){
  if(!pass){toast('Phrase secrète requise');return}
  try{
    const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
    const key=await deriveKey(pass,salt);
    const buf=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode(JSON.stringify(D)));
    const out={app:'elan',v:1,salt:[...salt],iv:[...iv],data:[...new Uint8Array(buf)]};
    const blob=new Blob([JSON.stringify(out)],{type:'application/json'});
    const u=URL.createObjectURL(blob),a=document.createElement('a');
    a.href=u;a.download='elan-chiffre-'+ymd()+'.json';document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(u),10000);
    D.settings.lastBackup=ymd();save();closeSheet();render();toast('Export chiffré téléchargé');
  }catch(err){toast('Export chiffré impossible : '+err.message)}
}
globalThis.encImport=async function encImport(file,pass){
  let o;
  try{o=safeParse(await file.text(),null)}catch{toast('Fichier chiffré illisible');return}
  if(!o||o.app!=='elan'||o.v!==1){toast('Fichier chiffré invalide');return}
  try{
    const key=await deriveKey(pass,new Uint8Array(o.salt));
    const buf=await crypto.subtle.decrypt({name:'AES-GCM',iv:new Uint8Array(o.iv)},key,new Uint8Array(o.data));
    const clean=sanitizeData(safeParse(new TextDecoder().decode(buf),null));
    if(!clean){toast('Données incompatibles');return}
    if(!(await confirmDialog('Remplacer toutes tes données par ce fichier chiffré ?',{danger:true})))return;
    if(!safeSet('el-import-backup:'+CUR,D)){toast('Sauvegarde impossible');return}
    adoptData(clean);closeSheet();toast('Import chiffré validé');
  }catch{toast('Phrase secrète incorrecte')}
}
globalThis.openPassSheet=function openPassSheet(mode){
  openSheet(mode==='export'?'Export chiffré':'Import chiffré',`
    <div class="hint">Choisis une phrase secrète. Elle ne quitte pas cet appareil : sans elle, le fichier est illisible.</div>
    <label class="f">Phrase secrète</label><input class="f" id="enc-pass" type="password" autocomplete="off">
    ${mode==='import'?'<input class="f" type="file" id="enc-file" accept=".json,application/json" style="margin-top:10px">':''}
    <button class="btn pri block" style="margin-top:12px" data-act="${mode==='export'?'enc-do-export':'enc-do-import'}">${mode==='export'?'Chiffrer et télécharger':'Déchiffrer et importer'}</button>`);
}

/* ============ PHASE 4 — défis partagés ============ */
globalThis.defiCode=function defiCode(){
  const ch=challengeOfDay(),d=ymd();
  return btoa(unescape(encodeURIComponent(ch.id+'|'+d))).replace(/=/g,'');
}
globalThis.shareDefi=function shareDefi(){
  const code=defiCode(),txt=`Défi du jour sur Élan — code ${code}`;
  if(navigator.share)navigator.share({title:'Élan',text:txt}).catch(()=>{});
  else if(navigator.clipboard)navigator.clipboard.writeText(code).then(()=>toast('Code copié : '+code));
  else openSheet('Code du défi',`<div class="hint">${esc(code)}</div>`);
}
globalThis.joinDefi=function joinDefi(){
  openSheet('Rejoindre un défi',`
    <label class="f">Code reçu</label><input class="f" id="defi-code" placeholder="Code du défi">
    <button class="btn pri block" style="margin-top:12px" data-act="defi-join">Rejoindre</button>`);
}
globalThis.joinDefiApply=function joinDefiApply(){
  const raw=val('#defi-code').trim();if(!raw){toast('Entre un code');return}
  try{
    const s=decodeURIComponent(escape(atob(raw.replace(/-/g,'+').replace(/_/g,'/'))));
    const [id,date]=s.split('|'),ch=DEFIS.find(x=>x.id===id);
    if(!ch||!/^\d{4}-\d{2}-\d{2}$/.test(date))throw new Error('bad');
    D.settings.friendDefi={id,t:ch.t,date};save();closeSheet();render();toast('Défi d’ami ajouté');
  }catch{toast('Code invalide')}
}
