import {readFileSync,writeFileSync} from 'node:fs';
import {gzipSync,gunzipSync} from 'node:zlib';
import {deepStrictEqual} from 'node:assert';
import {unpack} from './unpack.mjs';

export function pack(dir,name){
  const original=JSON.parse(gunzipSync(readFileSync(dir+'/'+name+'.bin')));
  if(name==='pa'){
    const [refs,coords]=original,ids=[...new Set(refs[1453].flat())];
    writePack(dir,'startpa',[{1453:refs[1453].map(poly=>poly.map(i=>ids.indexOf(i)))},ids.map(i=>coords[i])]);
  }
  if(name!=='base')return writePack(dir,name,original);
  // Other years are resolved only after loading the complete world.
  const epochs=original.DATA[0][1], deferred=[];
  for(const [i,e] of epochs.entries()){
    if(e[0]==='1453')continue;
    deferred.push([i,e[0],e[3]]);
    e[3]=[];
  }
  writePack(dir,'opening',original);
  // Only remove consecutive vertices behind the same outside plane.
  // Preserve both endpoints of every segment that can enter the guard.
  function trim(r){
    const out=[];
    const side=i=>(r[i]<10?1:r[i]>60?2:0)|(r[i+1]<5?4:r[i+1]>73?8:0);
    let common=side(0);
    for(let i=0;i<r.length;i+=2){
      if(i && i+2<r.length && (common&side(i)&side(i+2))){
        common&=side(i);
        continue;
      }
      out.push(r[i],r[i+1]);
      common=side(i);
    }
    return out;
  }
  const [head,fine,coarse]=original.DATA, physical=original.PHYSICAL;
  writePack(dir,'outer',[fine,coarse,physical]);
  function overlaps(r){
    let sides=15;
    for(let i=0;i<r.length&&sides;i+=2)
      sides&=(r[i]<10?1:r[i]>60?2:0)|(r[i+1]<5?4:r[i+1]>73?8:0);
    return !sides;
  }
  const region=fine.filter(poly=>poly.some(overlaps)).map(poly=>poly.map(trim));
  const labels=physical.filter(([, , ,x,y,r])=>(x>=10&&x<=60&&y>=5&&y<=73)||r.some(overlaps)).map(([n,t,size,x,y,r])=>[n,t,size,x,y,r.map(trim)]);
  const [meta,...other]=original.EXTRA;
  const [,changes,,,zones]=meta;
  const active=Object.fromEntries(changes[1453].map(([key])=>[key,zones[key]]));
  const deferredZones=Object.fromEntries(Object.entries(zones).filter(([key])=>!(key in active)));
  writePack(dir,'zones',deferredZones);
  deepStrictEqual({...active,...deferredZones},zones);
  writePack(dir,'region',{...original,DATA:[head,region,[]],PHYSICAL:labels,
    EXTRA:[[...meta.slice(0,4),active],...other]});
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
