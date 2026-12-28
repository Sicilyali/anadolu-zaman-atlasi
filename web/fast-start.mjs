import {expandAreas,assembleAtlas,loadWorld as directWorld} from '../src/assets.js';
import {unpack} from './unpack.mjs';
// The small opening snapshot is cheaper to decode inline. Only pay worker
// setup and message costs when all periods are actually requested.
async function fetchWorld(file){
  if(file || typeof Worker==='undefined')return directWorld(file);
  try{
    const response=await fetch('./assets18/world.bin');
    if(!response.ok)throw Error('world '+response.status);
    const bytes=await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    const worker=new Worker('./src/geometry.js?v=20.7');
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
import {terrain} from './tiles.mjs';
import {regional} from './grid.mjs';
const tiles=typeof document==='undefined'?null:terrain();
// Use the HTML preload URLs; keep the old image path as a fallback.
if(tiles){
  tiles.local=['local.webp','3.jpeg'].map(async (file,i)=>{
    const img=new Image();
    img.src='./assets18/'+file;
    try{
      await img.decode();
      if(i===0){
        const c=document.createElement('canvas');
        c.width=img.naturalWidth;c.height=img.naturalHeight;
        const g=c.getContext('2d',{willReadFrequently:true});
        g.drawImage(img,0,0);
        tiles.localDEM=g.getImageData(0,0,c.width,c.height).data;
      }
      return img;
    }catch{return null}
  });
}
let outside;
function loadOuter(box){
  if(regional(box))return null;
  return outside??=read('outer').catch(err=>{outside=null;throw err});
}
let targets,moreAreas;

export async function loadWorld(){
  if(!targets)return fetchWorld();
  const [world,groups]=await Promise.all([fetchWorld(),read('epochs'),moreAreas?.()]);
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
import {mapScale,footprint} from '../src/footprint.js';
if(tiles && !q.has('x') && !q.has('story')){
  const W=innerWidth,H=innerHeight,small=W<=850||H<=580,k=.784,span=21;
  const frame=footprint({W,H,small,k,span,lng:35,lat:39,tilt:.48,az:0,
    CX:small?W*.48:W*.5+103,CY:small?H*.53:H*.47,S:mapScale(W,H,small,span,k)});
  tiles.need(frame)?.catch(()=>{}); // init will retry, using the actual camera.
}
const smallPA=partial&&Number(q.get('m'))!==1&&q.get('layers')?.[5]!=='1';
export const atlasData=Promise.all([
  read(tiles?'region':'opening'),partial?fetchWorld('world1453').catch(()=>fetchWorld()):fetchWorld(),read(smallPA?'startpa':'pa'),
  partial?null:read('epochs')
]).then(([base,world,pa,groups])=>{
  const epochs=base.DATA[0][1];
  if(partial)targets=epochs.map(e=>[e[0],e[3]]);
  else for(const [i,label,rows] of groups){
    if(epochs[i]?.[0]!==label)throw Error('Atlas epoch mismatch');
    epochs[i][3]=rows;
  }
  const data=assembleAtlas(base,world,pa);
  if(smallPA){
    let task;
    moreAreas=()=>task??=read('pa').then(expandAreas).then(all=>{
      Object.assign(data.EXTRA[1],all);
    }).catch(err=>{task=null;throw err});
  }
  if(tiles)Object.assign(data,{tiles,loadOuter,moreAreas});
  return data;
});
atlasData.catch(()=>{});
