'use strict';
/* ============ HANDLERS ============ */
document.addEventListener('click',e=>{
  const go=e.target.closest('[data-go]');
  if(go){
    closeSheet();const v=go.dataset.go;
    if(!VIEWS[v])return;
    if(location.hash==='#'+v)navigate(v);else location.hash=v;
    return;
  }
  const sub=e.target.closest('[data-sub]');
  if(sub){SUB[sub.dataset.sub]=sub.dataset.v;render();return}
  const a=e.target.closest('[data-act]');
  if(!a)return;
  const act=a.dataset.act,id=a.dataset.id,v=a.dataset.v;
  if(['rest','valid-defi','reset-streak'].includes(act)){
    const now=Date.now();
    if(now-(_lastAct[act]||0)<500){e.preventDefault();return}
    _lastAct[act]=now;
  }
  switch(act){
    case 'close':closeSheet();break;
    case 'theme':D.settings.theme=D.settings.theme==='dark'?'light':'dark';commit();if($('#sheet')?.classList.contains('open'))colorsSheet();break;
    case 'more':moreSheet();break;
    case 'compte':accountSheet();break;
    case 'buy':{
      const it=shopItem(id);
      if(!it){break}
      if((D.gems||0)<it.price){toast(`Il te manque ${it.price-(D.gems||0)} gems`);break}
      D.gems-=it.price;
      D.cosmetics.owned=D.cosmetics.owned||[];
      if(!D.cosmetics.owned.includes(id))D.cosmetics.owned.push(id);
      D.cosmetics.equipped[it.cat]=id;
      burst('spark');commit();toast(`${it.nom} équipé`);break;
    }
    case 'equip':{
      const it=shopItem(id);
      if(!it||!(D.cosmetics.owned||[]).includes(id)){toast('Objet non possédé');break}
      D.cosmetics.equipped[it.cat]=id;commit();toast('Équipé');break;
    }
    case 'unequip':{
      D.cosmetics.equipped[a.dataset.cat]='';commit();toast('Cosmétique retiré');break;
    }
    case 'hevy':openHevySheet();break;
    /* --- Académie --- */
    case 'academy':navigate('academy');break;
    case 'aca-back':navigate('academy');break;
    case 'aca-course':openSheet('Académie',academyCourseHTML(id));break;
    case 'aca-open':openAcademyLesson(id);break;
    case 'aca-locked':toast('Leçon réservée à une formule supérieure');break;
    case 'aca-next':academyOpenNext();break;
    case 'aca-complete':{
      const f=academyFind(id),qs=(f&&f.lesson.quiz)||[];
      let score=0,answered=0,firstWrong=null;
      qs.forEach((q,qi)=>{
        const el=document.querySelector(`#sheet input[name="aca-q-${qi}"]:checked`);
        if(el)answered++;
        if(el&&+el.value===q.answer)score++;
        else if(el&&firstWrong===null)firstWrong=q.why;
      });
      if(answered<qs.length){toast('Réponds au quiz avant de terminer la leçon');break}
      if(score<qs.length){toast(firstWrong||'Pas tout à fait — relis la leçon');break}
      completeAcademyLesson(id,qs.length?score:null);break;
    }
    case 'aca-import':$('#aca-file')?.click();break;
    case 'aca-do-import':{const f=$('#aca-file')?.files[0];if(f)importAcademyPack(f);break}
    case 'aca-reset':
      (async()=>{if(await confirmDialog('Effacer ta progression dans les cours ?',{danger:true})){D.academy.done={};D.academy.seen={};commit();toast('Progression Académie effacée')}})();
      break;
    case 'cf-yes':{
      const p=globalThis.confirmState&&globalThis.confirmState.resolve;
      closeSheet();
      if(p)p(true);
      break;
    }
    case 'cf-no':{
      const p=globalThis.confirmState&&globalThis.confirmState.resolve;
      closeSheet();
      if(p)p(false);
      break;
    }
    case 'aca-nps':D.checked=D.checked||{};D.checked['aca-nps']=true;commit();toast('Merci pour ton retour !');break;
    case 'lang':toggleLang();break;
    case 'sync-host':syncHost();break;
    case 'sync-join-open':syncJoinSheet();break;
    case 'sync-join':syncJoin();break;
    case 'sync-finish':syncFinish();break;
    case 'sync-ready':closeSheet();break;
    case 'sync-send':(async()=>{
      if(D.settings&&D.settings.syncConsent){syncSend()}
      else if(await confirmDialog('Envoyer mes séances et ma progression à l’autre appareil ?',{danger:false})){D.settings.syncConsent=true;syncSend()}
    })();break;
    case 'sync-copy':{
      const code=$('#sync-code')?.value;
      if(code&&navigator.clipboard)navigator.clipboard.writeText(code).then(()=>toast('Code copié'));
      else openSheet('Code P2P',`<textarea class="f" style="min-height:120px;font-size:10px">${esc(code||'')}</textarea>`);
      break;
    }
    case 'period':D.settings.period=v;save();render();toast('Cycle : '+PERIODS[v].nom);break;
    case 'notify':askNotify();break;
    case 'enc-export':openPassSheet('export');break;
    case 'enc-import':openPassSheet('import');break;
    case 'enc-do-export':encExport(val('#enc-pass'));break;
    case 'enc-do-import':{const f=$('#enc-file')?.files[0];if(f)encImport(f,val('#enc-pass'));break}
    case 'gps-start':gpsStart();break;
    case 'gps-stop':gpsStop();break;
    case 'share-defi':shareDefi();break;
    case 'join-defi':joinDefi();break;
    case 'defi-join':joinDefiApply();break;
    case 'exinfo':exInfo(exoById(id)||id);break;
    case 'coach':coachSheet();break;
    case 'coach-next':coachAdvance();break;
    case 'coach-next-sheet':coachAdvance();coachSheet();break;
    case 'coach-change-pose':coachChangePose();break;
    case 'coach-show':coachShow();break;
    case 'coach-toggle':{
      const cfg=coachCfg();
      COACH_HIDDEN=!COACH_HIDDEN;D.settings.coachHidden=COACH_HIDDEN;save();closeSheet();updateCoach();
      render();toast(COACH_HIDDEN?`${cfg.nom} masqué — tu peux le réafficher depuis Profil ou l’en-tête.`:`${cfg.nom} est de retour`);break;
    }
    case 'colors':colorsSheet();break;
    case 'theme-preset':{
      const t=THEMES[+a.dataset.i];if(!t)break;
      D.settings.pal={dark:{...t.d},light:{...t.l}};commit();colorsSheet();toast(`Thème ${t.n} appliqué`);break;
    }
    case 'pick-bg':$('#col-bg')?.click();break;
    case 'pick-ac':$('#col-ac')?.click();break;
    case 'rest':{
      const t=ymd(),i=D.streak.rest.indexOf(t);
      if(i>=0)D.streak.rest.splice(i,1);else D.streak.rest.push(t);
      D.streak.best=Math.max(D.streak.best,currentStreak());commit();
      toast(i>=0?'Jour de repos retiré':'Jour de repos noté');break;
    }
    case 'reset-streak':
      (async()=>{if(await confirmDialog('Effacer tous les jours de repos et recalculer le record ?',{danger:true})){D.streak.rest=[];D.streak.best=Math.max(D.streak.best,currentStreak());commit();toast('Streak réinitialisé')}})();
      break;
    case 'valid-defi':{
      const t=ymd(),ch=challengeOfDay();
      D.challenges[t]=D.challenges[t]||[];
      const i=D.challenges[t].indexOf(ch.id);
      if(i>=0){D.challenges[t].splice(i,1);toast('Validation retirée (gem conservée)')}
      else{
        D.challenges[t].push(ch.id);
        if(!D.gemLog.some(g=>g.date===t&&g.id===ch.id)){
          D.gemLog.push({date:t,id:ch.id});D.gems=(D.gems||0)+1;
          burst('gem');toast('Défi validé · +1 💎');
        }
        else{toast('Défi validé');burst('spark')}
      }
      commit();break;
    }
    case 'mood':D.moods[ymd()]=+v;commit();toast('Humeur notée');break;
    case 'wrepeat':{
      const last=[...D.activities].reverse().find(a=>a.type==='muscu'&&(a.exos||[]).length);
      if(!last){toast('Aucune séance à répéter');break}
      EDIT.workout={prog:last.prog||'libre',exos:last.exos.map(e=>({id:e.id,nom:e.nom,sets:(e.sets||[]).map(s=>({kg:s.kg,reps:s.reps})),note:e.note||''}))};
      EDIT.wDuree=String(last.duree||'');navigate('muscu');toast('Dernière séance reprise — modifie les charges');break;
    }
    case 'new':openSheet('Nouvelle activité',`
      <div class="grid2">
        <button class="card" style="margin:0;text-align:left" data-go="muscu"><div style="font-size:32px"></div><b>Musculation</b><div class="tiny muted">Charges · reps · séries</div></button>
        <button class="card" style="margin:0;text-align:left" data-go="cardio"><div style="font-size:32px"></div><b>Cardio</b><div class="tiny muted">Course · vélo · HIIT</div></button>
      </div>
      <button class="btn block" style="margin-top:10px" data-act="measure-open"> Mesurer un exercice</button>`);break;
    case 'del-act':
      (async()=>{if(await confirmDialog('Supprimer cette activité ?',{danger:true})){const target=D.activities.find(x=>x.id===id);if(target?.mids)D.measurements=D.measurements.filter(m=>!target.mids.includes(m.id));if(target?.rids)D.records=D.records.filter(r=>!target.rids.includes(r.id));D.activities=D.activities.filter(x=>x.id!==id);commit();toast('Activité supprimée')}})();
      break;
    /* --- muscu --- */
    case 'wprog':syncWorkout();{
      const p=D.programs.find(x=>x.id===id);
      EDIT.workout={prog:id,exos:p?p.exos.map(newExo):[]};
      render();break;
    }
    case 'wrm':syncWorkout();EDIT.workout.exos.splice(+a.dataset.i,1);render();break;
    case 'wsetadd':{
      syncWorkout();const e=EDIT.workout?.exos[+a.dataset.i];if(!e)break;
      const last=(e.sets||[]).at(-1)||{kg:'',reps:''};
      e.sets=e.sets||[];
      e.sets.push({kg:last.kg||'',reps:last.reps||''});
      render();toast('Série ajoutée — valeurs reprises de la précédente');break;
    }
    case 'wsetdel':{
      syncWorkout();const e=EDIT.workout?.exos[+a.dataset.i];if(!e)break;
      e.sets.splice(+a.dataset.s,1);render();break;
    }
    case 'wadd':openExoPicker();break;
    case 'rest-start':startRest(num(v)||90);break;
    case 'rest-stop':stopRest();$('#rest-countdown').textContent='—';$('#rest-bar').style.width='0%';break;
    case 'surcharge':openOverload(+a.dataset.i);break;
    case 'ovapply':{
      syncWorkout();const e=EDIT.workout?.exos[+a.dataset.i];
      if(e){e.sets=e.sets||[];e.sets.push({kg:setVal(val('#ov-kg')),reps:setVal(val('#ov-reps'))});closeSheet();render();toast('Série ajoutée')}
      break;
    }
    case 'wavis':EDIT.wAvis=+v;render();break;
    case 'wreset':EDIT.workout={prog:'libre',exos:[]};EDIT.wNote='';EDIT.wAvis=0;EDIT.wDuree='';render();break;
    case 'wsave':saveWorkout();break;
    case 'pick-exo':syncWorkout();{
      const e=exoById(id);if(e&&!EDIT.workout.exos.some(x=>x.id===e.id))EDIT.workout.exos.push(newExo(e.id));
      closeSheet();render();toast(`${e?.nom||'Exercice'} ajouté à la séance`);break;
    }
    /* --- programmes --- */
    case 'pnew':openProgramEditor(null);break;
    case 'pedit':openProgramEditor(D.programs.find(p=>p.id===id));break;
    case 'pdel':
      (async()=>{if(await confirmDialog('Supprimer ce programme ?',{danger:true})){D.programs=D.programs.filter(p=>p.id!==id);if(EDIT.workout?.prog===id)EDIT.workout=null;commit()}})();
      break;
    case 'psaveProg':saveProgram();break;
    case 'ptoggle':{
      const on=a.classList.toggle('on');a.setAttribute('aria-pressed',on?'true':'false');
      const c=a.querySelector('.chk');if(c){c.classList.toggle('on',on);c.textContent=on?'✓':''}
      const row=document.querySelector('.pg-target[data-pg="'+a.dataset.id+'"]');if(row)row.style.display=on?'flex':'none';
      break;
    }
    /* --- cardio --- */
    case 'cmode':EDIT.cmode=id;render();break;
    case 'cavis':EDIT.cAvis=+v;render();break;
    case 'csave':saveCardio();break;
    /* --- progrès --- */
    case 'psport':SUB.psport=v;SUB.pexo='';SUB.pmes='';render();break;
    case 'pmes':SUB.pmes=v;render();break;
    case 'add-poids':{
      const n=numv('#poids-input');if(!n||n<20||n>400){toast('Pèse-toi entre 20 et 400 kg',$('#poids-input'));break}
      D.profile.poids=n;D.weights.push({date:ymd(),kg:n});commit();toast('Pesée enregistrée');break;
    }
    /* --- exos --- */
    case 'check-ex':D.checked=D.checked||{};D.checked[id]=!D.checked[id];save();render();break;
    case 'exgrp':SUB.exgrp=v;render();break;
    case 'measure':case 'measure-open':openMeasure(id);break;
    case 'msport':SUB.msport=v;openMeasure($('#ms-exo')?.value);break;
    case 'saveMeasure':saveMeasure();break;
    case 'exnew':openExoEditor(null);break;
    case 'exedit':openExoEditor(D.customExos.find(e=>e.id===id));break;
    case 'exdel':
      (async()=>{if(await confirmDialog('Supprimer cet exercice personnalisé ?',{danger:true})){D.customExos=D.customExos.filter(e=>e.id!==id);commit()}})();
      break;
    case 'saveExo':saveExo();break;
    /* --- nutrition --- */
    case 'water':{
      if(D.nutrition.eauDate!==ymd()){D.nutrition.eau=0;D.nutrition.eauDate=ymd()}
      D.nutrition.eau=clamp((D.nutrition.eau||0)+num(v),0,30);commit();break;
    }
    case 'nutmode':D.nutrition.mode=v;save();render();break;
    case 'nutadd':{
      const l=val('#nut-label').trim(),c=numv('#nut-cal');
      if(!l||!c){toast('Indique un repas et des calories',$('#nut-cal'));break}
      D.nutrition.repas=D.nutrition.repas||[];D.nutrition.repas.push({id:uid(),date:ymd(),label:l,cal:clamp(c,0,10000)});commit();toast('Repas ajouté');break;
    }
    case 'nutdel':D.nutrition.repas=D.nutrition.repas.filter(r=>r.id!==id);commit();break;
    /* --- cycle --- */
    case 'cysave':saveCycle();break;
    case 'cym':{const n=+v,m=(SUB.cyMonth??new Date().getMonth())+n;
      if(m<0){SUB.cyMonth=11;SUB.cyYear=(SUB.cyYear||new Date().getFullYear())-1}
      else if(m>11){SUB.cyMonth=0;SUB.cyYear=(SUB.cyYear||new Date().getFullYear())+1}
      else SUB.cyMonth=m;render();break;
    }
    /* --- profil --- */
    case 'gotoprofil':navigate('profil');break;
    case 'setavatar':{
      const o=avatarOptions()[+a.dataset.i];
      if(o){D.profile.photo=o.src;commit();toast('Photo de profil changée')}
      break;
    }
    case 'photo-del':{
      const i=+a.dataset.i,src=D.profile.photos[i];
      if(!src)break;
      D.profile.photos.splice(i,1);
      if(D.profile.photo===src)D.profile.photo='';
      commit();toast('Photo supprimée de la galerie');break;
    }
    case 'photo-clear':
      (async()=>{if(await confirmDialog('Effacer toutes tes photos enregistrées ?',{danger:true})){const had=D.profile.photos.includes(D.profile.photo);D.profile.photos=[];if(had)D.profile.photo='';commit();toast('Galerie vidée')}})();
      break;
    case 'photo-reset':D.profile.photo='';commit();toast('Silhouette restaurée');break;
    case 'photo-upload':$('#photo-file')?.click();break;
    case 'pfsave':{
      Object.assign(D.profile,{prenom:val('#pf-prenom').trim().slice(0,40),sexe:val('#pf-sexe')==='femme'?'femme':'homme',age:clamp(numv('#pf-age')||28,10,120),taille:clamp(numv('#pf-taille')||175,100,230),poids:clamp(numv('#pf-poids')||75,20,400),objectif:val('#pf-objectif').trim().slice(0,80)||'Progresser'});
      commit();toast('Profil enregistré');break;
    }
    case 'rythmesave':D.profile.rythme={muscu:clamp(numv('#pf-rm')||3,0,14),cardio:clamp(numv('#pf-rc')||2,0,14)};commit();toast('Rythme mis à jour');break;
    case 'export':doExport();break;
    case 'import':doImport();break;
    case 'wipe':
      (async()=>{if(await confirmDialog('EFFACER TOUTES tes données ? Action irréversible.',{danger:true})){for(const k of ['el-v1:'+CUR,'el-v4-backup:'+CUR,'el-import-backup:'+CUR])localStorage.removeItem(k);D=blank();EDIT={};SUB={};commit();toast('Données effacées')}})();
      break;
    /* --- comptes / onboarding --- */
    case 'obgoal':
      SUB.obGoal=id;
      $$('[data-act="obgoal"]').forEach(b=>b.classList.toggle('on',b.dataset.v===id));
      break;
    case 'obdone':{
      if(!ACCTS.length){
        CUR=uid();ACCTS.push({id:CUR,nom:val('#ob-prenom').trim()||'Mon compte'});
        safeSet('sg-accounts',ACCTS);safeSetRaw('sg-current',CUR);
        adoptData(blank());
      }
      D.profile.prenom=val('#ob-prenom').trim().slice(0,40)||'Moi';
      D.profile.objectif=SUB.obGoal||'Progresser';
      SUB.obGoal='';
      D.created=ymd();save();navigate('today');toast('Bienvenue — fais ta première séance');break;
    }
    case 'newacct':openSheet('Nouveau compte',`<label class="f">Nom du compte</label><input class="f" id="na-nom" placeholder="Ex : Moi, Sport…">
      <button class="btn pri block" style="margin-top:12px" data-act="saveAcct">Créer</button>`);break;
    case 'saveAcct':{
      const n=val('#na-nom').trim();if(!n){toast('Donne un nom');break}
      const id=uid();ACCTS.push({id,nom:n});CUR=id;adoptData(blank());
      safeSet('sg-accounts',ACCTS);safeSetRaw('sg-current',id);
      closeSheet();navigate('today');toast('Compte créé');break;
    }
    case 'useacct':
      CUR=id;safeSetRaw('sg-current',id);
      loadAccount(id);
      EDIT={};SUB={};closeSheet();navigate(VIEW);break;
    case 'delacct':
      (async()=>{if(await confirmDialog('Supprimer ce compte et ses données ?',{danger:true})){['el-v1:'+id,'el-v4-backup:'+id,'el-import-backup:'+id].forEach(safeRemove);ACCTS=ACCTS.filter(a=>a.id!==id);safeSet('sg-accounts',ACCTS);if(CUR===id){CUR=ACCTS[0]?.id||null;safeSetRaw('sg-current',CUR||'');if(CUR)loadAccount(CUR);else D=null}closeSheet();if(!CUR){$('#app').innerHTML=onboarding();applyTheme()}else navigate(VIEW)}})();
      break;
  }
});
/* champs muscu synchronisés en direct */
document.addEventListener('input',e=>{
  const x=e.target.closest('[data-wset]');
  if(x&&EDIT.workout){const s=EDIT.workout.exos[+x.dataset.wset]?.sets?.[+x.dataset.s];if(s)s[x.dataset.k]=x.value}
  if(e.target.id==='ex-cat-search'){
    SUB.exq=e.target.value;
    const box=$('#exo-catalog-list');
    if(box)box.innerHTML=exoCatalogHTML(SUB.excat||'exos',e.target.value,SUB.exgrp||'');
  }
  if(e.target.id==='w-duree')EDIT.wDuree=e.target.value;
  if(e.target.id==='w-note')EDIT.wNote=e.target.value;
  if(e.target.id==='c-duree')EDIT.cDuree=e.target.value;
  if(e.target.id==='c-dist')EDIT.cDist=e.target.value;
  if(e.target.id==='c-note')EDIT.cNote=e.target.value;
  if(e.target.dataset?.act==='bg-custom')setPal('bg',e.target.value);
  if(e.target.dataset?.act==='accent-custom')setPal('ac',e.target.value);
});
document.addEventListener('change',e=>{
  if(e.target.id==='photo-file'){
    const files=[...(e.target.files||[])];e.target.value='';
    if(!files.length)return;
    const process=f=>new Promise(res=>{
      if(f.size>8*1024*1024){toast('Image trop volumineuse (8 Mo max)');return res()}
      const img=new Image(),obj=URL.createObjectURL(f);
      img.onload=()=>{
        const s=256,c=document.createElement('canvas');c.width=s;c.height=s;
        const ctx=c.getContext('2d'),side=Math.min(img.width,img.height);
        ctx.drawImage(img,(img.width-side)/2,(img.height-side)/2,side,side,0,0,s,s);
        const data=c.toDataURL('image/jpeg',.82);
        URL.revokeObjectURL(obj);
        D.profile.photos=D.profile.photos||[];
        if(!D.profile.photos.includes(data)&&D.profile.photos.length<8){D.profile.photos.push(data);D.profile.photo=data}
        res();
      };
      img.onerror=()=>{URL.revokeObjectURL(obj);res()};
      img.src=obj;
    });
    (async()=>{
      try{
        for(const f of files)await process(f);
        save();render();toast('Galerie mise à jour');
      }catch(err){toast('Galerie impossible : '+err.message)}
    })();
  }
  if(e.target.matches('[data-act="pexo"]')){SUB.pexo=e.target.value;SUB.pmes='';render()}
  if(e.target.matches('[data-act="hexo"]')){SUB.hexo=e.target.value;render()}
  if(e.target.matches('[data-act="hevy-file"]')){
    const f=e.target.files[0];if(!f)return;
    const r=new FileReader();
    r.onload=()=>{try{hevyImport(String(r.result||''))}catch(err){toast('Fichier Hevy illisible : '+err.message)}};
    r.onerror=()=>toast('Lecture du fichier impossible');
    r.readAsText(f);return;
  }
  if(e.target.matches('[data-act="import-file"]')){
    const f=e.target.files[0];if(!f)return;
    if(f.size>25*1024*1024){toast('Fichier trop volumineux (25 Mo max)');return}
    const r=new FileReader();
    r.onload=async()=>{
      const o=safeParse(r.result,null),clean=sanitizeData(o);
      if(!clean){toast('Fichier invalide ou incompatible');return}
      if(!(await confirmDialog('Remplacer TOUTES tes données actuelles par ce fichier ?',{danger:true})))return;
      if(!safeSet('el-import-backup:'+CUR,D)){toast('Sauvegarde impossible — import annulé');return}
      adoptData(clean);closeSheet();navigate(VIEW);toast('Import validé');
    };
    r.onerror=()=>toast('Lecture du fichier impossible');
    r.readAsText(f);
    e.target.value='';
  }
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeSheet()});
