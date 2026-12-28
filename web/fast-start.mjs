import {assembleAtlas,loadWorld as fetchWorld} from '../src/assets.js';
import {unpack} from './unpack.mjs';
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
  return assembleAtlas(base,world,pa);
});
atlasData.catch(()=>{});
