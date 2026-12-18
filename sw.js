const PREFIX='gestao-plus:'+self.registration.scope+':';
const CACHE=PREFIX+'v5.0.1-base-compartilhada';
const APP=new URL('./gestao_vendas.html',self.registration.scope).href;
const ASSETS=['./gestao_vendas.html','./config.js','./manifest.webmanifest','./icone-192.png','./icone-512.png','./icone-180.png'].map(p=>new URL(p,self.registration.scope).href);
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const r=event.request;if(r.method!=='GET')return;
 const u=new URL(r.url);if(u.origin!==self.location.origin)return;
 if(r.mode==='navigate'&&u.pathname===new URL(APP).pathname){event.respondWith(fetch(r).then(res=>{if(res.ok){const copy=res.clone();event.waitUntil(caches.open(CACHE).then(c=>c.put(APP,copy)).catch(()=>{}));}return res}).catch(()=>caches.match(APP)));return;}
 if(u.href===new URL('./config.js',self.registration.scope).href){event.respondWith(fetch(r,{cache:'no-store'}).then(res=>{if(res.ok){const copy=res.clone();event.waitUntil(caches.open(CACHE).then(c=>c.put(r,copy)).catch(()=>{}));}return res;}).catch(()=>caches.match(r)));return;}
 if(ASSETS.includes(u.href))event.respondWith(caches.match(r).then(hit=>hit||fetch(r)));
});
