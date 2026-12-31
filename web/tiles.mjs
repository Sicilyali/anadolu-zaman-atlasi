import {openingTexture} from './texture.mjs';
import {painter} from './paint-worker.mjs';
import {grid,intersects,strips} from './grid.mjs';

// Store two unmodified bytes per cell. Transactions are optional: blocked
// storage, eviction, private browsing and quota failures use network tiles.
const hint='atlas-terrain:'+location.pathname;
function storage(){
  return new Promise(resolve=>{
    const timer=setTimeout(()=>resolve(null),3000);
    try{
      const req=indexedDB.open(hint,1);
      req.onupgradeneeded=()=>req.result.createObjectStore('cells');
      req.onsuccess=()=>{clearTimeout(timer);resolve(req.result)};
      req.onerror=req.onblocked=()=>resolve(null);
    }catch{resolve(null)}
  });
}
async function cells(connection,t){
  const key=TILE_VERSION+'/'+t.id;
  // Avoid waiting for a new database on cold starts. A slow open must
  // still populate the cache after the network request has finished.
  let warm=true;
  try{warm=localStorage.getItem(hint)===TILE_VERSION}catch{}
  const cached=warm&&await new Promise(resolve=>{
    connection.then(db=>{
    try{
      const req=db.transaction('cells').objectStore('cells').get(key);
      req.onsuccess=()=>resolve(req.result);
      req.onerror=()=>resolve(null);
    }catch{resolve(null)}
    });
  });
  if(cached instanceof Uint8Array && cached.length===2*t.w*t.h)return cached;
  const images=await Promise.all(['webp','jpeg'].map(async ext=>{
    const img=new Image();
    img.src='./assets18/tiles/'+t.id+'.'+ext+'?v='+TILE_VERSION;
    await img.decode();
    if(img.naturalWidth!==t.w||img.naturalHeight!==t.h)throw Error('Tile dimensions');
    return img;
  }));
  const c=document.createElement('canvas');c.width=t.w;c.height=t.h;
  const g=c.getContext('2d',{willReadFrequently:true}),values=new Uint8Array(t.w*t.h*2);
  images.forEach((img,j)=>{
    g.drawImage(img,0,0);
    const a=g.getImageData(0,0,t.w,t.h).data;
    for(let i=0;i<values.length;i+=2)values[i+j]=a[2*i];
  });
  store(connection,key,values);
  return values;
}
function store(connection,key,values){
  connection.then(db=>{
    if(!db)return;
    try{
      const tx=db.transaction('cells','readwrite');
      tx.objectStore('cells').put(values,key);
      tx.oncomplete=()=>{try{localStorage.setItem(hint,TILE_VERSION)}catch{}};
    }catch{}
  });
}
export function terrain(){
  const db=storage(),done=new Set(),pending=new Map();
  const image=document.createElement('canvas');image.width=1840;image.height=1180;
  const ctx=image.getContext('2d'),dem=new Uint8Array(1840*1180);
  const paint=painter();
  let navigating=false,saveOpening;
  async function load(t){
    const a=await cells(db,t);
    const prepared=navigating&&await paint(t,a);
    if(prepared){
      const {image,dem:values}=prepared;
      for(let y=0;y<t.h;y++)dem.set(values.subarray(y*t.w,(y+1)*t.w),(t.y+y)*1840+t.x);
      ctx.putImageData(image,t.x,t.y);
      done.add(t);
      performance.mark(navigating?'atlas-worker-tile':'atlas-opening-tile');
      return;
    }
    const block=ctx.createImageData(t.w,t.h);
    for(let y=0;y<t.h;y++)for(let x=0;x<t.w;x++){
      const i=y*t.w+x;
      dem[(y+t.y)*1840+t.x+x]=a[2*i];
      block.data.fill(a[2*i+1],4*i,4*i+3);
      block.data[4*i+3]=255;
    }
    ctx.putImageData(block,t.x,t.y);
    done.add(t);
  }
  // Native image decoding runs during transfer. The two full-size strips
  // use exactly the pixels of the three constituent cells, including seams.
  async function strip(name,visible){
    const x=Math.min(...visible.map(t=>t.x)),y=Math.min(...visible.map(t=>t.y));
    const w=Math.max(...visible.map(t=>t.x+t.w))-x,h=Math.max(...visible.map(t=>t.y+t.h))-y;
    const [height,light]=await Promise.all(['webp','jpeg'].map(async ext=>{
      const img=new Image();
      img.fetchPriority='high';
      await new Promise((resolve,reject)=>{
        img.onload=resolve;img.onerror=reject;
        img.src='./assets18/tiles/'+name+'.'+ext+'?v='+TILE_VERSION;
      });
      if(img.naturalWidth!==w||img.naturalHeight!==h)throw Error('Strip dimensions');
      return img;
    }));
    const c=document.createElement('canvas');c.width=w;c.height=h;
    const g=c.getContext('2d',{willReadFrequently:true});
    g.drawImage(height,0,0);
    const pixels=g.getImageData(0,0,w,h).data;
    for(let j=0;j<h;j++)for(let i=0;i<w;i++)
      dem[(y+j)*1840+x+i]=pixels[4*(j*w+i)];
    ctx.drawImage(light,x,y);
    for(const t of visible)done.add(t);
    performance.mark('atlas-native-strip');
    // Keep the existing cell representation so an adjacent camera or reload
    // can reuse each cell independently. Never read back the main canvas.
    const cache=async()=>{
      try{
        g.drawImage(light,0,0);
        const shade=g.getImageData(0,0,w,h).data;
        for(const t of visible){
          const values=new Uint8Array(t.w*t.h*2);
          for(let j=0;j<t.h;j++)for(let i=0;i<t.w;i++){
            const off=4*((t.y-y+j)*w+t.x-x+i),k=2*(j*t.w+i);
            values[k]=pixels[off];values[k+1]=shade[off];
          }
          store(db,TILE_VERSION+'/'+t.id,values);
          if(globalThis.scheduler?.yield)await scheduler.yield();
          else await new Promise(resolve=>setTimeout(resolve,0));
        }
      }catch{}finally{c.width=0}
    };
    if(navigating)cache();else saveOpening=cache;
  }
  function need(box){
    const tasks=[];
    const visible=grid.filter(t=>!done.has(t)&&intersects(t,box));
    if(!navigating&&visible.length&&!pending.size){
      const ids=visible.map(t=>t.id).join();
      const group=Object.keys(strips).find(k=>strips[k].join()===ids);
      let warm=false;
      try{warm=localStorage.getItem(hint)===TILE_VERSION}catch{}
      if(group&&!warm){
        const job=strip(group,visible).catch(()=>Promise.all(visible.map(load)))
          .finally(()=>{for(const t of visible)pending.delete(t)});
        for(const t of visible)pending.set(t,job);
      }
    }
    for(const t of visible){
      if(!pending.has(t))pending.set(t,load(t).finally(()=>pending.delete(t)));
      tasks.push(pending.get(t));
    }
    return tasks.length?Promise.all(tasks):null;
  }
  return {image,dem,need,firstLayer:openingTexture(db),activate(){
    navigating=true;
    if(saveOpening){
      const cache=saveOpening;
      saveOpening=null;
      requestAnimationFrame(()=>requestAnimationFrame(()=>{
        if(window.requestIdleCallback)requestIdleCallback(cache,{timeout:1000});
        else setTimeout(cache,50);
      }));
    }
  }};
}
