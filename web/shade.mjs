// Prepare the relief texture off the UI thread during navigation.
self.onmessage=({data:{id,w,h,cells}})=>{
  try{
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
    self.postMessage({id,image,dem},[image,dem.buffer]);
  }catch{self.postMessage({id})}
};
