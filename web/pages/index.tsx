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
  const extra=['v18','v19','access'].map(name=>readFileSync(resolve(process.cwd(),'../src/'+name+'.css'),'utf8'));
  return {props:{css:[css,...extra].join('\n'),controls}};
}
const root='https://sicilyali.github.io/anadolu-zaman-atlasi/';
const repo='https://github.com/Sicilyali/anadolu-zaman-atlasi';
export default function Atlas({css,controls,en=false}:ReturnType<typeof getStaticProps>['props'] & {en?:boolean}){
  const lang=en?'en':'tr',url=root+(en?'en/':'');
  const name=en?'Anatolia Through Time':'Anadolu Zaman Atlası';
  const title=name+(en?' | Interactive 3D historical atlas':' | Etkileşimli 3B tarih atlası');
  const description=en?'Explore selected periods of Anatolian history in 3D. Compare Ottoman borders from 1299 to 1922 and trace coastal change at Ephesus and Miletus.':'Anadolu tarihini 3B haritada keşfet. 1299–1922 Osmanlı sınırlarını karşılaştır, Efes ve Milet’te kıyıların nasıl değiştiğini kaynaklarıyla incele.';
  const creator={'@type':'Person',name:'Sicilyali',url:'https://github.com/Sicilyali'};
  const data={'@type':'Dataset','@id':url+'#data',name:en?'Historical geography of Anatolia':'Anadolu tarihî coğrafyası',creator,
    description,url:repo+'/blob/v20-next/METHODS.md',license:repo+'/blob/v20-next/THIRD_PARTY_NOTICES.md',
    spatialCoverage:{'@type':'Place',name:'Anatolia'},isBasedOn:['https://doi.org/10.1038/s41597-025-04516-9','https://doi.org/10.5281/zenodo.24258905']};
  const graph={'@context':'https://schema.org','@graph':[{'@type':'SoftwareApplication',name,creator,url,description,
    inLanguage:lang,operatingSystem:'Web',applicationCategory:'EducationalApplication',softwareVersion:'20.11',
    license:repo+'/blob/v20-next/LICENSE',image:root+'og.jpg',about:{'@id':data['@id']},
    offers:{'@type':'Offer',price:'0',priceCurrency:'TRY'}},data]};
  return <>
    <Head>
      {en&&<base href="../"/>}
      <meta name="atlas-version" content="20.11"/>
      <meta name="viewport" content="width=device-width,initial-scale=1"/>
      <title>{title}</title>
      <meta name="description" content={description}/>
      <link rel="canonical" href={url}/>
      {['tr','en','x-default'].map(l=><link key={l} rel="alternate" hrefLang={l} href={root+(l==='en'?'en/':'')}/>)}
      <meta property="og:type" content="website"/>
      <meta property="og:site_name" content={name}/>
      <meta property="og:title" content={title}/>
      <meta property="og:description" content={description}/>
      <meta property="og:url" content={url}/>
      <meta property="og:locale" content={en?'en_US':'tr_TR'}/>
      <meta property="og:locale:alternate" content={en?'tr_TR':'en_US'}/>
      <meta property="og:image" content={root+'og.jpg'}/>
      <meta property="og:image:width" content="1280"/>
      <meta property="og:image:height" content="640"/>
      <meta property="og:image:alt" content={name+' · 1453'}/>
      <meta name="twitter:card" content="summary_large_image"/>
      <meta name="twitter:title" content={title}/>
      <meta name="twitter:description" content={description}/>
      <meta name="twitter:image" content={root+'og.jpg'}/>
      <meta name="theme-color" content="#283735"/>
      <link rel="icon" href="./favicon.ico" sizes="32x32"/>
      <link rel="icon" type="image/svg+xml" href="./icon.svg"/>
      <link rel="apple-touch-icon" href="./apple-touch-icon.png"/>
      <link rel="manifest" href="./manifest.webmanifest"/>
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(graph)}}/>
      <link rel="modulepreload" href="./src/three.js?v=20.11"/>
      <link rel="preload" as="fetch" crossOrigin="anonymous" href="./assets18/region20.bin"/>
      <style dangerouslySetInnerHTML={{__html:css}}/>
    </Head>
    <script type="module" async src="./src/early.js?v=20.11"/>
    <h1 className="reader">{name}</h1>
    <div className="reader" id="announce" role="status" aria-live="polite" aria-atomic="true"/>
    <noscript><p>{description}</p><a href={repo+'/blob/v20-next/METHODS.md'}>{en?'Sources':'Kaynaklar'}</a></noscript>
    <canvas id="scene" aria-label={name}/><canvas id="labels"/><div id="state" role="status">{en?'Loading terrain…':'Arazi yükleniyor…'}</div>
    <div style={{display:'contents'}} dangerouslySetInnerHTML={{__html:controls}}/>
    <script type="module" src="./src/map.js?v=20.11"/>
  </>;
}
