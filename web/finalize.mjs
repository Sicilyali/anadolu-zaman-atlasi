import {readFileSync,writeFileSync,copyFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
// Next can hoist preload links before a page-level base element. The browser's
// speculative parser must see the base first on the static English route.
const en=readFileSync('out/en/index.html','utf8');
const base=en.match(/<base [^>]+>/)?.[0];
if(!base)throw Error('Missing English base');
writeFileSync('out/en/index.html',en.replace(base,'').replace('<head>','<head>'+base));
const html=readFileSync('out/index.html','utf8');
const version=html.match(/name="atlas-version" content="([\d.]+)"/)[1];
for(const v of ['20.9','20.10',version])copyFileSync('out/index.html','out/atlas-'+v+'.html');
const files=['./','en/','icon.svg','manifest.webmanifest',...['early','three','map','navigation'].map(n=>'src/'+n+'.js?v='+version)];
const hash=createHash('sha256');
for(const path of files)hash.update(readFileSync('out/'+(path.endsWith('/')?path+'index.html':path.split('?')[0])));
const id=version+'-'+hash.digest('hex').slice(0,12);
const script=readFileSync('../sw.js','utf8')
  .replace('prefix+"20.11-dev"','prefix+'+JSON.stringify(id))
  .replace('["./","icon.svg"]',JSON.stringify(files));
writeFileSync('out/sw.js',script);
writeFileSync('out/precache.json',JSON.stringify({id,files}));
