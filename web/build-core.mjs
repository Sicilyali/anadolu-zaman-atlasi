import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {build} from 'esbuild';

// Split the pinned upstream bundle at its shader library. Do not assume a
// new upstream release has the same module boundaries or exported names.
export async function buildCore(file,settings){
  const source=readFileSync(file,'utf8');
  if(createHash('sha256').update(source).digest('hex')!=='fdcb60a6cf2ee6843f3cbfe149b91c2d0d1c4d0fdfb699984d6acebd0db44300')throw Error('Review Three.js r186 core split');
  const core=source.slice(0,source.indexOf('var ch=`#ifdef USE_ALPHAHASH'))+
    source.slice(source.lastIndexOf('export{')).replace(',wo as WebGLRenderer','');
  await build({...settings,outfile:file,stdin:{resolveDir:process.cwd(),
    contents:'export * from "atlas-core";export {WebGLRenderer} from "./atlas-renderer.mjs"'},
    plugins:[{name:'three-core',setup(ctx){
      ctx.onResolve({filter:/^atlas-core$/},()=>({path:'core',namespace:'three'}));
      ctx.onLoad({filter:/.*/,namespace:'three'},()=>({contents:core}));
    }}]});
}
