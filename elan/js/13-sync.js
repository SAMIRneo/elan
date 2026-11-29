'use strict';
/* ============================================================
   ÉLAN — sync pair-à-pair gratuite (WebRTC, aucun serveur).
   Échange manuel des codes SDP : l'hôte crée une offre, l'invité
   renvoie une réponse. Les données passent en DTLS de pair à pair.
   ============================================================ */
globalThis.SYNC_PC=null;globalThis.SYNC_DC=null;globalThis.SYNC_BUF='';
globalThis.b64u=s=>btoa(unescape(encodeURIComponent(s))).replace(/=/g,'').replace(/\+/g,'-').replace(/\//g,'_');
globalThis.unb64u=s=>decodeURIComponent(escape(atob(String(s).trim().replace(/-/g,'+').replace(/_/g,'/'))));
globalThis.syncWaitIce=function syncWaitIce(pc){
  return new Promise(res=>{
    if(pc.iceGatheringState==='complete')return res();
    const t=setTimeout(res,8000);
    pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState==='complete'){clearTimeout(t);res()}};
  });
}
globalThis.syncPC=function syncPC(){
  const pc=new RTCPeerConnection({iceServers:[]});
  pc.onicecandidate=()=>{};
  return pc;
}
globalThis.syncWire=function syncWire(dc){
  dc.onmessage=e=>syncReceive(e.data);
  dc.onopen=()=>toast('Pair connecté — tu peux envoyer tes données');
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
    <div class="hint">Échange ce code avec l'autre appareil. Les données ne passent que par WebRTC.</div>
    <label class="f">Code à envoyer</label>
    <textarea class="f" id="sync-code" style="min-height:80px;font-size:10px">${esc(code)}</textarea>
    <button class="btn sm block" style="margin-top:6px" data-act="sync-copy">Copier le code</button>
    ${isHost?`
      <label class="f">Code de réponse reçu</label>
      <textarea class="f" id="sync-answer" style="min-height:80px;font-size:10px"></textarea>
      <button class="btn pri block" style="margin-top:8px" data-act="sync-finish">Établir la connexion</button>`
    :`<button class="btn pri block" style="margin-top:8px" data-act="sync-ready">Connexion établie</button>`}
    <button class="btn block" style="margin-top:8px" data-act="sync-send">Envoyer mes données</button>`);
}
globalThis.syncFinish=async function syncFinish(){
  const code=val('#sync-answer').trim();if(!code){toast('Colle la réponse');return}
  try{await SYNC_PC.setRemoteDescription(JSON.parse(unb64u(code)));closeSheet();toast('Connexion P2P établie')}
  catch(e){toast('Réponse invalide : '+e.message)}
}
globalThis.syncSend=function syncSend(){
  if(!SYNC_DC||SYNC_DC.readyState!=='open'){toast('Pas de connexion P2P active');return}
  const payload=JSON.stringify({v:1,data:D,from:ymd()}),size=8000;
  for(let i=0;i<payload.length;i+=size)SYNC_DC.send(JSON.stringify({b:payload.slice(i,i+size)}));
  SYNC_DC.send(JSON.stringify({end:true,len:payload.length}));
  toast('Données envoyées ('+Math.ceil(payload.length/1024)+' Ko)');
}
globalThis.syncReceive=function syncReceive(raw){
  const m=safeParse(raw,null);if(!m)return;
  if(m.end){
    const obj=safeParse(SYNC_BUF,null);
    const clean=sanitizeData(obj&&obj.data?obj.data:obj);SYNC_BUF='';
    if(!clean){toast('Données reçues incompatibles');return}
    if(!confirm2('Remplacer tes données par celles de l’autre appareil ? Une sauvegarde locale est conservée.'))return;
    if(!safeSet('el-p2p-backup:'+CUR,D)){toast('Sauvegarde impossible');return}
    _countSeen={};_badgeKey='';D=clean;save();closeSheet();navigate(VIEW);toast('Synchronisation terminée');
  }else SYNC_BUF+=m.b||'';
}
globalThis.syncSheetButton=function syncSheetButton(){
  return `<div class="card"><b class="small">Sync P2P (gratuite)</b>
    <div class="tiny muted" style="margin:8px 0">Aucun serveur : deux appareils, un code échangé, données chiffrées de pair à pair.</div>
    <div class="row" style="gap:6px">
      <button class="btn sm grow" data-act="sync-host">Créer une session</button>
      <button class="btn sm grow" data-act="sync-join-open">Rejoindre</button>
    </div>
    <button class="btn sm block" style="margin-top:6px" data-act="sync-send">Envoyer mes données</button>
  </div>`;
}
