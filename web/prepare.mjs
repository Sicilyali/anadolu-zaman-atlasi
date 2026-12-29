import {buildBands} from './build-bands.mjs';
import {buildCore} from './build-core.mjs';
import {createHash} from 'node:crypto';
import {buildTiles} from './build-tiles.mjs';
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
const worker=readFileSync(join(root,'sw.js'),'utf8').replace('prefix+"19.3"','prefix+"20.10"')
  .replace('["","index.html"].includes(local(url.origin+url.pathname))', '["","index.html","atlas-20.10.html"].includes(local(url.origin+url.pathname))')
  .replace("world|base|pa","world|startpa20|region20|zones20|outer20|opening20|epochs20|pa20")
  .replace('const asset=u=>','const asset=u=>local(u).startsWith("_next/static/")||');
writeFileSync(join(to,'sw.js'),worker);

import {build} from 'esbuild';
import {pack} from './pack.mjs';
for(const name of ['base','pa'])pack(join(to,'assets18'),name);
const version=await buildTiles(join(to,'assets18'));
await buildBands(join(to,'assets18'));
const digest=createHash('sha256').update(version).update('20.10');
for(const file of ['assets18/local.webp','assets18/3.jpeg','assets18/region20.bin','assets18/startpa20.bin','assets18/world1453.bin','study.js',...readdirSync(join(to,'src')).sort().map(f=>'src/'+f)])
  digest.update(readFileSync(join(to,file)));
const settings={define:{TEXTURE_VERSION:JSON.stringify(digest.digest('hex')),TILE_VERSION:JSON.stringify(version)},bundle:true,minify:true,format:'esm',target:'es2022',legalComments:'inline'};
await build({...settings,entryPoints:['navigation.mjs'],outfile:join(to,'src/navigation.js')});
await buildCore(join(to,'src/three.js'),settings);
await build({...settings,entryPoints:['shade.mjs'],outfile:join(to,'src/shade.js')});
await build({...settings,entryPoints:['geometry.mjs'],outfile:join(to,'src/geometry.js')});
await build({...settings,entryPoints:['fast-start.mjs'],outfile:join(to,'src/early.js')});
await build({...settings,entryPoints:['../src/atlas.js'],outfile:join(to,'src/map.js'),
  plugins:[{
    name:'shared-atlas-data',
    setup(ctx){
      ctx.onResolve({filter:/^\.\/three\.js$/},()=>({path:'./three.js?v=20.10',external:true}));
      ctx.onResolve({filter:/^\.\/start\.js\?/},()=>({path:'./early.js?v=20.10',external:true}));
    }
  }]});
