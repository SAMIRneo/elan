'use strict';
/* ============================================================
   ÉLAN — sync pair-à-pair gratuite (WebRTC, aucun serveur).
   Échange manuel des codes SDP : l'hôte crée une offre, l'invité
   renvoie une réponse. Les données passent en DTLS de pair à pair.
   ============================================================ */
globalThis.SYNC_PC=null;globalThis.SYNC_DC=null;globalThis.SYNC_BUF='';
globalThis.b64u=s=>{let x='';for(const c of new TextEncoder().encode(s))x+=String.fromCharCode(c);return btoa(x).replace(/=/g,'').replace(/\+/g,'-').replace(/\//g,'_')};
globalThis.unb64u=s=>{const x=atob(String(s).trim().replace(/-/g,'+').replace(/_/g,'/'));const b=new Uint8Array(x.length);for(let i=0;i<x.length;i++)b[i]=x.charCodeAt(i);return new TextDecoder().decode(b)};
globalThis.syncWaitIce=function syncWaitIce(pc){
  return new Promise(res=>{
    if(pc.iceGatheringState==='complete')return res();
    const t=setTimeout(res,8000);
    pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState==='complete'){clearTimeout(t);res()}};
  });
}
globalThis.syncPC=function syncPC(){
  const pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]});
  pc.onicecandidate=()=>{};
  return pc;
}
globalThis.syncWire=function syncWire(dc){
  dc.onmessage=e=>syncReceive(e.data);
  dc.onopen=()=>{
    toast('Pair connecté — tu peux envoyer tes données');
    $$('[data-act="sync-send"]').forEach(b=>{b.disabled=false;b.textContent='Envoyer mes données'});
  };
}
globalThis.syncHost=async function syncHost(){
  if(!('RTCPeerConnection' in window)){toast('WebRTC indisponible');return}
  try{
    SYNC_PC=syncPC();SYNC_DC=SYNC_PC.createDataChannel('elan',{ordered:true});syncWire(SYNC_DC);
    const off=await SYNC_PC.createOffer();await SYNC_PC.setLocalDescription(off);await syncWaitIce(SYNC_PC);
    const code=b64u(JSON.stringify(SYNC_PC.localDescription));
    syncSheet('Hôte',code,true);
  }catch(e){toast('Erreur P2P : '+e.message)}
}
globalThis.syncJoinSheet=function syncJoinSheet(){
  openSheet('Sync P2P — Rejoindre',`
    <div class="hint">Colle le code reçu de l'appareil hôte. Aucun serveur, aucun compte.</div>
    <label class="f">Code de l'hôte</label>
    <textarea class="f" id="sync-offer" style="min-height:90px;font-size:10px"></textarea>
    <button class="btn pri block" style="margin-top:10px" data-act="sync-join">Générer ma réponse</button>`);
}
globalThis.syncJoin=async function syncJoin(){
  const code=val('#sync-offer').trim();if(!code){toast('Colle un code');return}
  try{
    SYNC_PC=syncPC();
    SYNC_PC.ondatachannel=e=>{SYNC_DC=e.channel;syncWire(SYNC_DC)};
    await SYNC_PC.setRemoteDescription(JSON.parse(unb64u(code)));
    const ans=await SYNC_PC.createAnswer();await SYNC_PC.setLocalDescription(ans);await syncWaitIce(SYNC_PC);
    const acode=b64u(JSON.stringify(SYNC_PC.localDescription));
    syncSheet('Invité',acode,false);
  }catch(e){toast('Code invalide : '+e.message)}
}
globalThis.syncSheet=function syncSheet(role,code,isHost){
  openSheet('Sync P2P — '+role,`
    <div class="hint">Deux appareils sur le même réseau. Échange ce code à usage unique. Seules tes séances, mesures, poids, humeurs et ta progression d'Académie sont transférées — pas tes photos.</div>
    <label class="f">Code à envoyer</label>
    <textarea class="f" id="sync-code" style="min-height:80px;font-size:10px">${esc(code)}</textarea>
    <button class="btn sm block" style="margin-top:6px" data-act="sync-copy">Copier le code</button>
    ${isHost?`
      <label class="f">Code de réponse reçu</label>
      <textarea class="f" id="sync-answer" style="min-height:80px;font-size:10px"></textarea>
      <button class="btn pri block" style="margin-top:8px" data-act="sync-finish">Établir la connexion</button>`
    :`<button class="btn pri block" style="margin-top:8px" data-act="sync-ready">Connexion établie</button>`}
    <button class="btn block" style="margin-top:8px" data-act="sync-send" ${SYNC_DC?.readyState==='open'?'':'disabled'}>${SYNC_DC?.readyState==='open'?'Envoyer mes données':'En attente de connexion'}</button>`);
}
globalThis.syncFinish=async function syncFinish(){
  const code=val('#sync-answer').trim();if(!code){toast('Colle la réponse');return}
  try{await SYNC_PC.setRemoteDescription(JSON.parse(unb64u(code)));closeSheet();toast('Connexion P2P établie')}
  catch(e){toast('Réponse invalide : '+e.message)}
}
globalThis.syncSend=function syncSend(){
  if(!SYNC_DC||SYNC_DC.readyState!=='open'){toast('Pas de connexion P2P active');return}
  /* Whitelist : jamais de photos ni de paramètres d'identification dans un échange entre pairs. */
  const d=D,shared={v:d.v,created:d.created,profile:{prenom:d.profile.prenom,sexe:d.profile.sexe,age:d.profile.age,taille:d.profile.taille,poids:d.profile.poids,objectif:d.profile.objectif,rythme:d.profile.rythme},
    activities:d.activities,weights:d.weights,customExos:d.customExos,programs:d.programs,measurements:d.measurements,records:d.records,moods:d.moods,challenges:d.challenges,
    nutrition:d.nutrition,badges:d.badges,settings:{theme:d.settings.theme,lang:d.settings.lang,coachHidden:d.settings.coachHidden,period:d.settings.period,notify:d.settings.notify,notifyHour:d.settings.notifyHour,syncConsent:d.settings.syncConsent},
    streak:d.streak,gems:d.gems,gemLog:d.gemLog,cosmetics:d.cosmetics,academy:d.academy};
  const payload=JSON.stringify({v:1,data:shared,from:ymd()}),size=8000;
  for(let i=0;i<payload.length;i+=size)SYNC_DC.send(JSON.stringify({b:payload.slice(i,i+size)}));
  SYNC_DC.send(JSON.stringify({end:true,len:payload.length}));
  toast('Données envoyées ('+Math.ceil(payload.length/1024)+' Ko)');
}
globalThis.syncReceive=async function syncReceive(raw){
  const m=safeParse(raw,null);if(!m)return;
  if(m.end){
    if(Number(m.len)!==SYNC_BUF.length){SYNC_BUF='';toast('Transfert incomplet — rien n’a été appliqué');return}
    const obj=safeParse(SYNC_BUF,null);
    const clean=sanitizeData(obj&&obj.data?obj.data:obj);SYNC_BUF='';
    if(!clean){toast('Données reçues incompatibles');return}
    if(!(await confirmDialog('Remplacer tes données par celles de l’autre appareil ? Une sauvegarde locale est conservée.',{danger:true})))return;
    if(!safeSet('el-p2p-backup:'+CUR,D)){toast('Sauvegarde impossible');return}
    adoptData(clean);closeSheet();navigate(VIEW);toast('Synchronisation terminée');
  }else{
    const part=String(m.b||'');
    if(SYNC_BUF.length+part.length>25*1024*1024){SYNC_BUF='';toast('Données reçues trop volumineuses — transfert annulé');return}
    SYNC_BUF+=part;
  }
}
globalThis.syncSheetButton=function syncSheetButton(){
  return `<div class="card"><b class="small">Sync P2P (gratuite)</b>
    <div class="tiny muted" style="margin:8px 0">Deux appareils sur le même réseau, sans compte ni serveur. Séances et progression uniquement — pas tes photos.</div>
    <div class="row" style="gap:6px">
      <button class="btn sm grow" data-act="sync-host">Créer une session</button>
      <button class="btn sm grow" data-act="sync-join-open">Rejoindre</button>
    </div>
    <button class="btn sm block" style="margin-top:6px" data-act="sync-send" ${SYNC_DC?.readyState==='open'?'':'disabled'}>${SYNC_DC?.readyState==='open'?'Envoyer mes données':'En attente de connexion'}</button>
  </div>`;
}
