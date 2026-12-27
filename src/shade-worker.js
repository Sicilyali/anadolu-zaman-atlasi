import {feather} from "./terrain.js?v=19.1";
self.onmessage=({data:{bitmap,kind,style}})=>{
  const rendered=feather(bitmap,kind,style).transferToImageBitmap();
  bitmap.close();
  self.postMessage(rendered,[rendered]);
};
