/* DEEP SPACE 404: offline shell scoped to the GitHub Pages repository path. */
const ROOT=new URL(self.registration.scope);
const CACHE_PREFIX='deep-space-404-'+encodeURIComponent(ROOT.pathname)+'-';
const CACHE=CACHE_PREFIX+'v2.4.1';
const ASSETS=['./','./index.html','./style.css','./game.js','./manifest.webmanifest','./icon.svg','./assets/backgrounds/frontier.svg','./assets/backgrounds/ash.svg','./assets/backgrounds/graveyard.svg','./assets/backgrounds/crystal.svg','./assets/backgrounds/echoes.svg','./assets/backgrounds/erebus.svg','./assets/backgrounds/threshold.svg','./assets/ships/aurora-cutaway.svg','./assets/ships/aurora-hull.svg','./assets/ships/icaro.svg','./assets/ships/erebus.svg','./assets/ships/custodio.svg','./assets/sprites/eva-atlas.svg','./assets/sprites/black-horizon-atlas.png','./assets/cinematics/chapter-1.svg','./assets/cinematics/chapter-2.svg','./assets/cinematics/chapter-3.svg','./assets/cinematics/chapter-4.svg','./assets/cinematics/chapter-5.svg','./assets/cinematics/chapter-6.svg','./assets/cinematics/chapter-7.svg','./assets/cinematics/prologue-archive.svg','./assets/cinematics/prologue-ship.svg','./assets/cinematics/prologue-signal.svg','./assets/cinematics/ending-seal.svg','./assets/cinematics/ending-become.svg','./assets/cinematics/ending-cross.svg','./assets/cinematics/ending-truth.svg','./assets/cinematics/ending-archive.svg'];
const ALLOWED=new Set(ASSETS.map(asset=>new URL(asset,ROOT).pathname));
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
 event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith(CACHE_PREFIX)&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET')return;
 const url=new URL(request.url);
 if(url.origin!==ROOT.origin||!ALLOWED.has(url.pathname))return;
 event.respondWith((async()=>{
  try{
   const response=await fetch(request);
   if(response.ok){const copy=response.clone();event.waitUntil(caches.open(CACHE).then(cache=>cache.put(request,copy)).catch(()=>{}));}
   return response;
  }catch{
   const cache=await caches.open(CACHE);const cached=await cache.match(request);
   if(cached)return cached;
   if(request.mode==='navigate')return (await cache.match(new URL('./index.html',ROOT)))||Response.error();
   return Response.error();
  }
 })());
});
