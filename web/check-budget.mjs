// Static check of the standard 1453 scene. Confirm with benchmark.py --gzip
// to catch additional network requests and navigation differences.
import {band} from "./bands.mjs";
import {mapScale,footprint} from '../src/footprint.js';
import {grid,intersects,regional,strips} from './grid.mjs';
import {readFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {resolve} from 'node:path';
const root=resolve(process.argv[2]||'out');
const bytes=name=>readFileSync(resolve(root,name));
const textNames=['index.html','src/map.js','src/three.js','src/early.js'];
const dataNames=['region20.bin','world1453.bin','startpa20.bin','light.avif'];
const data=dataNames.reduce((n,x)=>n+bytes('assets18/'+x).length,0);
const text=textNames.map(bytes);
const gzip=text.reduce((n,b)=>n+gzipSync(b,{level:9}).length,0);
const raw=text.reduce((n,b)=>n+b.length,0);
for(const [W,H] of [[360,800],[390,844],[768,1024],[1366,768],[1920,1080]]){
  const small=W<=850||H<=580,k=.784,span=21;
  const frame=footprint({W,H,small,k,span,lng:35,lat:39,tilt:.48,az:0,
    CX:small?W*.48:W*.5+103,CY:small?H*.53:H*.47,S:mapScale(W,H,small,span,k)});
  const tiles=grid.filter(t=>intersects(t,frame));
  const spec=regional(frame)&&mapScale(W,H,small,span,k)>=15&&band(frame.fullW,small);
  const height=spec?bytes('assets18/bands/'+spec.id+'.bin').length+
    bytes('assets18/bands/labels.bin').length:bytes('assets18/local.webp').length;
  const group=Object.keys(strips).find(k=>strips[k].join()===tiles.map(t=>t.id).join());
  const extra=small?gzipSync(bytes('src/navigation.js'),{level:9}).length:0;
  const payload=extra+height+data+(group?['webp','jpeg'].reduce((n,ext)=>n+bytes('assets18/tiles/'+group+'.'+ext).length,0):tiles.reduce((n,t)=>n+bytes('assets18/tiles/'+t.id+'.webp').length+
    bytes('assets18/tiles/'+t.id+'.jpeg').length,0))+(regional(frame)?0:bytes('assets18/outer20.bin').length);
  console.log(W,H,tiles.length,'pairs; gzip',gzip+payload,'identity',raw+payload);
  if(gzip+payload>670000)process.exitCode=1;
}
