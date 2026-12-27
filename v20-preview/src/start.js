// Start decompression in parallel with downloading the renderer and study tools.
// Both module references share this one promise, including any network error.
import {loadAtlas,loadWorld} from "./assets.js?v=19.3";
export {loadWorld};
const q=new URLSearchParams(location.search);
const quick=(!q.has("y")||q.get("y")==="1453")&&!q.has("p")&&!q.has("story");
export const atlasData=loadAtlas(quick);
export const partial=quick;
atlasData.catch(()=>{}); // atlas.js handles and displays errors after module linking.
