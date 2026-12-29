// Scoped to the atlas only. Bump the generation when unversioned assets change.
const root=self.registration.scope;
const prefix="anatolia-atlas:"+root+":";
const generation=prefix+"20.10";
const local=u=>u.startsWith(root)?u.slice(root.length):"";
const asset=u=>local(u).startsWith("_next/static/")||/^(?:assets18\/(?:world1453|world|startpa20|region20|zones20|outer20|opening20|epochs20|pa20)\.bin|assets18\/[0-3]\.(?:jpeg|png)|terrain\/[\w-]+\.(?:webp|png|json)|(?:efes|milet)-base\.webp|(?:study|src\/[\w-]+)\.(?:js|css))(?:\?v=[.\d]+)?$/.test(local(u));
self.addEventListener("activate",e=>e.waitUntil((async()=>{
  for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==generation)await caches.delete(name);
  await self.clients.claim();
})()));
async function store(cache,key,response){
  if(response.status===200 && response.type==="basic" && !response.redirected &&
     !/no-store|private/i.test(response.headers.get("cache-control")||"")){
    try{await cache.put(key,response)}catch{} // Quota failure must not block the atlas.
  }
}
// Seed from the HTTP cache only. Do not redownload files on first use.
self.addEventListener("message",e=>{
  if(e.data?.type!=="seed"||!e.source?.url)return;
  const url=new URL(e.source.url);
  url.hash="";
  if(!["","index.html","atlas-20.10.html"].includes(local(url.origin+url.pathname)) || !url.href.startsWith(root))return;
  e.waitUntil((async()=>{
    const cache=await caches.open(generation);
    await Promise.allSettled([...new Set(e.data.files.filter(asset)),url.href].map(async file=>{
      const key=file===url.href?root:file;
      if(await cache.match(key))return;
      const r=await fetch(file,{mode:"same-origin",cache:"only-if-cached"});
      await store(cache,key,r);
    }));
  })());
});
self.addEventListener("fetch",e=>{
  const req=e.request;
  if(req.method!=="GET"||!req.url.startsWith(root)||req.headers.has("Range"))return;
  const nav=req.mode==="navigate"&&["","index.html"].includes(local(req.url.split("?")[0]));
  if(!nav&&!asset(req.url))return;
  const key=nav?root:req.url;
  const cache=caches.open(generation);
  const hit=cache.then(c=>c.match(key)).catch(()=>null);
  const network=hit.then(r=>!r||nav||req.cache==="reload"?fetch(req):null);
  e.waitUntil(network.then(async r=>{
    if(r)await store(await cache,key,r.clone());
  }).catch(()=>{}));
  e.respondWith(hit.then(r=>r&&req.cache!=="reload"?r:network));
});
