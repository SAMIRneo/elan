const CACHE="elan-v78";
const CRITICAL=["./","./index.html","./styles.css","./js/app.js","./js/14-i18n.js","./js/15-academy.js","./assets/academy/fr.json","./js/01-core.js","./js/02-state.js","./js/03-logic.js","./js/04-coach.js","./js/05-app.js","./js/06-views.js","./js/07-sheets.js","./js/08-handlers.js","./js/09-actions.js","./js/10-boot.js","./js/12-license.js","./js/13-sync.js","./manifest.webmanifest","./icon.svg","./icon-192.png","./icon-512.png",
  "./assets/ex-figures.png","./assets/coach-apollon.png","./assets/coach-athena.png"];
const OPTIONAL=[
  "./landing/index.html",
  "./assets/cos-flame-gold.jpg","./assets/cos-flame-ice.jpg","./assets/cos-flame-rainbow.jpg",
  "./assets/cos-title-pr.jpg","./assets/cos-title-streak.jpg","./assets/cos-title-olympe.jpg",
  "./assets/cos-frame-gold.jpg","./assets/cos-frame-laurel.jpg","./assets/cos-frame-volt.jpg",
  "./assets/cos-banner-stade.jpg","./assets/cos-banner-temple.jpg","./assets/cos-banner-neon.jpg",
  "./assets/laurel-gold.svg",
  "./assets/frame-gold-ring.svg","./assets/frame-volt-ring.svg",
  "./assets/title-plaque-gold.svg","./assets/title-plaque-ice.svg","./assets/title-plaque-olympe.svg"
];
self.addEventListener("install",e=>{
  e.waitUntil((async()=>{
    const c=await caches.open(CACHE);
    await c.addAll(CRITICAL); // une seule passe, échoue si une ressource critique manque
    await Promise.allSettled(OPTIONAL.map(u=>c.add(u))); // images cosmétiques tolérantes
    self.skipWaiting();
  })());
});
self.addEventListener("activate",e=>{
  e.waitUntil((async()=>{
    const keys=await caches.keys();
    await Promise.all(keys.filter(k=>k.startsWith("elan-")&&k!==CACHE).map(k=>caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener("fetch",e=>{
  const req=e.request;
  if(req.method!=="GET")return;
  const url=new URL(req.url);
  if(url.origin!==self.location.origin)return; // jamais de cache cross-origin
  const isNav=req.mode==="navigate"||url.pathname.endsWith(".html");
  if(isNav){
    // network-first avec cache:no-store pour éviter les 304 masquant une nouvelle version
    e.respondWith(fetch(req,{cache:"no-store"}).then(async res=>{
      if(!res.ok)throw new Error("offline");
      const c=await caches.open(CACHE);
      // seules les pages de l'app peuvent devenir l'app-shell
      if(["/", "/index.html", "/elan/index.html", "/elan/elan.html"].includes(url.pathname)&&
         (res.headers.get("content-type")||"").includes("text/html")){
        await c.put("./index.html",res.clone());
      }
      return res;
    }).catch(async()=>{
      const c=await caches.open(CACHE);
      return await c.match("./index.html")||await c.match("./elan.html")||Response.error();
    }));
    return;
  }
  // assets : cache immédiat + revalidation silencieuse en tâche de fond
  e.respondWith((async()=>{
    const c=await caches.open(CACHE);
    const cached=await c.match(req); // uniquement notre cache, jamais un cache tiers
    if(cached){
      fetch(req).then(async res=>{
        if(res.ok)await c.put(req,res.clone());
      }).catch(()=>{});
      return cached;
    }
    try{
      const res=await fetch(req);
      if(res.ok)await c.put(req,res.clone());
      return res;
    }catch{
      // pas de fallback HTML pour un asset : on échoue proprement
      return new Response("",{status:504,statusText:"Asset indisponible hors ligne"});
    }
  })());
});
self.addEventListener("message",e=>{if(e.data==="skipWaiting")self.skipWaiting()});
