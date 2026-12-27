import {readFileSync,writeFileSync} from 'node:fs';
import {gzipSync,gunzipSync} from 'node:zlib';
import {deepStrictEqual} from 'node:assert';
import {unpack} from './unpack.mjs';

export function pack(dir,name){
  const original=JSON.parse(gunzipSync(readFileSync(dir+'/'+name+'.bin')));
  const bytes=[];
  function encode(key,row){
    if(Object.is(row,-0))return JSON.rawJSON("-0");
    if(!Array.isArray(row)||row.length<8||row.length%2||!row.every(Number.isFinite))return row;
    const scale=[1,10000,100000,1000000].find(s=>row.every(n=>{
      const x=Math.round(n*s);
      return !Object.is(n,-0)&&Math.abs(x)<2**30&&Object.is(x/s,n);
    }));
    if(!scale)return row;
    const offset=bytes.length;
    for(let i=0;i<row.length;i++){
      const delta=Math.round(row[i]*scale)-(i>=2?Math.round(row[i-2]*scale):0);
      let v=((delta<<1)^(delta>>31))>>>0;
      while(v>=128){bytes.push((v&127)|128);v>>>=7}
      bytes.push(v);
    }
    return {$ring:[row.length,scale,offset]};
  }
  const head=Buffer.from(JSON.stringify(original,encode));
  const size=Buffer.alloc(4);
  size.writeUInt32LE(head.length);
  const blob=gzipSync(Buffer.concat([size,head,Buffer.from(bytes)]),{level:9});
  const check=gunzipSync(blob);
  deepStrictEqual(unpack(check.buffer.slice(check.byteOffset,check.byteOffset+check.length)),original);
  writeFileSync(dir+'/'+name+'20.bin',blob);
}
