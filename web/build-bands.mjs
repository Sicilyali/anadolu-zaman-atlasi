import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {gunzipSync,gzipSync} from 'node:zlib';
import sharp from 'sharp';
import {bands,band} from './bands.mjs';
import {sites,roads} from '../src/markers.js';
import {expandAreas} from '../src/assets.js';

// Cropping always drops an equal number of cells on both sides. Every
// retained vertex is therefore on the same centered lattice. Include both
// possible row counts from ceil() and pad for the Float32 position buffer.
function axis(lo,hi,n,scale,max){
  const indices=new Set();
  for(let i=0;i<=n;i++){
    const k=(i/n-.5)*scale,a=max/2+lo*k,b=max/2+hi*k;
    for(let j=Math.round(Math.min(a,b)-.002);j<=Math.round(Math.max(a,b)+.002);j++)
      if(j>=0&&j<=max)indices.add(j);
  }
  return [...indices];
}
export function axes({lo,hi,columns}){
  const xs=axis(lo,hi,columns,1095/24,1095);
  const ys=[...new Set([columns,columns+1].flatMap(n=>axis(lo,hi,n,.784*819/14,819)))];
  return [xs.sort((a,b)=>a-b),ys.sort((a,b)=>a-b)];
}
function markers(dir){
  const read=name=>JSON.parse(gunzipSync(readFileSync(dir+'/'+name+'.bin')));
  const readBase=read('base'),{DATA,PHYSICAL,CITYTEXT}=readBase,index=new Set();
  function sample(x,y,round=Math.round){
    const i=round===Math.round?round((x-23)/24*1095):round((x-23)*1095/24);
    const j=round===Math.round?round((46-y)/14*819):round((46-y)*819/14);
    if(i>=0&&i<=1095&&j>=0&&j<=819)index.add(j*1096+i);
  }
  function anchor(x,y){
    if(!(x>20&&x<50&&y>28&&y<50))return;
    for(const [a,b] of [[x,y],[x-2,y-1],[x+2,y+1]])sample(a,b);
    // Include all text offsets 37/S and 39/S for S >= 15 px/degree.
    for(let i=0;i<=160;i++){
      sample(x,y-i*14/819);
      sample(x+1,y+i*14/819);
    }
  }
  for(const [,x,y] of [...sites,...roads]){sample(x,y);sample(x,y,Math.trunc)}
  for(const [,, ,x,y] of PHYSICAL)sample(x,y);
  const world=read('world1453')[0];
  const countries=new Set(world.map(r=>r[0]));
  for(const line of CITYTEXT.trim().split('\n')){
    const [name,,,x,y]=line.split('|');
    if(!countries.has(name))continue;
    anchor(+x,+y);
  }
  for(const [,,,,,,[a,b,c,d],x,y] of world){
    anchor(x,y);sample((a+c)/2,(b+d)/2);
  }
  const [dict,epochs]=DATA[0];
  const bounds=polys=>{
    let l=180,r=-180,t=-90,b=90;
    for(const [ring] of polys)for(let i=0;i<ring.length;i+=2){
      l=Math.min(l,ring[i]);r=Math.max(r,ring[i]);
      b=Math.min(b,ring[i+1]);t=Math.max(t,ring[i+1]);
    }
    sample((l+r)/2,(b+t)/2);
  };
  anchor(33.92,44.74); // Crimean Khanate before 1532
  anchor(...dict.ott.slice(3,5));
  for(const [key,,polys] of epochs.find(e=>e[0]==='1453')[3]){
    anchor(...dict[key].slice(3,5));
    bounds(polys.length?polys:readBase.EXTRA[2][key]);
  }
  for(const [x,y] of [[35,39],[35.1,43.3],[27.4,34.1]])sample(x,y);
  bounds(expandAreas(read('pa'))[1453]);
  return [...index].sort((a,b)=>a-b);
}
export async function buildBands(dir){
  mkdirSync(dir+'/bands',{recursive:true});
  const dem=await sharp(dir+'/local.webp').extractChannel(0).raw().toBuffer();
  const save=(name,bytes)=>writeFileSync(dir+'/bands/'+name+'.bin',gzipSync(bytes));
  const keys=markers(dir),bytes=Buffer.alloc(keys.length*5);
  for(const [i,k] of keys.entries()){
    bytes.writeUInt32LE(k-(keys[i-1]||0),i*4);
    bytes[keys.length*4+i]=dem[k];
  }
  save('labels',bytes);
  for(const {small,min,max,step} of bands)for(let w=min+step/2;w<max+step/2;w+=step){
    const spec=band(Math.min(w,max-.001),small);
    const [xs,ys]=axes(spec);
    const buf=Buffer.alloc(4+2*(xs.length+ys.length)+xs.length*ys.length);
    let pos=0;
    for(const n of [xs.length,ys.length,...xs,...ys])pos=buf.writeUInt16LE(n,pos);
    for(const y of ys)for(const x of xs)buf[pos++]=dem[y*1096+x];
    save(spec.id,buf);
  }
}
