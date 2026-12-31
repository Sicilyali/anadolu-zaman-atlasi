// Expand cached two-channel cells off-thread while navigating.
self.onmessage=({data:{id,w,h,cells}})=>{
  try{
    const image=new ImageData(w,h),dem=new Uint8Array(w*h);
    for(let i=0;i<dem.length;i++){
      dem[i]=cells[2*i];
      const v=cells[2*i+1],p=4*i;
      image.data[p]=image.data[p+1]=image.data[p+2]=v;
      image.data[p+3]=255;
    }
    self.postMessage({id,image,dem},[image.data.buffer,dem.buffer]);
  }catch{self.postMessage({id})}
};
