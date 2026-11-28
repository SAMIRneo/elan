'use strict';
/* ============ DÉMARRAGE ============ */
initState();
if(!ACCTS.length||!D){
  applyTheme();
  $('#app').innerHTML=onboarding();
}else{
  render();
}
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
setInterval(checkReminder,60000);checkReminder();
