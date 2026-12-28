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
async function cells(connection,t,archive,paint){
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
  if(archive){
    const encoded=(await archive)?.[t.id];
    if(encoded){
      const result=await paint(t,null,encoded);
      if(result){
        store(connection,key,result.cells);
        return result;
      }
    }
  }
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
async function strip(name){
  try{
    const res=await fetch('./assets18/tiles/'+name+'.bin?v='+TILE_VERSION);
    if(!res.ok)return null;
    const buf=await res.arrayBuffer(),view=new DataView(buf);
    let pos=0;
    const result={};
    for(const id of strips[name])result[id]=['webp','jpeg'].map(ext=>{
      const n=view.getUint32(pos,true);
      pos+=4;
      const b=new Blob([new Uint8Array(buf,pos,n)],{type:'image/'+ext});
      pos+=n;
      return b;
    });
    return pos===buf.byteLength?result:null;
  }catch{return null}
}
export function terrain(){
  const db=storage(),done=new Set(),pending=new Map();
  const image=document.createElement('canvas');image.width=1840;image.height=1180;
  const ctx=image.getContext('2d'),dem=new Uint8Array(1840*1180);
  const paint=painter();
  let navigating=false;
  async function load(t,archive){
    const a=await cells(db,t,archive,paint);
    const prepared=a.image?a:await paint(t,a);
    if(prepared){
      const {image,dem:values}=prepared;
      for(let y=0;y<t.h;y++)dem.set(values.subarray(y*t.w,(y+1)*t.w),(t.y+y)*1840+t.x);
      ctx.drawImage(image,t.x,t.y);
      image.close();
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
  function need(box){
    const tasks=[];
    const visible=grid.filter(t=>!done.has(t)&&intersects(t,box));
    let archive;
    if(!navigating&&visible.length&&!pending.size&&typeof Worker!=='undefined'&&typeof OffscreenCanvas!=='undefined'){
      paint(); // Start the worker while bytes are in flight.
      const ids=visible.map(t=>t.id).join();
      const group=Object.keys(strips).find(k=>strips[k].join()===ids);
      let warm=false;
      try{warm=localStorage.getItem(hint)===TILE_VERSION}catch{}
      if(group&&!warm)archive=strip(group);
    }
    for(const t of visible){
      if(!pending.has(t))pending.set(t,load(t,archive).finally(()=>pending.delete(t)));
      tasks.push(pending.get(t));
    }
    return tasks.length?Promise.all(tasks):null;
  }
  return {image,dem,need,firstLayer:openingTexture(db),activate(){navigating=true}};
}
