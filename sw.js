// 手元の写しをすぐ出し、新しい版は裏で取っておいて次に開いた時に使う
const C='eiga-2',F=['./','manifest.webmanifest','icon-180.png?2','icon-192.png?2','icon-512.png?2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('eiga-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const q=e.request,u=new URL(q.url);
  if(q.method!=='GET'||u.origin!==location.origin||u.pathname.endsWith('data.json'))return;
  const k=q.mode==='navigate'?'./':q;
  e.respondWith(caches.open(C).then(async c=>{const hit=await c.match(k),net=fetch(q.mode==='navigate'?new Request('./',{cache:'no-cache'}):q).then(r=>{if(r.ok&&!r.redirected)c.put(k,r.clone());return r});
    if(hit){e.waitUntil(net.catch(()=>{}));return hit}return net}));
});
