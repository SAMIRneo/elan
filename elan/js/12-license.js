'use strict';
/* Clé publique Élan — intégrée dans l'app, la clé privée reste hors du dépôt. */
globalThis.LICENSE_PUB="MCowBQYDK2VwAyEAYX9BWYbIiWauJa3JqzxTlfH3zk9gOg3t35ijsxc0vYc=";

globalThis.b64ToBuf=str=>Uint8Array.from(atob(str),c=>c.charCodeAt(0));
globalThis.verifyLicenseFile=async function verifyLicenseFile(obj){
  if(!obj||obj.app!=='elan'||!obj.payload||!obj.sig)return null;
  try{
    const key=await crypto.subtle.importKey('spki',b64ToBuf(LICENSE_PUB),{name:'Ed25519'},false,['verify']);
    const ok=await crypto.subtle.verify('Ed25519',key,b64ToBuf(obj.sig),new TextEncoder().encode(JSON.stringify(obj.payload)));
    if(!ok)return null;
    const p=obj.payload;
    if(p.v!==1||!['pro','lifetime'].includes(p.plan))return null;
    if(p.exp&&new Date(p.exp).getTime()<Date.now())return null;
    return {plan:p.plan,email:String(p.email||'').slice(0,120),exp:p.exp||''};
  }catch{return null}
}
globalThis.licenseSheet=function licenseSheet(){
  const l=D.settings.license;
  openSheet('Licence Élan Pro',`
    <div class="hint">${l?`Licence <b>${esc(l.plan)}</b> active${l.exp?' jusqu’au '+esc(fmtDate(l.exp.slice(0,10))):' à vie'}.`:'Importe le fichier de licence reçu pour activer les fonctions Pro.'}</div>
    <label class="f">Fichier de licence (.json)</label>
    <input class="f" type="file" accept=".json,application/json" data-act="license-file" style="padding:9px">
    <div class="tiny muted" style="margin-top:10px">Vérification cryptographique hors-ligne. Aucune connexion, aucun serveur.</div>`);
}
globalThis.applyLicenseFile=async function applyLicenseFile(file){
  const obj=safeParse(await file.text(),null),lic=await verifyLicenseFile(obj);
  if(!lic){toast('Licence invalide ou expirée');return}
  D.settings.license=lic;save();closeSheet();render();toast('Licence activée : '+lic.plan);
}
