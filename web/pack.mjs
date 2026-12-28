import {readFileSync,writeFileSync} from 'node:fs';
import {gzipSync,gunzipSync} from 'node:zlib';
import {deepStrictEqual} from 'node:assert';
import {unpack} from './unpack.mjs';

export function pack(dir,name){
  const original=JSON.parse(gunzipSync(readFileSync(dir+'/'+name+'.bin')));
  if(name!=='base')return writePack(dir,name,original);
  // Keep the launch year and the four reference epochs read by study.js.
  const epochs=original.DATA[0][1], deferred=[];
  for(const [i,e] of epochs.entries()){
    if(['MÖ 1650','1453','1923','1938','1939'].includes(e[0]))continue;
    deferred.push([i,e[0],e[3]]);
    e[3]=[];
  }
  writePack(dir,'opening',original);
  writePack(dir,'epochs',deferred);
  for(const [i,,rows] of deferred)epochs[i][3]=rows;
  deepStrictEqual(original,JSON.parse(gunzipSync(readFileSync(dir+'/base.bin'))));
}
function writePack(dir,name,original){
  const bytes=[];
  const offsets=new Map();
  function encode(key,row){
    if(Object.is(row,-0))return JSON.rawJSON("-0");
    if(!Array.isArray(row)||row.length<8||row.length%2||!row.every(Number.isFinite))return row;
    const scale=[1,10000,100000,1000000].find(s=>row.every(n=>{
      const x=Math.round(n*s);
      return !Object.is(n,-0)&&Math.abs(x)<2**30&&Object.is(x/s,n);
    }));
    if(!scale)return row;
    const keyString=JSON.stringify(row);
    if(offsets.has(keyString))return offsets.get(keyString);
    const offset=bytes.length;
    for(let i=0;i<row.length;i++){
      const delta=Math.round(row[i]*scale)-(i>=2?Math.round(row[i-2]*scale):0);
      let v=((delta<<1)^(delta>>31))>>>0;
      while(v>=128){bytes.push((v&127)|128);v>>>=7}
      bytes.push(v);
    }
    const ref={$ring:[row.length,scale,offset]};
    offsets.set(keyString,ref);
    return ref;
  }
  const head=Buffer.from(JSON.stringify(original,encode));
  const size=Buffer.alloc(4);
  size.writeUInt32LE(head.length);
  const blob=gzipSync(Buffer.concat([size,head,Buffer.from(bytes)]),{level:9});
  const check=gunzipSync(blob);
  deepStrictEqual(unpack(check.buffer.slice(check.byteOffset,check.byteOffset+check.length)),original);
  writeFileSync(dir+'/'+name+'20.bin',blob);
}
