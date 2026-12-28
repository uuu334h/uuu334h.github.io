/* keeps the whole book on the phone, so it opens without a connection */
const V='bukvar-00ecb3079d',AUD='bukvar-audio-1',CORE=["./", "app.css", "app.js", "manifest.webmanifest", "icon-180.png", "icon-192.png", "data/units.json", "data/words.json", "data/listen.json", "data/texts.json", "data/gym.json", "data/guide.json", "data/speak.json", "data/voice.json", "f/bs.woff2", "f/c4.woff2", "f/c4i.woff2", "f/c7.woff2", "f/l4.woff2", "f/l4i.woff2", "f/l7.woff2"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.indexOf('bukvar-')===0&&x!==V&&x!==AUD).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==self.location.origin)return;
  if(/\/[aws]\d+\/\d+\.mp3$/.test(u.pathname)){e.respondWith(caches.open(AUD).then(c=>c.match(u.pathname).then(m=>m||fetch(u.pathname).then(n=>{if(n.ok)c.put(u.pathname,n.clone());return n}))));return}
  if(r.mode==='navigate'){e.respondWith(caches.match(new URL('./',self.registration.scope).href).then(m=>m||fetch(r)));return}
  e.respondWith(caches.match(r,{ignoreSearch:true}).then(m=>m||fetch(r)))});
