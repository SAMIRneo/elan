'use strict';
/* Clé publique Élan — intégrée dans l'app, la clé privée reste hors du dépôt. */
globalThis.LICENSE_PUB="MCowBQYDK2VwAyEAYX9BWYbIiWauJa3JqzxTlfH3zk9gOg3t35ijsxc0vYc=";
globalThis.LICENSE_PLANS=['depart','pro','elite'];
/* Capacités par plan : 'free' = sans licence, 'depart' = socle payant, etc. */
globalThis.CAPS={
  free:  {routines:3,analytics:'base',coach:false,exportEnc:false,themes:false,courses:'none',period:false,support:false},
  depart:{routines:-1,analytics:'base',coach:false,exportEnc:false,themes:false,courses:'core',period:false,support:false},
  pro:   {routines:-1,analytics:'full',coach:true,exportEnc:true,themes:true,courses:'core',period:true,support:false},
  elite: {routines:-1,analytics:'full',coach:true,exportEnc:true,themes:true,courses:'all',period:true,support:true}
};

globalThis.b64ToBuf=str=>Uint8Array.from(atob(str),c=>c.charCodeAt(0));
const isoDate=v=>{
  if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}T/.test(v))return '';
  const t=Date.parse(v);return Number.isFinite(t)?new Date(t).toISOString():'';
};
const normPlan=p=>p==='lifetime'?'elite':(LICENSE_PLANS.includes(p)?p:null);
globalThis.capOf=function capOf(plan,src){
  const def=CAPS[plan]||CAPS.depart,out={};
  for(const k of Object.keys(def)){
    const v=src==null?undefined:src[k],d=def[k];
    if(typeof d==='boolean')out[k]=v===true;
    else if(typeof d==='number')out[k]=Number.isFinite(+v)?+v:d;
    else out[k]=typeof v==='string'&&v.length<=24?v:d;
  }
  return out;
};

/* v1 = licence locale historique (pro / lifetime). v2 = abonnement Shopify.
   La vérification Ed25519 reste identique : signature sur JSON.stringify(payload). */
globalThis.verifyLicenseFile=async function verifyLicenseFile(obj){
  if(!obj||obj.app!=='elan'||!obj.payload||!obj.sig)return null;
  try{
    const key=await crypto.subtle.importKey('spki',b64ToBuf(LICENSE_PUB),{name:'Ed25519'},false,['verify']);
    const ok=await crypto.subtle.verify('Ed25519',key,b64ToBuf(obj.sig),new TextEncoder().encode(JSON.stringify(obj.payload)));
    if(!ok)return null;
    const p=obj.payload;
    if(p.v!==1&&p.v!==2)return null;
    const plan=normPlan(p.plan);
    if(!plan)return null;
    const iat=isoDate(p.iat),exp=isoDate(p.exp),grace=isoDate(p.graceUntil);
    const status=(p.v===2&&p.status==='canceled')?'canceled':'active';
    const term=p.v===2&&['monthly','annual','lifetime'].includes(p.term)?p.term:(p.exp?'monthly':'lifetime');
    if(p.v===2){
      if(!iat)return null;
      /* anti-horloge : un abonnement ne peut pas couvrir plus d'un an */
      if(exp&&Date.parse(exp)-Date.parse(iat)>370*86400000)return null;
      if(status==='canceled'&&(!grace||Date.parse(grace)<Date.now()))return null;
      if(exp&&Date.parse(exp)<Date.now()&&(!grace||Date.parse(grace)<Date.now()))return null;
    }
    return {plan,email:String(p.email||'').slice(0,120),exp,caps:capOf(plan,p.v===2?p.caps:null),sub:p.v===2?String(p.sub||'').slice(0,120):'',status,term,graceUntil:grace,kid:p.v===2?String(p.kid||'').slice(0,40):''};
  }catch{return null}
};

/* Plan réellement actif, ou null en gratuit. Une annulation garde 5 j de grâce en 'depart'. */
globalThis.effectivePlan=function effectivePlan(){
  const l=D&&D.settings&&D.settings.license;
  if(!l)return null;
  const exp=l.exp?Date.parse(l.exp):NaN,grace=l.graceUntil?Date.parse(l.graceUntil):NaN;
  if(l.status==='canceled')return(Number.isFinite(grace)&&grace>=Date.now())?'depart':null;
  if(Number.isFinite(exp)&&exp<Date.now()&&!(Number.isFinite(grace)&&grace>=Date.now()))return null;
  return LICENSE_PLANS.includes(l.plan)?l.plan:null;
};
/* L'Académie a besoin d'un plan même en gratuit : on lui présente 'depart'. */
globalThis.academyPlan=function academyPlan(){
  const p=effectivePlan();return p==='elite'?'elite':p==='pro'?'pro':'depart';
};
globalThis.effectiveCaps=function effectiveCaps(){
  const p=effectivePlan()||'free';
  return {...CAPS[p],...(p!=='free'&&D?.settings?.license?.caps?D.settings.license.caps:{})};
};
globalThis.hasCap=function hasCap(k){
  const v=effectiveCaps()[k];
  return v===true||(typeof v==='number'&&v!==0)||(typeof v==='string'&&!['','none'].includes(v));
};

globalThis.licenseSheet=function licenseSheet(){
  const l=D.settings.license,p=effectivePlan();
  const label=l?`Licence <b class="ac">${esc(l.plan)}</b>${l.status==='canceled'?' · annulée':''}${l.exp?' · renouvellement '+esc(fmtDate(l.exp.slice(0,10))):' · à vie'}`:null;
  openSheet('Licence Élan Pro',`
    <div class="hint">${label?`${label}${p&&p!==l.plan?` — plan effectif : <b>${esc(p)}</b>`:''}.`:'Importe le fichier de licence reçu après ton achat pour activer les fonctions de ton formule.'}</div>
    <label class="f">Fichier de licence (.json)</label>
    <input class="f" type="file" accept=".json,application/json" data-act="license-file" style="padding:9px">
    <div class="tiny muted" style="margin-top:10px">Vérification cryptographique hors-ligne. Aucune connexion, aucun serveur.</div>`);
};
globalThis.applyLicenseFile=async function applyLicenseFile(file){
  const obj=safeParse(await file.text(),null),lic=await verifyLicenseFile(obj);
  if(!lic){toast('Licence invalide ou expirée');return}
  const prev=effectivePlan();
  D.settings.license=lic;save();closeSheet();render();
  toast(prev&&prev!==lic.plan?`Licence ${lic.plan} activée (remplace ${prev})`:`Licence activée : ${lic.plan}`);
};
