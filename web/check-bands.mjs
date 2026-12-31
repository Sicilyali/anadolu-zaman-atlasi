import {band,bands} from './bands.mjs';
import {unpackSamples} from './local.mjs';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {sites,roads} from '../src/markers.js';
import {PlaneGeometry} from '../src/three.js';
import {strictEqual,ok} from 'node:assert';
import sharp from 'sharp';
const dir=(process.argv[2]||'out')+'/assets18';
const dem=await sharp(dir+'/local.webp').extractChannel(0).raw().toBuffer();
function file(id){
  const buf=gunzipSync(readFileSync(dir+'/bands/'+id+'.bin'));
  return new DataView(buf.buffer,buf.byteOffset,buf.length);
}
const labels=file('labels');
let count=0,planes=0;
for(const {min,max,small,step} of bands)for(let i=0;min+i*step<max;i++){
  const b=band(min+(i+.25)*step,small),n=b.columns;
  const data=unpackSamples(file(b.id),labels);
  function check(x,y,round=Math.round){
    if(x<=23||x>=47||y<=32||y>=46)return;
    const k=1096*round((46-y)/14*819)+round((x-23)/24*1095);
    if(data[k*4+3]!==255||data[k*4]!==dem[k])throw Error(b.id+' missing sample at '+x+','+y);
    count++;
  }
  for(const [,x,y] of [...sites,...roads]){check(x,y);check(x,y,Math.trunc)}
  // Test both row counts, including points closest to each bin edge.
  for(const w of [b.lo,b.hi,(b.lo+b.hi)/2])for(const rows of [n,n+1]){
    const geom=new PlaneGeometry(w*.784,w*.784,n,rows),p=geom.attributes.position;
    for(let j=0;j<p.count;j++)check(35+p.getX(j)/.784,39+p.getY(j));
    geom.dispose();
    planes++;
  }
}
ok(count>100000);
strictEqual(band(20,true),null);
console.log(planes,'full planes;',count,'local DEM samples equal');
