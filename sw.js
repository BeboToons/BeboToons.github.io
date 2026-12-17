const CACHE='tumanina-v3';
const ASSETS=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png','./quran-text.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()).catch(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
const isRootShell=req=>{
  if(req.mode!=='navigate') return false;
  const path=new URL(req.url).pathname;
  return path==='/' || path==='/index.html';
};
const isNonRootAppPath=path=>path==='/agents'||path.startsWith('/agents/')||path==='/lessons'||path.startsWith('/lessons/')||path==='/tamaneena.apk'||path.startsWith('/.well-known/');
self.addEventListener('fetch',e=>{
  const req=e.request; if(req.method!=='GET') return;
  const url=new URL(req.url);
  if(url.hostname==='cdn.jsdelivr.net'&&url.pathname.indexOf('/tafsir/')>=0){
    e.respondWith(caches.match(req).then(hit=>hit||fetch(req).then(res=>{const copy=res.clone();caches.open(CACHE).then(c=>c.put(req,copy)).catch(()=>{});return res;})));
    return;
  }
  if(url.origin!==location.origin) return;
  if(isNonRootAppPath(url.pathname)) return;
  if(req.mode==='navigate'&&!isRootShell(req)) return;
  if(isRootShell(req)){
    e.respondWith(fetch(req).then(res=>{const copy=res.clone();caches.open(CACHE).then(c=>c.put('./index.html',copy)).catch(()=>{});return res;})
      .catch(()=>caches.match('./index.html').then(h=>h||caches.match('./'))));
    return;
  }
  e.respondWith(caches.match(req).then(hit=>hit||fetch(req).then(res=>{
    const copy=res.clone(); caches.open(CACHE).then(c=>c.put(req,copy)).catch(()=>{}); return res;
  })));
});
