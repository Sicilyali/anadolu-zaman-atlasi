// Run after npm run build: node check-data.mjs out
import {readFileSync} from 'node:fs';
import {deepStrictEqual,strictEqual} from 'node:assert';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {loadAtlas} from '../src/assets.js';

const root=resolve(process.argv[2]||'out');
let fail=false;
globalThis.fetch=async url=>{
  if(fail&&url.endsWith('/epochs20.bin'))return new Response(null,{status:503});
  return new Response(readFileSync(resolve(root,url)));
};
const entry=pathToFileURL(resolve(root,'src/early.js'));
for(const y of [1453,1878]){
  globalThis.location={search:'?y='+y};
  const mod=await import(entry.href+'?y='+y);
  const data=await mod.atlasData;
  const expected=await loadAtlas(y===1453);
  if(y===1453){
    const epochs=data.DATA[0][1].slice();
    const raw=epochs.map(e=>e[3]);
    strictEqual(raw.at(-1).length,0);
    deepStrictEqual(raw[18],expected.DATA[0][1][18][3]);
    // Exercise retry and the reference identity relied on by atlas.js.
    fail=true;
    await mod.loadWorld().then(()=>{throw Error('expected failed epoch request')},err=>strictEqual(err.message,'epochs 503'));
    strictEqual(raw.at(-1).length,0);
    fail=false;
    const world=await mod.loadWorld();
    for(const [i,rows] of raw.entries())strictEqual(rows,epochs[i][3]);
    deepStrictEqual(world,(await loadAtlas(false)).GLOBAL);
  }
  deepStrictEqual(data,expected);
  console.log(y,'complete data matched');
}
