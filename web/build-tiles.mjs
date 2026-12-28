import {execFileSync} from 'node:child_process';
import sharp from 'sharp';
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {deepStrictEqual} from 'node:assert';
import {grid} from './grid.mjs';
export async function buildTiles(dir){
  const out=dir+'/tiles';
  mkdirSync(out,{recursive:true});
  const relief=await sharp(dir+'/3.jpeg').raw().toBuffer();
  execFileSync(process.env.PYTHON||'python3',['crop.py',dir],{input:JSON.stringify(grid)});
  deepStrictEqual(await sharp(dir+'/3.jpeg').raw().toBuffer(),relief);
  const source=await Promise.all(['0.png','1.jpeg'].map(name=>sharp(dir+'/'+name).greyscale().raw().toBuffer()));
  const hash=createHash('sha256').update('grid1').update(JSON.stringify(grid));
  for(const t of grid){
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

import {strips} from './grid.mjs';
export function buildStrips(dir){
  for(const [name,ids] of Object.entries(strips)){
    const parts=[];
    for(const id of ids)for(const ext of ['webp','jpeg']){
      const bytes=readFileSync(dir+'/'+id+'.'+ext);
      const size=Buffer.alloc(4);
      size.writeUInt32LE(bytes.length);
      parts.push(size,bytes);
    }
    writeFileSync(dir+'/'+name+'.bin',Buffer.concat(parts));
  }
}
