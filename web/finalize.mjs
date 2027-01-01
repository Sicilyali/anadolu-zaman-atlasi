import {readFileSync,writeFileSync,copyFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
// Next can hoist preload links before a page-level base element. The browser's
// speculative parser must see the base first on the static English route.
const en=readFileSync('out/en/index.html','utf8');
const base=en.match(/<base [^>]+>/)?.[0];
if(!base)throw Error('Missing English base');
writeFileSync('out/en/index.html',en.replace(base,'').replace('<head>','<head>'+base));
// Include the 1878 map before creating aliases and computing the cache key.
const link1878="<script>(()=>{function attach(){const b=document.getElementById(\"share\");if(!b)return false;if(!document.getElementById('status1878')){const a=document.createElement('a');a.href=new URL('Osmanli-1878-v6.html',document.baseURI).href;a.id='status1878';const sync=()=>a.textContent=document.documentElement.lang==='en'?'1878 · Ottoman administration (TR) ↗':'1878 · Osmanlı yönetimi ↗';sync();new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});a.target='_blank';a.rel='noopener';a.style.cssText='display:block;color:inherit;padding:12px 0';b.parentElement.after(a)}return true}const mo=new MutationObserver(()=>{if(attach())mo.disconnect()});if(!attach())mo.observe(document.body,{childList:true,subtree:true})})();</script>";
for(const entry of ['out/index.html','out/en/index.html']){
  const page=readFileSync(entry,'utf8');
  if(!page.includes('</body>'))throw Error('Missing body in '+entry);
  if(!page.includes("a.id='status1878'"))writeFileSync(entry,page.replace('</body>',()=>link1878+'</body>'));
}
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
