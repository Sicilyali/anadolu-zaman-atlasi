import {band} from './bands.mjs';

async function read(id){
  const response=await fetch('./assets18/bands/'+id+'.bin?v='+TILE_VERSION);
  if(!response.ok)throw Error('DEM '+response.status);
  return new DataView(await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
}
export function unpackSamples(plane,labels){
  // Use the existing red-channel addressing. Alpha distinguishes a measured
  // zero from an absent sample and is never part of a displayed texture.
  const data=new Uint8ClampedArray(1096*820*4);
  const write=(p,v)=>{
    if(p>=1096*820)throw Error('DEM index');
    data[p*4]=v;data[p*4+3]=255;
  };
  const w=plane.getUint16(0,true),h=plane.getUint16(2,true);
  let start=4+2*(w+h);
  if(start+w*h!==plane.byteLength||labels.byteLength%5)throw Error('DEM length');
  for(let j=0;j<h;j++){
    const y=plane.getUint16(4+2*(w+j),true);
    for(let i=0;i<w;i++)write(1096*y+plane.getUint16(4+2*i,true),plane.getUint8(start++));
  }
  const n=labels.byteLength/5;
  for(let i=0,p=0;i<n;i++){
    p+=labels.getUint32(i*4,true);
    write(p,labels.getUint8(n*4+i));
  }
  return data;
}
async function illumination(){
  if(new URLSearchParams(location.search).get('quality')==='original')return image('3.jpeg');
  const pic=document.createElement('picture');
  for(const type of ['avif','webp']){
    const source=document.createElement('source');
    source.type='image/'+type;
    source.srcset='./assets18/light.'+type;
    pic.append(source);
  }
  const img=new Image();
  pic.append(img);
  try{
    img.src='./assets18/3.jpeg';
    await img.decode();
    return img;
  }catch{return image('3.jpeg')}
}
async function image(name){
  const img=new Image();
  await new Promise((resolve,reject)=>{
    img.onload=resolve;img.onerror=reject;
    img.src='./assets18/'+name;
  });
  return img;
}
export function localTerrain(tiles,frame,small){
  const spec=frame&&band(frame.fullW,small);
  let task;
  async function load(){
    const img=await image('local.webp');
    const c=document.createElement('canvas');
    c.width=img.naturalWidth;c.height=img.naturalHeight;
    const g=c.getContext('2d',{willReadFrequently:true});
    g.drawImage(img,0,0);
    const bytes=g.getImageData(0,0,c.width,c.height).data;
    if(tiles.localDEM)tiles.localDEM.set(bytes);
    else tiles.localDEM=bytes;
    tiles.fullDEM=true;
    return img;
  }
  tiles.ensureDEM=()=>task??=load().catch(err=>{task=null;throw err});
  if(spec){
    tiles.matches=b=>['x','y','w','h','segments','rows'].every(k=>b[k]===frame[k]);
  }
  async function initial(){
    if(spec)try{
      const [plane,labels]=await Promise.all([read(spec.id),read('labels')]);
      if(!tiles.fullDEM)tiles.localDEM=unpackSamples(plane,labels);
      performance.mark('atlas-height-band');
      return null;
    }catch{/* Missing or corrupt band: use the complete original grid. */}
    return tiles.ensureDEM();
  }
  tiles.local=[initial().catch(()=>null),illumination().catch(()=>null)];
}
