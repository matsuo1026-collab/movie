// アプリから開いた時(./?a)は手元の写しをすぐ出し、新しい版は裏で取っておく。ブラウザーで開いた時は新しい版を優先する
const C='eiga-8',P='./';
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.add(new Request(P,{cache:'reload'}))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  const old=(await caches.keys()).filter(x=>x.startsWith('eiga-')&&x!==C);
  await Promise.all(old.map(x=>caches.delete(x)));await self.clients.claim();
  // 古い版の画面が開いていたら、一度だけ新しい版に差し替える
  if(old.length)for(const w of await self.clients.matchAll({type:'window'}))w.navigate(w.url).catch(()=>{});
})()));
self.addEventListener('fetch',e=>{
  const q=e.request,u=new URL(q.url);if(q.mode!=='navigate'||u.origin!==location.origin)return;
  e.respondWith((async()=>{
    const c=await caches.open(C),hit=await c.match(P);
    const net=fetch(new Request(P,{cache:'no-cache'})).then(async r=>{if(r.ok&&!r.redirected)await c.put(P,r.clone());return r});
    if(!hit)return net;
    e.waitUntil(net.catch(()=>{}));
    if(u.searchParams.has('a'))return hit;
    return Promise.race([net.then(r=>r.ok?r:hit).catch(()=>hit),new Promise(r=>setTimeout(r,2000,hit))]);
  })());
});
