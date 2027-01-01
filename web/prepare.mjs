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
  if(['src','terrain','assets18','study.js','.nojekyll','METHODS.md','V19.md','research.html','Osmanli-1878-v6.html','Kaynaklar-1878.csv'].includes(file)||/\.(bin|geojson|webp|png|jpg)$/.test(file))
    cpSync(join(root,file),join(to,file),{recursive:true});
}
cpSync(join(root,'sw.js'),join(to,'sw.js'));
import {build} from 'esbuild';
import {pack} from './pack.mjs';
for(const name of ['base','pa'])pack(join(to,'assets18'),name);
const version=await buildTiles(join(to,'assets18'));
await buildBands(join(to,'assets18'));
const digest=createHash('sha256').update(version).update('20.11');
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
      ctx.onResolve({filter:/^\.\/coast-history\.js\?/},({path})=>({path,external:true}));
      ctx.onResolve({filter:/^\.\/three\.js$/},()=>({path:'./three.js?v=20.11',external:true}));
      ctx.onResolve({filter:/^\.\/start\.js\?/},()=>({path:'./early.js?v=20.11',external:true}));
    }
  }]});
await import('./brand.mjs');

// Export dependencies stay off the interactive startup path.
await build({entryPoints:['gis.mjs'],outfile:join(to,'src/gis.js'),bundle:true,format:'esm',minify:true,legalComments:'inline',external:['./geopackage.js'],loader:{'.ttf':'base64'}});
for(const dep of ['fflate','jspdf','dejavu-fonts-ttf']){
  cpSync('node_modules/'+dep+'/LICENSE',join(to,'src/'+dep+'-LICENSE.txt'));
}
await build({entryPoints:['geopackage.mjs'],outfile:join(to,'src/geopackage.js'),bundle:true,format:'esm',minify:true,legalComments:'inline',external:['node:*','fs','path','crypto','module','url']});
cpSync('node_modules/sql.js/LICENSE',join(to,'src/sql.js-LICENSE.txt'));
await build({entryPoints:['areas.mjs'],outfile:join(to,'src/areas.js'),bundle:true,format:'esm',minify:true,legalComments:'inline'});
