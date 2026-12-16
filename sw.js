const fonts=['vendor/fonts/KaTeX_AMS-Regular.woff2', 'vendor/fonts/KaTeX_Caligraphic-Bold.woff2', 'vendor/fonts/KaTeX_Caligraphic-Regular.woff2', 'vendor/fonts/KaTeX_Fraktur-Bold.woff2', 'vendor/fonts/KaTeX_Fraktur-Regular.woff2', 'vendor/fonts/KaTeX_Main-Bold.woff2', 'vendor/fonts/KaTeX_Main-BoldItalic.woff2', 'vendor/fonts/KaTeX_Main-Italic.woff2', 'vendor/fonts/KaTeX_Main-Regular.woff2', 'vendor/fonts/KaTeX_Math-BoldItalic.woff2', 'vendor/fonts/KaTeX_Math-Italic.woff2', 'vendor/fonts/KaTeX_SansSerif-Bold.woff2', 'vendor/fonts/KaTeX_SansSerif-Italic.woff2', 'vendor/fonts/KaTeX_SansSerif-Regular.woff2', 'vendor/fonts/KaTeX_Script-Regular.woff2', 'vendor/fonts/KaTeX_Size1-Regular.woff2', 'vendor/fonts/KaTeX_Size2-Regular.woff2', 'vendor/fonts/KaTeX_Size3-Regular.woff2', 'vendor/fonts/KaTeX_Size4-Regular.woff2', 'vendor/fonts/KaTeX_Typewriter-Regular.woff2'];
const cacheName='mdreview-6';
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(['./','index.html','style.css','format.js','review.js','FORMAT.md','template.md','app.js','icon.svg','icon-192.png','icon-512.png','manifest.webmanifest','vendor/marked.js','vendor/purify.js','vendor/katex.min.js','vendor/katex.min.css',...fonts])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('mdreview-')&&k!==cacheName)await caches.delete(k);
 await clients.claim();
})()));
self.addEventListener('fetch',e=>{
 if(e.request.url.startsWith(self.registration.scope)&&e.request.method==='GET')
 e.respondWith(caches.open(cacheName).then(async c=>await c.match(e.request,{ignoreSearch:true})||fetch(e.request)));
});
