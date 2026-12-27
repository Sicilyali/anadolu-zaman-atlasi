import {cpSync,mkdirSync,readdirSync,readFileSync,writeFileSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const to=join(root,'web/public');
rmSync(to,{recursive:true,force:true});mkdirSync(to);
for(const file of readdirSync(root)){
  if(['src','terrain','assets18','study.js','.nojekyll','METHODS.md','research.html'].includes(file)||/\.(bin|geojson|webp|png|jpg)$/.test(file))
    cpSync(join(root,file),join(to,file),{recursive:true});
}
// The preview gets its own service worker scope. Cache Next's immutable chunks too.
const worker=readFileSync(join(root,'sw.js'),'utf8').replace('prefix+"19.3"','prefix+"20.0"')
  .replace('const asset=u=>','const asset=u=>local(u).startsWith("_next/static/")||');
writeFileSync(join(to,'sw.js'),worker);
