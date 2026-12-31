import {execFileSync} from 'node:child_process';
import sharp from 'sharp';
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {deepStrictEqual} from 'node:assert';
import {grid,strips} from './grid.mjs';
export async function buildTiles(dir){
  const out=dir+'/tiles';
  mkdirSync(out,{recursive:true});
  const relief=await sharp(dir+'/3.jpeg').raw().toBuffer();
  const crops=grid.concat(Object.entries(strips).map(([id,ids])=>{
    const cells=ids.map(key=>grid.find(t=>t.id===key));
    const x=Math.min(...cells.map(t=>t.x)),y=Math.min(...cells.map(t=>t.y));
    const w=Math.max(...cells.map(t=>t.x+t.w))-x,h=Math.max(...cells.map(t=>t.y+t.h))-y;
    if(w*h!==cells.reduce((n,t)=>n+t.w*t.h,0))throw Error('Incomplete strip');
    return {id,x,y,w,h};
  }));
  execFileSync(process.env.PYTHON||'python3',['crop.py',dir],{input:JSON.stringify(crops)});
  deepStrictEqual(await sharp(dir+'/3.jpeg').raw().toBuffer(),relief);
  const source=await Promise.all(['0.png','1.jpeg'].map(name=>sharp(dir+'/'+name).greyscale().raw().toBuffer()));
  const hash=createHash('sha256').update('grid1').update(JSON.stringify(crops));
  for(const t of crops){
    const data=Buffer.alloc(t.w*t.h),shade=Buffer.alloc(t.w*t.h);
    for(let i=0;i<t.w*t.h;i++){
      const p=(t.y+Math.floor(i/t.w))*1840+t.x+i%t.w;
      data[i]=source[0][p];shade[i]=source[1][p];
    }
    const bytes=await sharp(data,{raw:{width:t.w,height:t.h,channels:1}})
      .webp({lossless:true,effort:5}).toBuffer();
    deepStrictEqual(await sharp(bytes).greyscale().raw().toBuffer(),data);
    const jpeg=readFileSync(out+'/'+t.id+'.jpeg');
    deepStrictEqual(await sharp(jpeg).greyscale().raw().toBuffer(),shade);
    hash.update(bytes).update(jpeg);
    writeFileSync(out+'/'+t.id+'.webp',bytes);
  }
  const local=dir+'/2.png', file=dir+'/local.webp';
  await sharp(local).webp({lossless:true,effort:5}).toFile(file);
  const decode=f=>sharp(f).ensureAlpha().raw().toBuffer();
  deepStrictEqual(await decode(file),await decode(local));
  return hash.digest('hex').slice(0,20);
}
