import {expandWorld} from '../src/assets.js';
// Rehydrate the shared rings once. Transfer each backing store exactly once.
self.onmessage=({data})=>{
  const parsed=JSON.parse(new TextDecoder().decode(data));
  const rows=expandWorld(parsed);
  self.postMessage(rows,parsed[1].map(r=>r.buffer));
};
