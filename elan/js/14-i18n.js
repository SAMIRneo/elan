'use strict';
/* i18n légère : traduit les libellés d'interface exacts, jamais les données utilisateur.
   Le français reste la langue par défaut. */
globalThis.I18N={
  lang:'fr',
  dict:{
    /* navigation */
    'Jour':'Today','Muscu':'Workout','Ajouter':'Add','Cardio':'Cardio','Progrès':'Progress',
    'Nouvelle activité':'New activity','Nouvelle séance':'New workout',
    /* en-têtes */
    'Musculation':'Strength','Exercices':'Exercises','Nutrition':'Nutrition','Défis':'Challenges',
    'Badges':'Badges','Boutique':'Shop','Profil':'Profile','Cycle':'Cycle','Réglages':'Settings',
    'Académie':'Academy','Cours':'Courses','Leçon':'Lesson','Terminer la leçon':'Finish lesson',
    'Continuer le cours':'Continue course','Prochain cours':'Next course','Verrouillée':'Locked',
    'Importer un pack':'Import pack','Pack inclus':'Included pack','Pack importé':'Imported pack',
    'Leçon terminée':'Lesson completed','Toutes les leçons accessibles sont terminées.':'All available lessons are done.',
    'Bibliothèque et exercices personnalisés.':'Library and custom exercises.',
    'Repères simples.':'Simple reference values.','Un objectif par jour, sans équipement.':'One goal a day, no equipment.',
    'Musculation et cardio.':'Strength and cardio.','Régularité et records.':'Consistency and records.',
    'Séries, charges et programmes.':'Sets, loads and routines.',
    'Course, vélo, corde, rameur, HIIT.':'Running, cycling, rope, rowing, HIIT.',
    /* onglets / actions */
    'Séance':'Session','Programmes':'Routines','Historique':'History','Records':'Records',
    'Enregistrer':'Save','Enregistré':'Saved','Annuler':'Cancel','Fermer':'Close','Valider':'Validate',
    'Modifier':'Edit','Supprimer':'Delete','Ajouter un exercice':'Add an exercise',
    'Ajouter une série':'Add a set','Nouveau programme':'New routine','Terminer la séance':'Finish workout',
    'Vider':'Clear','Mettre à jour':'Update','Créer':'Create','Ouvrir':'Open','Actif':'Active',
    'Nouveau compte':'New account','Changer de compte':'Switch account',
    'Exporter':'Export','Importer':'Import','Effacer mes données':'Erase my data',
    'Importer depuis Hevy':'Import from Hevy','Voir le comparatif':'See comparison',
    /* étiquettes */
    'Nom':'Name','Poids (kg)':'Weight (kg)','Répétitions':'Reps','Séries':'Sets','Durée (min)':'Duration (min)',
    'Distance (km)':'Distance (km)','Note':'Note','Avis':'Rating','Objectif':'Goal','Humeur':'Mood',
    'Longueur':'Length','Règles':'Period','Début':'Start','Âge':'Age','Taille (cm)':'Height (cm)',
    'Prénom':'First name','Sexe':'Sex','Homme':'Male','Femme':'Female','Progression':'Progression',
    'Programme':'Routine','Exercices de la séance':'Workout exercises','Durée':'Duration',
    /* bento / stats */
    'Série en cours':'Current streak','Record':'Record','Objectif hebdo':'Weekly goal','Objectif du jour':'Daily goal',
    'cette semaine':'this week','séances':'sessions','kg soulevés':'kg lifted','Minutes par jour':'Minutes per day',
    'Défi du jour':'Daily challenge','Jour de repos':'Rest day','Retirer le repos':'Remove rest day',
    'Activités récentes':'Recent activities','Prochain pas':'Next step','Volume 7 jours':'7-day volume',
    'Séries':'Sets','streak':'streak','7 jours':'7 days','meilleure série':'best set','records':'records',
    'Régularité — 16 semaines':'Consistency — 16 weeks','Répartition':'Split','Poids':'Weight',
    'Historique par exercice':'History by exercise','1RM estimé (kg)':'Estimated 1RM (kg)',
    'Meilleures séries':'Best sets','Points clés':'Key points','Fiche':'Guide','Mesurer':'Measure',
    'Repos':'Rest','Arrêter le repos':'Stop rest','Suivi GPS':'GPS tracking','Démarrer':'Start',
    'Défi partagé':'Shared challenge','Partager le défi du jour':'Share daily challenge',
    'Rejoindre un défi':'Join a challenge','Rejoindre':'Join','Code reçu':'Code received',
    'Rapport de la semaine':'Weekly report',"Cycle d'entraînement":'Training cycle',
    'Force':'Strength','Volume':'Volume','Endurance':'Endurance','Équilibre':'Balanced',
    'Rappels activés':'Reminders on','Sauvegarde & portabilité':'Backup & portability',
    'Export chiffré':'Encrypted export','Importer chiffré':'Import encrypted',
    'Dernière sauvegarde':'Last backup',
    'Sync P2P (gratuite)':'P2P sync (free)','Créer une session':'Create a session',
    'Envoyer mes données':'Send my data','Envoyer':'Send',
    'Aucune séance pour le moment.':'No workout yet.','Aucun exercice.':'No exercise.',
    'Aucune répétition.':'','Aucun résultat pour cette recherche / ce groupe.':'No results for this search.',
    'Enregistre des mesures depuis une séance muscu ou cardio pour voir ta progression ici.':
      'Log measurements from a workout to see your progress here.',
    'Ajoute au moins 2 pesées pour voir la courbe.':'Add at least 2 weigh-ins to see the chart.',
    'Pas assez de mesures pour tracer une courbe.':'Not enough measurements to draw a chart.',
    'Dernières mesures':'Latest measurements','moins':'less','plus':'more',
    'Photos de profil':'Profile photos','Identité':'Identity','Objectif hebdomadaire':'Weekly goal',
    'Muscu / sem.':'Strength / week','Cardio / sem.':'Cardio / week',
    'Comment t’appelles-tu ?':'What is your name?','Continuer':'Continue','Commencer':'Start',
    'Terminé':'Done','Bienvenue':'Welcome'
  }
};
globalThis.t=function t(s){return I18N.lang==='en'?(I18N.dict[s]||s):s}
globalThis.applyI18n=function applyI18n(root=document){
  if(I18N.lang==='fr')return;
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
  const nodes=[];let n;
  while((n=w.nextNode())){
    /* Les données saisies (prénom, exercices personnalisés, notes) ne sont pas à traduire. */
    if(n.parentElement?.closest('h1.page,.nm,.grow,.note,[data-user-content]'))continue;
    nodes.push(n);
  }
  nodes.forEach(node=>{
    const raw=node.nodeValue,key=raw.trim();
    if(!key||!I18N.dict[key])return;
    node.nodeValue=raw.replace(key,I18N.dict[key]);
  });
}
globalThis.toggleLang=function toggleLang(){
  I18N.lang=I18N.lang==='fr'?'en':'fr';
  D.settings.lang=I18N.lang;save();render();
  toast(I18N.lang==='en'?'Language: English':'Langue : français');
}
