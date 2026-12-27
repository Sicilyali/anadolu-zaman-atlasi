// node scripts/check_pack.mjs /path/to/original/atlas-data.txt
import {readFile} from 'node:fs/promises';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
globalThis.fetch=async url=>new Response(await readFile(url));
const {loadAtlas}=await import('data:text/javascript;base64,'+(await readFile('src/assets.js')).toString('base64'));
const current=await loadAtlas(),original={};
let source=(await readFile(process.argv[2],'utf8')).split('const PHYSICAL=')[1].split('</script>')[0];
for(const key of ['IMAGES','DATA','EXTRA','CITYTEXT','GLOBAL']){
 const marker=','+key+'=',pos=source.lastIndexOf(marker);
 original[key]=JSON.parse(source.slice(pos+marker.length));
 source=source.slice(0,pos);
}
original.PHYSICAL=JSON.parse(source);
const unzip=v=>JSON.parse(gunzipSync(Buffer.from(v,'base64')));
for(const [i,src] of original.IMAGES.entries())
 assert.deepEqual(await readFile(current.IMAGES[i]),Buffer.from(src.split(',')[1],'base64'));
for(const k of ['PHYSICAL','DATA','CITYTEXT'])assert.deepEqual(current[k],original[k]);
for(const k of Object.keys(original.EXTRA[1]))original.EXTRA[1][k]=unzip(original.EXTRA[1][k]);
assert.deepEqual(current.EXTRA,original.EXTRA);
let i=0;
for(const block of original.GLOBAL)for(const row of unzip(block)){
 const actual=current.GLOBAL[i++];
 assert.deepEqual(actual.slice(0,9),row.slice(0,9));
 assert.deepEqual(actual[9].map(a=>Array.from(a)),row[9]);
}
assert.equal(i,current.GLOBAL.length);
console.log(i,'world records and',Object.keys(original.EXTRA[1]).length,'PA entries, all base fields and images match.');
