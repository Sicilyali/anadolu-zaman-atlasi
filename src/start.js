// Start decompression in parallel with downloading the renderer and study tools.
// Both module references share this one promise, including any network error.
import {loadAtlas} from "./assets.js?v=19";
export const atlasData=loadAtlas();
atlasData.catch(()=>{}); // atlas.js handles and displays errors after module linking.
