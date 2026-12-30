// The V20.10 preview, its worker and comparison archive remain in place.
// Emit only a new map entry and its own modules. Compare the dependencies
// with a local copy of the existing deployment before staging anything.
import {readFileSync, writeFileSync, mkdirSync, existsSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';

const [base,dest]=process.argv.slice(2);
assert(base && dest,'node stage-coast.mjs <V20.10 export> <new empty directory>');
const read=f=>readFileSync(join('out',f));
for(const file of [
  'src/three.js','src/navigation.js','src/shade.js','src/geometry.js',
  'efes-sea.png','milet-sea.png','efes-bands.png','milet-bands.png','cores.geojson'
]) assert(read(file).equals(readFileSync(join(base,file))),file+' differs from V20.10');

const entry='atlas-20.11.html';
const html=read(entry).toString();
const main=read('src/map.js').toString();
assert(!html.includes('/_next/') && html.includes('./src/map.js?v=20.11'));
assert(main.includes('./early.js?v=20.11') && main.includes('./coast-history.js?v=20.11'));
const files=new Map([
  [entry,html.replaceAll('./src/early.js?', './src/early-2011.js?')
             .replaceAll('./src/map.js?', './src/map-2011.js?')],
  ['src/map-2011.js',main.replaceAll('./early.js?', './early-2011.js?')],
  ['src/early-2011.js',read('src/early.js')],
  ['src/coast-history.js',read('src/coast-history.js')],
  ['src/coast-history.css',read('src/coast-history.css')]
]);
for(const path of files.keys())assert(!existsSync(join(base,path)),path+' already exists');
mkdirSync(dest);
mkdirSync(join(dest,'src'));
for(const [path,content] of files)writeFileSync(join(dest,path),content,{flag:'wx'});
