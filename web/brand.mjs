import {writeFileSync,readFileSync,existsSync,copyFileSync} from 'node:fs';
import sharp from 'sharp';
const root='https://sicilyali.github.io/anadolu-zaman-atlasi/';
const write=(name,b)=>writeFileSync('public/'+name,b);
const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" fill="#283735" rx="10"/><path d="M5 30 24 8 43 30 24 39Z M10 24 24 32 38 24 M15 19 24 25 33 19 M24 8V25" fill="none" stroke="#ffddac" stroke-width="2.4" stroke-linejoin="round"/></svg>';
write('icon.svg',svg);
for(const size of [32,180,192,512]){
  const png=await sharp(Buffer.from(svg),{density:960}).resize(size).png().toBuffer();
  if(size!==32)write(size===180?'apple-touch-icon.png':'icon-'+size+'.png',png);
  else{
    const head=Buffer.from('00000100010020200000010020000000000016000000','hex');
    head.writeUInt32LE(png.length,14);
    write('favicon.ico',Buffer.concat([head,png]));
  }
}
write('manifest.webmanifest',JSON.stringify({name:'Anadolu Zaman Atlası',short_name:'Anadolu',start_url:'./',scope:'./',display:'standalone',theme_color:'#283735',background_color:'#faf9f5',icons:[192,512].map(n=>({src:'icon-'+n+'.png',type:'image/png',sizes:n+'x'+n}))}));
write('robots.txt','User-agent: *\nAllow: /\nSitemap: '+root+'sitemap.xml\n');
write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+['','en/'].map(s=>'<url><loc>'+root+s+'</loc></url>').join('')+'</urlset>');
for(const f of ['kapak.webp','og.jpg','mobile.png','THIRD_PARTY_NOTICES.md','LICENSE','CITATION.cff'])if(existsSync('../'+f))copyFileSync('../'+f,'public/'+f);
// Only relief shading is photographic. Never recompress height samples or evidence.
const src=readFileSync('public/assets18/3.jpeg');
for(const [ext,quality] of [['avif',91],['webp',94]]){
  const result=await sharp(src)[ext]({quality,effort:4}).toBuffer();
  if(result.length>=src.length)throw Error('No savings for '+ext);
  write('assets18/light.'+ext,result);
}
