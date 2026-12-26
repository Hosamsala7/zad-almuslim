const C='zad-v2',F=['./','index.html','css/style.css','js/app.js','data/content.js','manifest.json'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F))));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||r.destination==='audio')return;
e.respondWith(caches.match(r).then(h=>h||fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(C).then(x=>x.put(r,c))}return res})))});
