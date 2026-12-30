// This worker receives copies of the same coordinates and relief used by
// the main canvas. Only completed, full-resolution frames cross back.
import {ground,geography,landPath,path,worldPath,shoreline} from '../src/surface.js';
self.onmessage=({data})=>{
  const {width,height,style,land,rows,changes,images,dynasty}=data;
  let image;
  try{
    const surface=new OffscreenCanvas(width,height);
    const g=surface.getContext('2d',{alpha:false,willReadFrequently:true});
    const coast=landPath(style.box,land,style.S);
    const list=rows.map(({shape,...row})=>({...row,p:shape.world?worldPath(shape.world):path(shape.local)}));
    const book=Object.fromEntries(changes.map(([id,,,shape])=>[id,{p:path(shape.local)}]));
    ground(g,coast,style);
    if(data.opening){
      geography(g,style,list,[null,images[0],null,images[1]],list[dynasty],changes,book);
      shoreline(g,coast,style.S);
      image=surface.transferToImageBitmap();
      self.postMessage(image,[image]);
      return;
    }
    // Apply the complex coastline clip to the finished interior once.
    // Antialiasing at the shore is composited once instead of per polygon.
    const interior=new OffscreenCanvas(width,height);
    const paint=interior.getContext('2d',{alpha:false});
    paint.fillStyle=style.soil;
    paint.fillRect(0,0,width,height);
    paint.lineJoin="round";
    paint.setTransform(g.getTransform());
    geography(paint,style,list,[null,images[0],null,images[1]],list[dynasty],changes,book,null,null,images[2]);
    g.resetTransform();
    g.drawImage(interior,0,0);
    shoreline(g,coast,style.S);
    image=surface.transferToImageBitmap();
    self.postMessage(image,[image]);
  }catch{self.postMessage(null)}
  finally{for(const im of images)im.close()}
};
