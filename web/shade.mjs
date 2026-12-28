// Decode the two original channels on the worker. Return the unmodified
// samples for the IndexedDB cache as well as the tile for the map.
async function decode(w,h,encoded){
  const c=new OffscreenCanvas(w,h),g=c.getContext('2d',{willReadFrequently:true});
  const cells=new Uint8Array(w*h*2);
  for(const [j,blob] of encoded.entries()){
    const img=await createImageBitmap(blob);
    try{
      if(img.width!==w||img.height!==h)throw Error('tile size');
      g.drawImage(img,0,0);
    }finally{img.close()}
    const data=g.getImageData(0,0,w,h).data;
    for(let i=0;i<w*h;i++)cells[2*i+j]=data[4*i];
  }
  return cells;
}
self.onmessage=async({data:{id,w,h,cells,encoded}})=>{
  try{
    if(encoded)cells=await decode(w,h,encoded);
    const canvas=new OffscreenCanvas(w,h),ctx=canvas.getContext('2d');
    const pixels=ctx.createImageData(w,h),dem=new Uint8Array(w*h);
    for(let i=0;i<dem.length;i++){
      dem[i]=cells[2*i];
      const v=cells[2*i+1],p=4*i;
      pixels.data[p]=pixels.data[p+1]=pixels.data[p+2]=v;
      pixels.data[p+3]=255;
    }
    ctx.putImageData(pixels,0,0);
    const image=canvas.transferToImageBitmap();
    self.postMessage({id,image,dem,cells},[image,dem.buffer,cells.buffer]);
  }catch{self.postMessage({id})}
};
