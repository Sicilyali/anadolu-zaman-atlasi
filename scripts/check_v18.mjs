// node scripts/check_v18.mjs /path/to/v17
// Compare both engines on the exact alpha bytes. Replace only the canvas transport.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
const load=path=>import('data:text/javascript;base64,'+fs.readFileSync(path).toString('base64'));
const base=process.argv[2],old=await load(base+'/src/deltas.js'),now=await load('src/deltas.js');
assert.deepEqual([0,1,127,128,254,255].map(now.waterAlpha),[false,false,false,true,true,true]);
global.document={createElement(){
 let data;
 return {getContext:()=>({
  clearRect(){},drawImage(im,x,y,w,h){data=im.bytes.subarray(y*w*4,(y+h)*w*4)},
  getImageData:()=>({data}),createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(){}
 })};
}};
for(const [place,dates,n,w,h,W,H] of [
 ['efes',[-600,-400,1,200,900,1200,2026],38.03169723,.230026105,.10827344,670,400],
 ['milet',[-1500,-800,-300,1,300,1000,1500,2026],37.76782508,.50811778,.315323797,740,580]
]){
 const file=place+'-sea.png';
 assert(fs.readFileSync(base+'/'+file).equals(fs.readFileSync(file)));
 const bytes=execFileSync('python',['-c','from PIL import Image;import sys;sys.stdout.buffer.write(Image.open(sys.argv[1]).convert("RGBA").tobytes())',file],{maxBuffer:16*1024*1024});
 const args=[{width:W,height:H*dates.length,naturalWidth:W,bytes},dates,n,w,h];
 const a=old.transitions(...args),b=now.transitions(...args);
 assert.equal(b(-2000,395),null);
 for(const from of dates)for(const to of dates){
  const A=a(from,to),B=b(from,to);
  for(const key of ['from','to','dry','wet'])assert.equal(A[key],B[key]);
 }
 console.log(place,dates.length**2,'pairs matched');
}
