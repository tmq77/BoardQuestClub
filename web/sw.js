const prefix='board-quest-club:';
const version=prefix+'0.1.0';
const files=["./","./index.html","./manifest.webmanifest","./icons/club-192.png","./icons/club-512.png","./src/style.css","./src/rules.js","./src/session.js","./src/artwork.js","./src/app.js","./src/pwa.js"];
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(version).then(cache=>cache.addAll(files)));
});
self.addEventListener('activate',event=>{
  event.waitUntil(Promise.all([self.clients.claim(),caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==version).map(k=>caches.delete(k))))]));
});
self.addEventListener('fetch',event=>{
  const {request}=event,url=new URL(request.url),scope=new URL(self.registration.scope);
  if(request.method!=='GET'||url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;
  const relative='./'+url.pathname.slice(scope.pathname.length);
  if(!files.includes(relative)&&request.mode!=='navigate')return;
  event.respondWith((async()=>{
    const cache=await caches.open(version);
    const hit=files.includes(relative)?await cache.match(relative):null;
    if(hit)return hit;
    try{return await fetch(request)}catch(e){
      if((relative==='./'||relative==='./index.html')&&request.mode==='navigate'){
        const home=await cache.match('./index.html');if(home)return home;
      }
      throw e;
    }
  })());
});
