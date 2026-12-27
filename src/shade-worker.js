import {feather} from "./terrain.js?v=19.2";
self.onmessage=({data:{bitmap,kind,style}})=>{
  const rendered=feather(bitmap,kind,style).transferToImageBitmap();
  bitmap.close();
  self.postMessage(rendered,[rendered]);
};
