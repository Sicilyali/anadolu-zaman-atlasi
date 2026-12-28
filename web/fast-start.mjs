import {assembleAtlas,loadWorld as directWorld} from '../src/assets.js';
import {unpack} from './unpack.mjs';
// The small opening snapshot is cheaper to decode inline. Only pay worker
// setup and message costs when all periods are actually requested.
async function fetchWorld(file){
  if(file || typeof Worker==='undefined')return directWorld(file);
  try{
    const response=await fetch('./assets18/world.bin');
    if(!response.ok)throw Error('world '+response.status);
    const bytes=await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    const worker=new Worker('./src/geometry.js?v=20.4');
    let timer;
    try{
      return await new Promise((resolve,reject)=>{
        timer=setTimeout(()=>reject(Error('geometry timeout')),10000);
        worker.onmessage=e=>resolve(e.data);
        worker.onerror=worker.onmessageerror=e=>{e.preventDefault();reject(Error('geometry worker'))};
        worker.postMessage(bytes,[bytes]);
      });
    }finally{clearTimeout(timer);worker.terminate()}
  }catch{return directWorld()}
}
// PNG decoding can run during the download and evaluation of Three.js.
// Keep the original image URLs and fall back to init() on decoding errors.
const elevationImages=typeof Image==='undefined'?null:[0,2].map(id=>{
  const img=new Image();
  img.src='./assets18/'+id+'.png';
  return img.decode().then(()=>img).catch(()=>null);
});
let targets;
export async function loadWorld(){
  if(!targets)return fetchWorld();
  const [world,groups]=await Promise.all([fetchWorld(),read('epochs')]);
  for(const [i,label] of groups){
    if(targets[i]?.[0]!==label)throw Error('Atlas epoch mismatch');
  }
  // The lazy getters in atlas.js retain references to these input arrays.
  for(const [i,,rows] of groups)targets[i][1].push(...rows);
  targets=null;
  return world;
}
const q=new URLSearchParams(location.search);
export const partial=(!q.has("y")||q.get("y")==="1453")&&!q.has("p")&&!q.has("story");
async function read(file){
  const res=await fetch('./assets18/'+file+'20.bin');
  if(!res.ok)throw Error(file+' '+res.status);
  const raw=await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  return unpack(raw);
}
export const atlasData=Promise.all([
  read('opening'),partial?fetchWorld('world1453').catch(()=>fetchWorld()):fetchWorld(),read('pa'),
  partial?null:read('epochs')
]).then(([base,world,pa,groups])=>{
  const epochs=base.DATA[0][1];
  if(partial)targets=epochs.map(e=>[e[0],e[3]]);
  else for(const [i,label,rows] of groups){
    if(epochs[i]?.[0]!==label)throw Error('Atlas epoch mismatch');
    epochs[i][3]=rows;
  }
  const data=assembleAtlas(base,world,pa);
  if(elevationImages)data.elevationImages=elevationImages;
  return data;
});
atlasData.catch(()=>{});
