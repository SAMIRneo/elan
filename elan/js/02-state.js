'use strict';
/* ============ ÉTAT ============ */
globalThis.ACCTS=[];globalThis.CUR=null;globalThis.D=null;globalThis.VIEW='today';globalThis.SUB={};globalThis.EDIT={};
globalThis.blank=function blank(){
  return {
    v:5,created:ymd(),mig:null,
    profile:{prenom:'',sexe:'homme',age:28,taille:175,poids:75,objectif:'Progresser',rythme:{muscu:3,cardio:2},photo:'',photos:[]},
    activities:[],weights:[],customExos:[],programs:JSON.parse(JSON.stringify(DEF_PROGRAMS)),
    measurements:[],records:[],moods:{},challenges:{},nutrition:{eau:0,eauDate:ymd(),repas:[],mode:'assiettes'},
    cycle:{debut:'',longueur:28,regles:5},
    badges:[],settings:{theme:'dark',lang:'fr',coachHidden:false,license:null,period:'equilibre',notify:false,notifyHour:19,lastNotify:'',noticeLog:{},lastBackup:'',pal:{dark:{bg:'#0b0d10',ac:'#c8ff3d'},light:{bg:'#f7f8f4',ac:'#4f6b00'}}},
    streak:{best:0,rest:[]},
    gems:0,gemLog:[],cosmetics:{owned:[],equipped:{flame:'classic',title:'',frame:'',banner:''}},
    academy:{v:1,pack:{version:'',source:'bundled'},done:{},active:{course:'',lesson:''},seen:{}}
  };
}
globalThis.safeParse=function safeParse(s,f){try{return s?JSON.parse(s):f}catch{return f}}
globalThis.safeRaw=function safeRaw(k){try{return localStorage.getItem(k)}catch{return null}}
globalThis.safeRemove=k=>{try{localStorage.removeItem(k);return true}catch{return false}};
globalThis.safeSetRaw=(k,v)=>{try{localStorage.setItem(k,v);return true}catch{return false}};
globalThis.safeGet=function safeGet(k,f){return safeParse(safeRaw(k),f)}
/* Licence : v1 historique (pro/lifetime) et v2 (abonnement Shopify avec capacités). */
globalThis.sanLicense=function sanLicense(l){
  if(!l||typeof l!=='object')return null;
  const plan=l.plan==='lifetime'?'elite':l.plan;
  if(!['depart','pro','elite'].includes(plan))return null;
  const date=v=>{
    if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}T/.test(v))return '';
    const t=Date.parse(v);return Number.isFinite(t)?new Date(t).toISOString():'';
  };
  const S=v=>typeof v==='string'?v.slice(0,120).replace(/[<>"`]/g,''):'';
  const caps={};
  for(const k of ['routines','analytics','coach','exportEnc','themes','courses','period','support']){
    const v=l.caps&&l.caps[k];
    if(typeof v==='boolean')caps[k]=v;
    else if(typeof v==='number'&&Number.isFinite(v))caps[k]=v;
    else if(typeof v==='string'&&v.length<=24&&['none','base','full','core','all'].includes(v))caps[k]=v;
  }
  return {plan,email:S(l.email),exp:date(l.exp),caps,
    sub:S(l.sub),status:['active','canceled'].includes(l.status)?l.status:'active',
    term:['monthly','annual','lifetime'].includes(l.term)?l.term:'monthly',graceUntil:date(l.graceUntil),kid:S(l.kid)};
};
globalThis.safeSet=function safeSet(k,v){
  try{localStorage.setItem(k,JSON.stringify(v));return true}
  catch{toast('Stockage plein — données non sauvegardées');return false}
}
/* Validation stricte : reconstruit un objet propre, jamais d'assignation directe */
globalThis.sanitizeData=function sanitizeData(o){
  if(!o||typeof o!=='object'||Array.isArray(o)||(o.v!==4&&o.v!==5)||!o.profile||typeof o.profile!=='object')return null;
  const d=blank();
  if(/^\d{4}-\d{2}-\d{2}$/.test(o.created)){
    const dt=new Date(o.created+'T12:00:00');
    if(Number.isFinite(+dt)&&ymd(dt)===o.created)d.created=o.created;
  }
  const S=(v,n=120)=>typeof v==='string'?v.slice(0,n).replace(/[<>"`]/g,''):'';
  const NS=v=>setVal(v); /* poids/répétitions : « 22,5 » accepté, valeurs invalides écartées */
  const N=(v,def,min,max)=>{
    const ok=typeof v==='number'||(typeof v==='string'&&v.trim()!==''&&/^-?[\d.,]+$/.test(v));
    const x=ok?num(v):NaN;return Number.isFinite(x)?clamp(x,min,max):def
  };
  const A=v=>Array.isArray(v)?v.slice(0,4000):[];
  const Dt=v=>{
    if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v))return ymd();
    const d=new Date(v+'T12:00:00');
    return Number.isFinite(+d)&&ymd(d)===v?v:ymd();
  };
  const p=o.profile;
  d.profile={
    prenom:S(p.prenom,40),sexe:p.sexe==='femme'?'femme':'homme',
    age:N(p.age,28,10,120),taille:N(p.taille,175,100,230),poids:N(p.poids,75,20,400),
    objectif:S(p.objectif,80)||'Progresser',
    rythme:{muscu:N(p.rythme?.muscu,3,0,14),cardio:N(p.rythme?.cardio,2,0,14)},
    photo:typeof p.photo==='string'&&p.photo.length<400000&&/^(data:image\/(jpeg|png|webp);base64,|assets\/)/.test(p.photo)?p.photo:'',
    photos:Array.isArray(p.photos)?p.photos.filter(x=>typeof x==='string'&&x.length<400000&&/^data:image\/(jpeg|png|webp);base64,/.test(x)).slice(0,8):[]
  };
  d.activities=A(o.activities).filter(x=>x&&typeof x==='object').map(x=>({
    id:S(x.id,40)||uid(),date:Dt(x.date),type:x.type==='cardio'?'cardio':'muscu',
    mode:S(x.mode,30)||'course',program:S(x.program,40),duree:N(x.duree,0,0,1440),
    distance:N(x.distance,0,0,2000),tours:N(x.tours,0,0,10000),note:S(x.note,300),avis:N(x.avis,0,0,5),
    exos:A(x.exos).filter(e=>e&&typeof e==='object').map(e=>{
      let sets=A(e.sets).filter(s=>s&&typeof s==='object').map(s=>({kg:NS(s.kg),reps:NS(s.reps)})).filter(s=>s.kg||s.reps).slice(0,50);
      /* v4 → v5 : un ancien exo (1 poids, 1 reps) devient exactement 1 série */
      if(!sets.length&&(NS(e.kg)||NS(e.reps)))sets=[{kg:NS(e.kg),reps:NS(e.reps)}];
      const out={id:S(e.id,40),nom:S(e.nom,80),sets,note:S(e.note,200)};
      if(e.series)out.series=S(e.series,20); /* donnée historique conservée, jamais dupliquée */
      return out;
    }),
    mids:A(x.mids).map(String),rids:A(x.rids).map(String)
  }));
  d.weights=A(o.weights).filter(x=>x&&typeof x==='object').map(x=>({date:Dt(x.date),kg:N(x.kg,75,20,400)}));
  d.measurements=A(o.measurements).filter(x=>x&&typeof x==='object').map(x=>({
    id:S(x.id,40)||uid(),date:Dt(x.date),sport:x.sport==='cardio'?'cardio':'muscu',
    exo:S(x.exo,80),mesure:S(x.mesure,20),valeur:N(x.valeur,0,-10000,100000)
  }));
  d.records=A(o.records).filter(x=>x&&typeof x==='object').map(x=>({id:S(x.id,40)||uid(),date:Dt(x.date),exo:S(x.exo,80),mesure:S(x.mesure,20),valeur:N(x.valeur,0,-10000,100000),sport:x.sport==='cardio'?'cardio':'muscu'}));
  d.customExos=A(o.customExos).filter(x=>x&&typeof x==='object'&&x.nom).map(x=>({id:S(x.id,40)||uid(),nom:S(x.nom,80),grp:S(x.grp,40),cat:['warm','exos','stretch','cardio'].includes(x.cat)?x.cat:'exos',custom:true}));
  d.programs=A(o.programs).filter(x=>x&&x.nom&&Array.isArray(x.exos)).map(x=>({id:S(x.id,40)||uid(),nom:S(x.nom,40),ic:S(x.ic,4)||'',exos:A(x.exos).map(String).slice(0,40)}));
  if(!d.programs.length)d.programs=JSON.parse(JSON.stringify(DEF_PROGRAMS));
  d.moods={};for(const k of Object.keys(o.moods||{}))if(/^\d{4}-\d{2}-\d{2}$/.test(k))d.moods[k]=N(o.moods[k],0,1,5);
  d.challenges={};for(const k of Object.keys(o.challenges||{}))if(/^\d{4}-\d{2}-\d{2}$/.test(k))d.challenges[k]=A(o.challenges[k]).map(String).slice(0,20);
  const n=o.nutrition||{};
  d.nutrition={eau:N(n.eau,0,0,30),eauDate:Dt(n.eauDate||ymd()),mode:['assiettes','plats','direct'].includes(n.mode)?n.mode:'assiettes',repas:A(n.repas).map(r=>({id:S(r.id,40)||uid(),date:Dt(r.date),label:S(r.label,80),cal:N(r.cal,0,0,10000)}))};
  const c=o.cycle||{};
  d.cycle={debut:(typeof c.debut==='string'&&Dt(c.debut)===c.debut)?c.debut:'',longueur:N(c.longueur,28,20,45),regles:N(c.regles,5,1,15)};
  const validBadges=new Set(badgeDefs().map(b=>b.id));
  d.badges=A(o.badges).map(String).filter(x=>validBadges.has(x));
  const s=o.settings||{};
  const hex=v=>/^#[0-9a-f]{6}$/i.test(v)?v:'';
  const inPal=s.pal||{},legacyBg=hex(s.bg)||'#0e1013',legacyAc=hex(s.accent)||'#ff7a52';
  const mkPal=(p,fb)=>({bg:hex(p?.bg)||fb.bg,ac:hex(p?.ac)||fb.ac});
  d.settings={theme:s.theme==='light'?'light':'dark',lang:s.lang==='en'?'en':'fr',coachHidden:s.coachHidden===true,
    license:sanLicense(s.license),
    period:['force','volume','endurance','equilibre'].includes(s.period)?s.period:'equilibre',notify:s.notify===true,notifyHour:clamp(N(s.notifyHour,19,0,23),0,23),lastNotify:typeof s.lastNotify==='string'?s.lastNotify:'',noticeLog:(()=>{const o={};for(const k of Object.keys(s.noticeLog||{}))if(/^[a-z0-9-]+$/.test(k)&&/^\d{4}-\d{2}-\d{2}$/.test(s.noticeLog[k]))o[k]=s.noticeLog[k];return o})(),lastBackup:typeof s.lastBackup==='string'?s.lastBackup:'',pal:{dark:mkPal(inPal.dark,{bg:legacyBg,ac:legacyAc}),light:mkPal(inPal.light,THEMES[0].l)}};
  const st=o.streak||{};
  d.streak={best:N(st.best,0,0,10000),rest:A(st.rest).map(Dt).slice(0,1000)};
  d.gems=N(o.gems,0,0,1000000);
  d.gemLog=A(o.gemLog).filter(x=>x&&typeof x==='object').map(x=>({date:Dt(x.date),id:S(x.id,20)})).slice(0,5000);
  const cos=o.cosmetics||{};
  d.cosmetics.owned=A(cos.owned).map(String).filter(x=>SHOP_IDS.has(x));
  const eq=cos.equipped||{};
  for(const cat of ['flame','title','frame','banner']){
    const v=S(eq[cat],40);
    const ok=d.cosmetics.owned.includes(v)&&shopItem(v)?.cat===cat;
    d.cosmetics.equipped[cat]=cat==='flame'?(v==='classic'||ok?v:'classic'):(ok?v:'');
  }
  const ac=o.academy||{};
  d.academy={v:1,pack:{version:typeof ac.pack?.version==='string'?ac.pack.version.slice(0,40):'',source:ac.pack?.source==='import'?'import':'bundled'},done:{},active:{course:'',lesson:''},seen:{}};
  if(ac.done&&typeof ac.done==='object')for(const k of Object.keys(ac.done)){
    if(/^[a-z0-9-]+$/.test(k)&&ac.done[k]&&typeof ac.done[k]==='object')
      d.academy.done[k]={date:Dt(ac.done[k].date),score:N(ac.done[k].score,0,0,3)};
  }
  if(ac.active&&typeof ac.active==='object'){
    d.academy.active={course:S(ac.active.course,40),lesson:S(ac.active.lesson,40)};
  }
  if(ac.seen&&typeof ac.seen==='object')for(const k of Object.keys(ac.seen))if(/^[a-z0-9-]+$/.test(k)&&ac.seen[k]===true)d.academy.seen[k]=true;
  d.checked={};for(const k of Object.keys(o.checked||{}))if(typeof o.checked[k]==='boolean')d.checked[k]=o.checked[k];
  d.mig=o.mig&&typeof o.mig==='object'&&Number.isInteger(o.mig.from)&&o.mig.from>=4&&o.mig.from<=5?{from:o.mig.from,date:Dt(o.mig.date)}:(o.v===4?{from:4,date:ymd()}:null);
  return d;
}
/* chargement unique : migration v4 → v5 sauvegardée UNE fois, quel que soit le chemin d'accès */
globalThis.loadAccount=function loadAccount(id){
  const raw=safeGet('el-v1:'+id,null);
  if(raw&&raw.v===4&&!safeRaw('el-v4-backup:'+id)&&!safeSet('el-v4-backup:'+id,raw)){
    /* copie impossible : on n'écrase PAS le v4 présent dans le stockage */
    D=sanitizeData(raw)||blank();
    toast('Sauvegarde v4 impossible — conversion reportée');
    return D;
  }
  _countSeen={};_badgeKey='';
  D=sanitizeData(raw)||blank();
  COACH_HIDDEN=!!D.settings.coachHidden;
  I18N.lang=D.settings.lang==='en'?'en':'fr';
  migrate();syncBadges();safeSet('el-v1:'+id,D);
  return D;
}
globalThis.initState=function initState(){
  ACCTS=safeGet('sg-accounts',[]);
  if(!Array.isArray(ACCTS))ACCTS=[];
  ACCTS=ACCTS.filter(a=>a&&typeof a==='object'&&a.id).map(a=>({id:String(a.id).slice(0,40).replace(/[<>"`]/g,''),nom:typeof a.nom==='string'?a.nom.slice(0,40).replace(/[<>"`]/g,''):'Compte'}));
  // suppression définitive de l'ancien compte démo
  if(ACCTS.some(a=>a.id==='demo')){
    ACCTS=ACCTS.filter(a=>a.id!=='demo');
    try{localStorage.removeItem('el-v1:demo')}catch{}
    safeSet('sg-accounts',ACCTS);
  }
  // on ne supprime QUE les comptes d'une app plus ancienne, pas les v4/v5
  const oldIds=ACCTS.filter(a=>{const o=safeGet('el-v1:'+a.id,null);return o&&o.v!==4&&o.v!==5}).map(a=>a.id);
  oldIds.forEach(id=>localStorage.removeItem('el-v1:'+id));
  if(oldIds.length){ACCTS=ACCTS.filter(a=>!oldIds.includes(a.id));safeSet('sg-accounts',ACCTS)}
  CUR=safeRaw('sg-current');
  if(CUR&&!ACCTS.find(a=>a.id===CUR))CUR=null;
  if(!CUR&&ACCTS.length)CUR=ACCTS[0].id;
  if(CUR)try{localStorage.setItem('sg-current',CUR)}catch{}
  if(CUR)loadAccount(CUR);
}
globalThis.migrate=function migrate(){
  const b=blank();
  for(const k in b)if(D[k]===undefined)D[k]=b[k];
  for(const k of ['activities','weights','measurements','records','customExos','programs','badges','gemLog'])if(!Array.isArray(D[k]))D[k]=b[k];
  if(!D.profile||typeof D.profile!=='object')D.profile=b.profile;
  for(const k in b.profile)if(D.profile[k]===undefined)D.profile[k]=b.profile[k];
  if(!Array.isArray(D.profile.photos))D.profile.photos=[];
  if(typeof D.profile.photo!=='string')D.profile.photo='';
  if(!D.profile.rythme||typeof D.profile.rythme!=='object')D.profile.rythme=b.profile.rythme;
  for(const k in b.profile.rythme)if(D.profile.rythme[k]===undefined)D.profile.rythme[k]=b.profile.rythme[k];
  if(!D.settings||typeof D.settings!=='object')D.settings=b.settings;
  for(const k in b.settings)if(D.settings[k]===undefined)D.settings[k]=b.settings[k];
  if(!D.settings.pal||typeof D.settings.pal!=='object')D.settings.pal=b.settings.pal;
  for(const m of ['dark','light'])if(!D.settings.pal[m])D.settings.pal[m]=b.settings.pal[m];
  /* migration v7 : les anciens thèmes par défaut (non personnalisés) adoptent Athlete OS */
  const OLD={dark:{bg:'#0e1013',ac:'#ff7a52'},light:{bg:'#f6f7f5',ac:'#c9542f'}};
  for(const m of ['dark','light'])if(JSON.stringify(D.settings.pal[m])===JSON.stringify(OLD[m]))D.settings.pal[m]={...b.settings.pal[m]};
  if(!D.cosmetics||typeof D.cosmetics!=='object')D.cosmetics=b.cosmetics;
  if(!Array.isArray(D.cosmetics.owned))D.cosmetics.owned=[];
  D.cosmetics.equipped={...b.cosmetics.equipped,...(D.cosmetics.equipped||{})};
  if(!D.programs.length)D.programs=JSON.parse(JSON.stringify(DEF_PROGRAMS));
  if(!D.academy||typeof D.academy!=='object')D.academy=b.academy;
  for(const k of ['done','active','seen'])if(!D.academy[k]||typeof D.academy[k]!=='object')D.academy[k]=b.academy[k];
  if(!D.academy.pack||typeof D.academy.pack!=='object')D.academy.pack=b.academy.pack;
  if(!D.checked||typeof D.checked!=='object')D.checked={};
}
globalThis._saveT=null;
globalThis.save=function save(){
  if(!CUR||!D)return false;
  if((D.activities?.length||0)<300)return safeSet('el-v1:'+CUR,D);
  clearTimeout(_saveT);_saveT=setTimeout(()=>{_saveT=null;safeSet('el-v1:'+CUR,D)},250);
  return true;
}
globalThis.flushSave=function flushSave(){if(_saveT){clearTimeout(_saveT);_saveT=null;safeSet('el-v1:'+CUR,D)}}
addEventListener('pagehide',flushSave);addEventListener('visibilitychange',()=>{if(document.hidden)flushSave()});
globalThis.shade=function shade(hex,n){
  const v=parseInt(hex.slice(1),16);
  return '#'+[16,8,0].map(s=>clamp(((v>>s)&255)+n,0,255).toString(16).padStart(2,'0')).join('');
}
globalThis.luminance=function luminance(hex){
  const ch=[16,8,0].map(s=>{const v=((parseInt(hex.slice(1),16)>>s)&255)/255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});
  return ch[0]*.2126+ch[1]*.7152+ch[2]*.0722;
}
globalThis.colorMix=function colorMix(a,b,pct){
  const av=parseInt(a.slice(1),16),bv=parseInt(b.slice(1),16);
  return '#'+[16,8,0].map(s=>Math.round(((av>>s)&255)*pct/100+((bv>>s)&255)*(100-pct)/100).toString(16).padStart(2,'0')).join('');
}
globalThis.luminanceRatio=function luminanceRatio(a,b){const x=lum(a),y=lum(b),hi=Math.max(x,y),lo=Math.min(x,y);return (hi+.05)/(lo+.05)}
globalThis.lum=hex=>{const h=hex.replace('#','');const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};const [r,g,b]=[0,2,4].map(i=>f(parseInt(h.slice(i,i+2),16)));return .2126*r+.7152*g+.0722*b};
globalThis.themeColor=function themeColor(raw,dark){
  const lum=luminance(raw);
  const c=!dark&&lum>.38?shade(raw,-72):dark&&lum<.07?shade(raw,64):raw;
  let t=c;
  if(!dark){let guard=0;while(luminance(t)>.18&&guard++<20)t=shade(t,-12)}
  return {c,text:dark?c:t};
}
globalThis._themeKey='';
globalThis.applyTheme=function applyTheme(){
  const dark=(D?.settings.theme||'dark')==='dark';
  const r=document.documentElement;
  const modePal=D?.settings?.pal?.[dark?'dark':'light']||{};
  const tk=dark+'|'+JSON.stringify(modePal);if(tk===_themeKey)return;_themeKey=tk;
  const a=themeColor(modePal.ac||(dark?'#c8ff3d':'#4f6b00'),dark);
  const bg=modePal.bg||(dark?'#0b0d10':'#f7f8f4');
  const tx=luminance(bg)<.18?'#eef1f4':'#15181b';
  const mix=p=>colorMix(bg,tx,p);
  const P=dark?{bg2:97,card:95,card2:92,card3:89,line:86,line2:80,mut:42,dim:46}
              :{bg2:97,card:96,card2:92,card3:88,line:84,line2:76,mut:26,dim:30};
  r.dataset.theme=D?.settings.theme||'dark';
  r.style.setProperty('--bg',bg);
  r.style.setProperty('--bg2',mix(P.bg2));
  r.style.setProperty('--tx',tx);
  r.style.setProperty('--card',mix(P.card));
  r.style.setProperty('--card2',mix(P.card2));
  r.style.setProperty('--card3',mix(P.card3));
  r.style.setProperty('--line',mix(P.line));
  r.style.setProperty('--line2',mix(P.line2));
  r.style.setProperty('--mut',mix(P.mut));
  r.style.setProperty('--dim',mix(P.dim));
  r.style.setProperty('--ac',a.c);
  r.style.setProperty('--ac-soft',dark?a.c+'1f':a.c+'18');
  r.style.setProperty('--ac-tx',luminance(a.c)<.183?'#fff':'#140b07');
  r.style.setProperty('--ac-text',a.text);
  document.querySelector('meta[name=theme-color]')?.setAttribute('content',bg);
}
