import Head from 'next/head';
import {useEffect,useRef,useState} from 'react';

const path=process.env.NEXT_PUBLIC_PATH || '';
// The old preview worker can serve its saved index for any query string.
// This path contains the identical HTML and bypasses that navigation cache.
const urls=[process.env.NEXT_PUBLIC_ARCHIVE || '/anadolu-zaman-atlasi/v20-preview/v19.3/',path+'/atlas-20.11.html'];
const versions=['V19.3','V20.11'];
const order=[0,1,1,0,0,1];
const target=800;
type Sample={ms:number,webgl:boolean};
type Failure='stale'|'interrupted'|'timeout'|'missing';
function median(xs:Sample[]){
  return xs.length===3?xs.map(x=>x.ms).sort((a,b)=>a-b)[1]:null;
}

export default function Compare(){
  const [en,setEn]=useState(false);
  const [round,setRound]=useState(-1),[error,setError]=useState<Failure|null>(null);
  const [size,setSize]=useState(''),[copied,setCopied]=useState(false);
  const [samples,setSamples]=useState<Sample[][]>([[],[]]);
  const holder=useRef<HTMLDivElement>(null);
  const cancel=useRef<null|(()=>void)>(null);
  const running=round>=0;
  useEffect(()=>()=>cancel.current?.(),[]);
  const t=(tr:string,eng:string)=>en?eng:tr;
  const link=(id:number)=>urls[id]+'?lab=1&lang='+(en?'en':'tr')+'&y=1453&style=A'+(id?'&v=20.11':'');
  const fmt=(n?:number|null)=>n==null?'—':n+' ms';
  const count=(xs:Sample[])=>xs.filter(x=>x.ms<target).length;
  const [live,preview]=samples.map(median);
  const complete=live!==null&&preview!==null&&!running&&!error;
  const delta=live!==null&&preview!==null?preview-live:0;
  const valid3d=samples.every(xs=>xs.every(x=>x.webgl));
  const change=delta===0?t('Aynı süre','Equal time'):
    Math.abs(delta)+' ms ('+(100*Math.abs(delta)/(live||1)).toLocaleString(en?'en':'tr',{maximumFractionDigits:1})+'%) '+
    (delta<0?t('daha kısa','shorter'):t('daha uzun','longer'));
  function measure(id:number):Promise<Sample>{
    return new Promise((resolve,reject)=>{
      const frame=document.createElement('iframe');
      frame.title=versions[id];
      frame.tabIndex=-1;
      const start=performance.now();
      const timer=setTimeout(()=>finish('timeout'),45000);
      let ended=false,raf=0;
      const invalid=()=>finish('interrupted');
      function finish(value:Sample|Failure){
        if(ended)return;
        ended=true;
        clearTimeout(timer);
        cancelAnimationFrame(raf);
        cancel.current=null;
        document.removeEventListener('visibilitychange',invalid);
        window.removeEventListener('resize',invalid);
        frame.onload=null;
        frame.remove();
        if(typeof value==='string')reject(value);else resolve(value);
      }
      cancel.current=invalid;
      document.addEventListener('visibilitychange',invalid);
      window.addEventListener('resize',invalid);
      frame.onload=()=>{
        const doc=frame.contentDocument;
        const canvas=doc?.querySelector<HTMLCanvasElement>('#scene');
        if(!doc||!canvas)return finish('missing');
        if(id===1?!doc.querySelector('meta[name="atlas-version"][content="20.11"]'):
          !doc.querySelector('script[src$="atlas.js?v=19.3"]'))return finish('stale');
        function check(){
          if(ended)return;
          if(doc?.getElementById('state'))raf=requestAnimationFrame(check);
          else raf=requestAnimationFrame(()=>{raf=requestAnimationFrame(()=>{
            const ms=Math.round(performance.now()-start);
            const gl=canvas?.getContext('webgl2');
            finish({ms,webgl:!!gl&&!gl.isContextLost()});
          })});
        }
        check();
      };
      frame.src=link(id);
      holder.current!.replaceChildren(frame);
    });
  }
  async function run(){
    if(running||cancel.current)return;
    setSize(window.innerWidth+' × '+window.innerHeight+' px');
    setCopied(false);setManual(false);setSamples([[],[]]);setError(null);
    try{
      for(const [i,id] of order.entries()){
        setRound(i);
        const sample=await measure(id);
        setSamples(old=>old.map((list,n)=>n===id?[...list,sample]:list));
      }
    }catch(e){setError(typeof e==='string'?e as Failure:'missing')}
    finally{setRound(-1)}
  }
  const label=t('1453 · A tasarımı','1453 · Style A');
  const summary=[label+' · '+size,...samples.map((xs,i)=>versions[i]+' · '+
    xs.map(x=>x.ms).join(' / ')+' ms · '+t('Ortanca','Median')+' '+fmt(median(xs))+
    ' · < 800 ms '+count(xs)+'/3 · '+(xs.every(x=>x.webgl)?'WebGL2':t('3B doğrulanamadı','3D unverified')))].join('\n');
  const [manual,setManual]=useState(false);
  async function copy(){
    try{await navigator.clipboard.writeText(summary);setCopied(true)}
    catch{setManual(true)}
  }
  return <main lang={en?'en':'tr'}>
    <Head><meta name="robots" content="noindex,follow"/><title>V19.3 / V20.11 · {t('Atlas hız karşılaştırması','Atlas speed comparison')}</title></Head>
    <header><b><svg aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M3 8l9-4 8 4 9-4v20l-9 4-8-4-9 4zM12 4v20m8-16v20"/>
      <path d="M3 20l4-5 5 3 8-6 4 4 5-3"/>
    </svg>ANATOLIA THROUGH TIME</b><button disabled={running} onClick={()=>setEn(!en)}>{en?'TR':'EN'}</button></header>
    <h1>{t('Harita ne kadar hızlı açılıyor?','How fast does the map open?')}</h1>
    <p className="intro">{label} · {size||t('Aynı ekran boyutu','Same viewport')} · {t('Hedef','Target')} &lt; 800 ms</p>
    <section>{versions.map((v,i)=><article key={v} data-active={running&&order[round]===i}>
      <h2>{v} <em>{i?(path.endsWith('/v20-preview')?t('Önizleme','Preview'):t('Canlı','Live')):t('Arşiv','Archive')}</em></h2>
      <p className="metric">{t('Ortanca','Median')}</p>
      <strong>{fmt(median(samples[i]))}</strong>
      <ol>{[0,1,2].map(j=><li key={j}>
        <span>{j===0?t('İlk tur','First run'):t(j+'. tekrar','Repeat '+j)}</span>
        <b>{fmt(samples[i][j]?.ms)}</b>
      </li>)}</ol>
      <small>{t('800 ms altı','Under 800 ms')} <b>{samples[i].length===3?count(samples[i])+'/3':'—'}</b></small>
      <a href={link(i)}>{t('Haritayı aç','Open map')} <span aria-hidden="true">→</span></a>
    </article>)}</section>
    {running&&<div className="track"><div style={{width:(100*round/6)+'%'}}/></div>}
    <div className="actions"><button className="run" disabled={running} onClick={run} aria-live="polite">{running?versions[order[round]]+' · '+t('Ölçülüyor','Measuring')+' '+(round+1)+' / 6':complete?t('Tekrar ölç','Run again'):t('Karşılaştırmayı başlat','Start comparison')}</button>
      {running&&<button onClick={()=>cancel.current?.()}>{t('Durdur','Stop')}</button>}
      {complete&&<button onClick={copy}>{copied?t('Kopyalandı','Copied'):t('Sonuçları kopyala','Copy results')}</button>}</div>
    {complete&&<p className="note" role="status">{valid3d?<b>V20.11 · {change}</b>:t('Bazı turlarda 3B çizim doğrulanamadı. Sonuçları 3B hız karşılaştırması olarak kullanmayın.','Some runs did not confirm 3D rendering. Do not use these results as a 3D comparison.')}</p>}
    {complete&&manual&&<textarea readOnly rows={4} onFocus={e=>e.currentTarget.select()} aria-label={t('Sonuçlar','Results')} value={summary}/>}
    {error&&<p className="note" role="alert">{error==='stale'?t('Sürüm eşleşmedi. Atlas sekmelerini kapatıp yeniden deneyin.','Version mismatch. Close atlas tabs and try again.'):error==='interrupted'?t('Test durdu. Sekmeyi açık tutup ekran boyutunu değiştirmeden yeniden deneyin.','Test stopped. Keep the tab active and its size unchanged, then retry.'):t('Harita yüklenemedi. Bağlantınızı kontrol edip tekrar deneyin.','The map failed to load. Check your connection and retry.')}</p>}
    <p>{t('İki sürüm sırayla üçer kez açılır. Sekmeyi açık tutun ve ekranı döndürmeyin. İlk turda da tarayıcı önbelleği kullanılabilir.','Each version opens three times. Keep this tab active and orientation fixed. Even the first run can use cached data.')}</p>
    <details><summary>{t('Süre nasıl ölçülüyor?','How is timing measured?')}</summary>
      <p>{t('Süre, sayfa açılmaya başladığında başlar. Sayfa yüklendikten ve yükleme göstergesi kaybolduktan iki ekran karesi sonra durur. Üç sürenin ortadaki değeri karşılaştırılır. Ek katmanlar daha sonra yüklenebilir.','Timing starts at navigation and stops two frames after the page loads and the loading indicator disappears. Medians are compared. Optional layers may load later.')}</p>
      <p>{t('Test mevcut internet bağlantınızı kullanır. 20 Mbps hız sınırı uygulanmaz. Sonuçlar bu cihazda kalır.','The test uses your current connection without a 20 Mbps limit. Results stay on this device.')}</p>
    </details>
    <div className="viewport" aria-hidden="true" ref={holder}/>
    <style jsx global>{`
      *{box-sizing:border-box}
      body{margin:0;background:#f5f3eb;color:#233e39;font:16px system-ui,sans-serif}
      main{width:min(720px,93%);margin:clamp(12px,4vh,48px) auto;padding:0 0 20px}
      header,header b,section,.actions,li,small,h2{display:flex;align-items:center;justify-content:space-between;gap:8px}
      header{letter-spacing:1.8px;font-size:11px;border-bottom:1px solid #c6d0c9;padding-bottom:12px}svg{width:25px;height:25px}
      h1{font:normal clamp(32px,5vw,48px)/1.05 Georgia,serif;letter-spacing:-.03em;margin:24px 0 10px}
      p,summary,textarea{font-size:14px;line-height:1.55;color:#50625c}
      .intro{margin:0;font-size:clamp(12px,2.7vw,15px)}
      section{margin:20px 0 14px;align-items:stretch;gap:clamp(8px,2vw,18px)}
      article{--accent:#2b6359;flex:1;min-width:0;background:#fffef9;border:1px solid #d4d9cf;border-top:4px solid var(--accent);border-radius:10px;padding:clamp(11px,3vw,24px);font-variant-numeric:tabular-nums}
      article+article{--accent:#9c4b2b}article[data-active=true]{box-shadow:0 0 0 2px var(--accent)}
      h2{flex-wrap:wrap;margin:0;color:var(--accent);font-size:clamp(15px,3vw,19px);gap:4px}
      em{font:500 clamp(11px,2.8vw,14px) system-ui}
      .metric{margin:17px 0 0;font-size:13px}
      strong{font:clamp(23px,5.5vw,40px)/1.3 Georgia,serif;white-space:nowrap}
      ol{list-style:none;margin:12px 0 0;padding:8px 0;border-block:1px solid #dfdfd5}
      li,small{padding:4px 0;font-size:clamp(12px,2.9vw,14px);color:#526660;gap:3px;flex-wrap:wrap}
      li b,small b{color:#253d38}small{margin:6px 0 0}
      a{display:block;color:var(--accent);padding:14px 0 4px;font-size:14px;text-underline-offset:3px}
      button,summary{cursor:pointer;font-family:inherit}button{border-radius:8px;padding:10px 14px;border:1px solid #bac8be;background:transparent;color:inherit;font-weight:600;min-height:42px}
      .run{background:#234b42;color:white;flex:1;font-size:15px;padding:16px 8px}button:disabled{cursor:wait}
      .track{background:#d8dfd7;height:4px;margin:18px 0 10px}.track div{height:100%;background:#397465}
      .note{padding:11px 14px;background:#e3eade;border-radius:6px;color:#214339}.note[role=alert]{background:#f2e5d5;color:#743915}
      summary{font-weight:600;color:#234b42}textarea{width:100%}
      .viewport{position:fixed;inset:0;pointer-events:none;opacity:.001;overflow:hidden}.viewport iframe{width:100%;height:100%;border:0}
      @media(max-width:460px){.actions button{font-size:13px;padding:14px 9px}header{font-size:10px;letter-spacing:1.2px}h1{margin-top:18px}p,summary{font-size:13px}}
    `}</style>
  </main>;
}
