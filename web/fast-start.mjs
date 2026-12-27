import {assembleAtlas,loadWorld} from '../src/assets.js';
import {unpack} from './unpack.mjs';
export {loadWorld};
const q=new URLSearchParams(location.search);
export const partial=(!q.has("y")||q.get("y")==="1453")&&!q.has("p")&&!q.has("story");
async function read(file){
  const res=await fetch('./assets18/'+file+'20.bin');
  if(!res.ok)throw Error(file+' '+res.status);
  const raw=await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  return unpack(raw);
}
export const atlasData=Promise.all([
  read('base'),partial?loadWorld('world1453').catch(()=>loadWorld()):loadWorld(),read('pa')
]).then(parts=>assembleAtlas(...parts));
atlasData.catch(()=>{});
