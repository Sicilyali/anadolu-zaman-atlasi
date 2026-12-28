import Head from 'next/head';
import {useRef,useState} from 'react';

const path=process.env.NEXT_PUBLIC_PATH || '';
const urls=['/anadolu-zaman-atlasi/',path+'/'];
const versions=['V19.3','V20.2'];
function median(values:number[]){
  const a=[...values].sort((x,y)=>x-y);
  return a.length===3?a[1]+' ms':'—';
}

export default function Compare(){
  const [en,setEn]=useState(false),[running,setRunning]=useState(false);
  const [round,setRound]=useState(-1),[error,setError]=useState(false);
  const [size,setSize]=useState('');
  const [stale,setStale]=useState(false);
  const [samples,setSamples]=useState<number[][]>([[],[]]);
  const holder=useRef<HTMLDivElement>(null);
  const t=(tr:string,eng:string)=>en?eng:tr;
  const link=(id:number)=>urls[id]+'?lab=1&lang='+(en?'en':'tr')+'&y=1453&style=A'+(id?'&v=20.2':'');
  const order=[0,1,1,0,0,1];
  function measure(id:number):Promise<number>{
    return new Promise((resolve,reject)=>{
      const frame=document.createElement('iframe');
      frame.title=versions[id];
      frame.tabIndex=-1;
      const start=performance.now();
      const timer=setTimeout(()=>finish(),45000);
      let ended=false;
      const invalid=()=>finish();
      function finish(ms?:number){
        if(ended)return;
        ended=true;
        clearTimeout(timer);
        document.removeEventListener('visibilitychange',invalid);
        window.removeEventListener('resize',invalid);
        frame.remove();
        if(ms)resolve(ms);else reject(new Error('Interrupted'));
      }
      document.addEventListener('visibilitychange',invalid);
      window.addEventListener('resize',invalid);
      frame.onload=()=>{
        const doc=frame.contentDocument;
        if(!doc?.getElementById('scene'))return finish();
        if(id===1 && !doc.querySelector('meta[name="atlas-version"][content="20.2"]')){
          setStale(true);
          return finish();
        }
        function check(){
          if(ended)return;
          if(doc?.getElementById('state'))requestAnimationFrame(check);
          else requestAnimationFrame(()=>requestAnimationFrame(()=>finish(Math.round(performance.now()-start))));
        }
        check();
      };
      frame.src=link(id);
      holder.current!.replaceChildren(frame);
    });
  }
  async function run(){
    setSize(window.innerWidth+' × '+window.innerHeight+' px');
    setStale(false);
    setSamples([[],[]]);setError(false);setRunning(true);
    try{
      for(const [i,id] of order.entries()){
        setRound(i);
        const ms=await measure(id);
        setSamples(old=>old.map((list,n)=>n===id?[...list,ms]:list));
      }
    }catch{setError(true)}
    finally{setRunning(false);setRound(-1)}
  }
  const [live,preview]=samples.map(a=>parseInt(median(a),10));
  const delta=preview-live;
  return <main lang={en?'en':'tr'}>
    <Head><title>V19.3 / V20.2 · {t('Atlas hız karşılaştırması','Atlas speed comparison')}</title></Head>
    <header><b>ANATOLIA THROUGH TIME</b><button disabled={running} onClick={()=>setEn(!en)}>{en?'TR':'EN'}</button></header>
    <h1>{t('Harita ne kadar hızlı açılıyor?','How fast does the map open?')}</h1>
    <p>{t('1453 yılı · A tasarımı · Aynı ekran boyutu','Year 1453 · Style A · Same viewport')}{size && ' · '+size}</p>
    <section>{versions.map((v,i)=><article key={v}>
      <strong>{v} · {i?t('Önizleme','Preview'):t('Canlı','Live')}</strong>
      <span>{median(samples[i])}</span>
      <small>{samples[i].length?samples[i].join(' / ')+' ms':t('Üç ölçümün ortancası','Median of three runs')}</small>
      <a href={link(i)}>{t('Haritayı aç','Open map')}<span aria-hidden="true" style={{fontSize:"inherit"}}> →</span></a>
    </article>)}</section>
    <button className="run" disabled={running} onClick={run} aria-live="polite">{running?versions[order[round]]+' · '+(round+1)+' / 6':t('Karşılaştırmayı başlat','Start comparison')}</button>
    {Number.isFinite(delta)&&<p role="status"><b>V20.2 · {delta===0?t('Aynı süre','Equal time'):Math.abs(delta)+' ms ('+(100*Math.abs(delta)/live).toFixed(1)+'%) '+(delta<0?t('daha kısa','shorter'):t('daha uzun','longer'))}</b></p>}
    {stale&&<p role="alert">{t('Eski önizleme algılandı. Atlas sekmelerini kapatıp sayfayı yeniden aç.','Older preview detected. Close atlas tabs and reopen this page.')}</p>}
    {error&&!stale&&<p role="alert">{t('Test kesildi. Bağlantıyı kontrol edip sekmeyi açık tutarak tekrar dene.','Test interrupted. Check your connection and retry with this tab open.')}</p>}
    <p>{t('İki sürüm sırayla üçer kez açılır. Test sırasında sekme değiştirme ve ekranı döndürme. Tarayıcı önbelleği korunur.','Each version opens three times. Keep this tab active and screen orientation fixed. Browser caches are preserved.')}</p>
    <p>{t('Süre, yükleme başlangıcından gösterge kaybolduktan iki ekran karesi sonrasına kadar ölçülür. Ayrıntılı katmanların tamamlanma süresi ayrıca ölçülmez. Sonuçlar bu cihazda kalır.','Timing runs from navigation until two frames after the loading indicator disappears. Optional layers can still be loading. Results stay on this device.')}</p>
    <div className="viewport" ref={holder}/>
    <style jsx global>{`
      *{box-sizing:border-box} body{margin:0;background:#f5f3ea;color:#253d38;font:16px system-ui}
      main{width:min(750px,94%);margin:4vh auto;padding:12px}header,section{display:flex;gap:12px;align-items:center;justify-content:space-between}
      header{letter-spacing:2px;font-size:11px;border-bottom:1px solid #c6d0c9;padding-bottom:16px}
      h1{font:normal clamp(32px,5vw,50px)/1.1 Georgia;margin:32px 0 10px}
      p{font-size:14px;line-height:1.55;color:#52665f}section{margin:24px 0;align-items:stretch}
      article{display:flex;flex:1;flex-direction:column;gap:12px;min-width:0;background:#fffef9;border:1px solid #cfd6cc;border-top:4px solid #587570;border-radius:10px;padding:clamp(10px,3vw,24px)}
      article+article{border-top-color:#b66a4c}strong,small,a{font-size:clamp(12px,2vw,15px)}span{font:clamp(20px,4vw,36px) Georgia}small{font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
      a{margin-top:auto;color:#854830;padding:12px 0 3px}button{border-radius:8px;padding:12px 16px;border:1px solid #bac8be;background:transparent;color:inherit;cursor:pointer}
      .run{background:#234b42;color:white;width:100%;font:bold 15px system-ui;padding:16px}button:disabled{cursor:wait}
      .viewport{position:fixed;inset:0;pointer-events:none;opacity:.001;overflow:hidden}.viewport iframe{width:100%;height:100%;border:0}
    `}</style>
  </main>
}
