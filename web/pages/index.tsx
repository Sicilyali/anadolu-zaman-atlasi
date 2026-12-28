import Head from 'next/head';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';

// Next builds the map at compile time. Only the native Three.js runtime owns
// the mutable map DOM. No second React renderer or iframe on this route.
export const config={unstable_runtimeJS:false};
export function getStaticProps(){
  const html=readFileSync(resolve(process.cwd(),'../index.html'),'utf8');
  const css=Array.from(html.matchAll(/<style>([\s\S]*?)<\/style>/g),m=>m[1]).join('\n');
  const controls=html.slice(html.indexOf('<div id=divider'),html.indexOf('<script type=module src='));
  if(!css.includes("#sheet")||!controls.endsWith('</dialog>\n')||!css||controls.includes('<script'))throw new Error('Check map template');
  return {props:{css,controls}};
}
export default function Atlas({css,controls}:ReturnType<typeof getStaticProps>['props']){
  return <>
    <Head>
      <meta name="atlas-version" content="20.7"/>
      <meta name="viewport" content="width=device-width,initial-scale=1"/>
      <title>Anadolu Zaman Atlası · V20.7 | Anatolia Through Time</title>
      {['src/early.js?v=20.7','src/three.js','src/map.js?v=20.7'].map(x=><link key={x} rel="modulepreload" href={'./'+x}/>)}
      {['local.webp','3.jpeg'].map(x=><link key={x} rel="preload" as="image" href={'./assets18/'+x}/>)}
      {['region20'].map(x=><link key={x} rel="preload" as="fetch" crossOrigin="anonymous" href={'./assets18/'+x+'.bin'}/>)}
      <style dangerouslySetInnerHTML={{__html:css}}/>
      <link rel="stylesheet" href="./src/v18.css?v=19"/>
      <link rel="stylesheet" href="./src/v19.css?v=19"/>
    </Head>
    <script type="module" async src="./src/early.js?v=20.7"/>
    <canvas id="scene"/><canvas id="labels"/><div id="state" role="status">Arazi yükleniyor…</div>
    <div style={{display:'contents'}} dangerouslySetInnerHTML={{__html:controls}}/>
    <script type="module" src="./src/map.js?v=20.7"/>
  </>;
}
