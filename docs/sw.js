/* Mise en cache de l'appli pour un usage hors ligne */
const V='japon-v11';
const F=['./','index.html','app.css','app.js','data.js','imp.js','manifest.webmanifest','icon-192.png','icon-512.png',
'photos/d1.jpg','photos/d2.jpg','photos/d3.jpg','photos/d31.jpg','photos/d4.jpg','photos/d5.jpg','photos/d6.jpg','photos/d8.jpg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(F)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
 e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).then(res=>{if(res.ok&&(new URL(e.request.url).origin===location.origin||/fonts\.(googleapis|gstatic)\.com/.test(e.request.url))){const c=res.clone();caches.open(V).then(x=>x.put(e.request,c))}return res}).catch(()=>caches.match('index.html'))))});
