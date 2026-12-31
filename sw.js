// Cache only known public resources inside this registration. Never store
// coordinates or searches in cache keys. Archive workers own their own scopes.
const root=self.registration.scope;
const prefix="anatolia-atlas:"+root+":";
const generation=prefix+"20.11-dev";
const precache=["./","icon.svg"];
const local=u=>u.startsWith(root)?u.slice(root.length):"";
const pages=new Set(['','index.html','en/','en/index.html','atlas-20.11.html']);
const htmlKey=p=>p.startsWith('en/')?root+'en/':root;
function asset(u){
  const path=local(u).split('?')[0];
  return /^(?:assets18\/[\w./-]+|terrain\/[\w.-]+|_next\/static\/[\w./-]+|src\/[\w.-]+\.(?:js|css)|[\w.-]+\.(?:ico|svg|bin|geojson|webp|jpg|png|js|webmanifest))$/.test(path);
}
async function store(cache,key,r){
  if(r.status===200&&r.type==='basic'&&!r.redirected&&!/no-store|private/i.test(r.headers.get('cache-control')||'')){
    try{await cache.put(key,r)}catch{} // Quota errors must not block the map.
  }
}
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const c=await caches.open(generation);
  await Promise.allSettled(precache.map(async file=>{
    const key=new URL(file,root).href;
    await store(c,key,await fetch(key,{cache:file.endsWith('/')?'no-cache':'default'}));
  }));
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==generation)await caches.delete(name);
  await self.clients.claim();
})()));
self.addEventListener('message',e=>{
  if(e.data?.type!=='seed'||!e.source?.url?.startsWith(root)||!Array.isArray(e.data.files))return;
  const path=local(e.source.url).split(/[?#]/)[0];
  if(!pages.has(path))return;
  e.waitUntil((async()=>{
    const cache=await caches.open(generation);
    const files=e.data.files.filter(u=>typeof u==='string'&&asset(u)&&!u.includes('#'));
    await Promise.allSettled([...new Set(files)].map(async key=>{
      if(await cache.match(key))return;
      await store(cache,key,await fetch(key,{mode:'same-origin',cache:'only-if-cached'}));
    }));
  })());
});
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET'||!req.url.startsWith(root)||req.headers.has('range'))return;
  const path=local(req.url).split('?')[0];
  const nav=req.mode==='navigate'&&pages.has(path);
  if(!nav&&!asset(req.url))return;
  const key=nav?htmlKey(path):req.url;
  const cache=caches.open(generation);
  const hit=cache.then(c=>c.match(key)).catch(()=>null);
  const network=hit.then(r=>{
    const recent=r && Date.now()-Date.parse(r.headers.get('date')||'')<600000;
    if(r&&recent&&!nav&&req.cache!=='reload')return null;
    // Never store a navigation with a location query. The static shell is identical.
    return fetch(nav?key:req,nav?{cache:'no-cache'}:undefined);
  });
  e.waitUntil(network.then(async r=>{if(r)await store(await cache,key,r.clone())}).catch(()=>{}));
  e.respondWith(hit.then(r=>r&&req.cache!=='reload'?r:network.catch(()=>r||Response.error())));
});
