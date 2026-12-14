const cacheName='mdreview-1';
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(['./','index.html','style.css','app.js','icon.svg','icon-192.png','icon-512.png','manifest.webmanifest','vendor/marked.js','vendor/purify.js'])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('mdreview-')&&k!==cacheName)await caches.delete(k);
 await clients.claim();
})()));
self.addEventListener('fetch',e=>{
 if(e.request.url.startsWith(self.registration.scope)&&e.request.method==='GET')
 e.respondWith(caches.open(cacheName).then(async c=>await c.match(e.request,{ignoreSearch:true})||fetch(e.request)));
});
