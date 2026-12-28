/* keeps the whole book on the phone, so it opens without a connection */
const V='bukvar-__VER__',AUD='bukvar-audio-1',CORE=__CORE__;
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.indexOf('bukvar-')===0&&x!==V&&x!==AUD).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==self.location.origin)return;
  if(/\/[aws]\d+\/\d+\.mp3$/.test(u.pathname)){e.respondWith(caches.open(AUD).then(c=>c.match(u.pathname).then(m=>m||fetch(u.pathname).then(n=>{if(n.ok)c.put(u.pathname,n.clone());return n}))));return}
  if(r.mode==='navigate'){e.respondWith(caches.match(new URL('./',self.registration.scope).href).then(m=>m||fetch(r)));return}
  e.respondWith(caches.match(r,{ignoreSearch:true}).then(m=>m||fetch(r)))});
