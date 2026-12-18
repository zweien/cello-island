// Cache only same-scope static files. Never intercept uploads, audio blobs, or other sites.
const prefix='cello-island-static-', version=prefix+'ce0d4d2bf317606f';
const files=["index.html","manifest.webmanifest","vendor/three.min.js","vendor/three-LICENSE.txt","media/autumn.webp","media/bird.webp","media/bold.woff2","media/book.webp","media/cello.js","media/cello.webp","media/chest.webp","media/cloud.webp","media/cup.webp","media/drum.webp","media/flower.webp","media/fork.webp","media/fox.webp","media/friend.webp","media/gem.webp","media/heavy.woff2","media/hill.webp","media/hut.webp","media/lake.webp","media/map.webp","media/metro.webp","media/night.webp","media/phones.webp","media/seed.webp","media/star.webp","media/touch.png","media/app.png","play.html","sky.html"], root=new URL(self.registration.scope);
const urls=new Set(files.map(f=>new URL(f,root).href));
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(version);
  const list=Array.from(urls);
  async function more(){
    while(list.length){
      const addr=list.shift();
      let ok=false;
      for(let n=0;n<3&&!ok;n++){
        try{
          const response=await fetch(addr,{cache:'no-cache'});
          if(!response.ok || response.redirected)throw Error('Unable to cache asset');
          await cache.put(addr,response);ok=true;
        }catch(err){if(n===2)throw err}
      }
    }
  }
  await Promise.all(Array.from({length:4},more));
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==version)await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);
  if(u.origin!==root.origin)return;
  u.hash='';u.search='';
  if(u.href===root.href)u.pathname+='index.html';
  if(!urls.has(u.href))return;
  e.respondWith(caches.open(version).then(async cache=>(await cache.match(u.href))||fetch(e.request)));
});
