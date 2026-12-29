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
    const worker=new Worker('./src/geometry.js?v=20.10');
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
import {localTerrain} from './local.mjs';
let outside;
function loadOuter(box){
  if(regional(box))return null;
  return outside??=read('outer').catch(err=>{outside=null;throw err});
}
let targets,moreAreas,zoneTask;
export function moreZones(){
  if(!tiles)return null;
  return zoneTask??=read('zones').catch(err=>{zoneTask=null;throw err});
}

export async function loadWorld(){
  if(!targets)return fetchWorld();
  const [world,groups]=await Promise.all([fetchWorld(),read('epochs'),moreAreas?.(),moreZones()]);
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
const region=read(tiles?'region':'opening');
if(tiles && !q.has('x') && !q.has('story')){
  const W=innerWidth,H=innerHeight,small=W<=850||H<=580,k=.784,span=21;
  const frame=footprint({W,H,small,k,span,lng:35,lat:39,tilt:.48,az:0,
    CX:small?W*.48:W*.5+103,CY:small?H*.53:H*.47,S:mapScale(W,H,small,span,k)});
  const allowed=[...q.keys()].every(k=>['lab','lang','y','style','v'].includes(k));
  localTerrain(tiles,partial&&allowed&&regional(frame)&&mapScale(W,H,small,span,k)>=15?frame:null,small);
  const relief=tiles.need(frame);
  if(partial&&allowed&&regional(frame)&&(!q.has('style')||q.get('style')==='A'))
    tiles.initialView=true;
  relief?.catch(()=>{}); // init will retry, using the actual camera.
}
if(tiles&&!tiles.local)localTerrain(tiles);
const smallPA=partial&&Number(q.get('m'))!==1&&q.get('layers')?.[5]!=='1';
export const atlasData=Promise.all([
  region,partial?fetchWorld('world1453').catch(()=>fetchWorld()):fetchWorld(),read(smallPA?'startpa':'pa'),
  partial?null:read('epochs'),partial?null:moreZones()
]).then(([base,world,pa,groups,zones])=>{
  if(zones)Object.assign(base.EXTRA[0][4],zones);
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
  if(tiles)Object.assign(data,{tiles,moreZones:partial?moreZones:null,loadOuter,moreAreas});
  return data;
});
atlasData.catch(()=>{});
// Let the driver initialize during the downloads. Reuse the same canvas and
// attributes in Three.js. A parser that has not reached #scene simply skips it.
if(tiles?.initialView){
  const canvas=document.getElementById('scene');
  if(canvas)try{
    const r=Math.min(2,devicePixelRatio||1);
    canvas.width=Math.floor(innerWidth*r);canvas.height=Math.floor(innerHeight*r);
    canvas.getContext('webgl2',{alpha:true,antialias:false})?.flush();
  }catch{/* Normal WebGL or 2D fallback during renderer creation. */}
}
