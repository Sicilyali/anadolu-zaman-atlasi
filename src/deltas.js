// Use the unmodified regional masks, independent of camera and screen resolution.
export const waterAlpha=a=>a>127;
export function transitions(im,dates,n,w,h){
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true});
  const phase=y=>dates.findLastIndex(d=>d<=y);
  let last,result;
  return (base,y)=>{
    const a=phase(base),b=phase(y),key=a+'/'+b;
    if(a<0||b<0)return null;
    if(!im.naturalWidth)return false;
    if(key===last)return result;
    const W=canvas.width=im.width,H=canvas.height=im.height/dates.length;
    function pixels(k){
      ctx.clearRect(0,0,W,H);
      ctx.drawImage(im,0,k*H,W,H,0,0,W,H);
      return ctx.getImageData(0,0,W,H).data;
    }
    const start=pixels(a),end=pixels(b),mask=ctx.createImageData(W,H);
    let dry=0,wet=0,total=0;
    const r=Math.PI/180,edge=j=>Math.sin((n-j*h/H)*r);
    for(let j=0;j<H;j++){
      const area=6371.0088**2*w*r/W*(edge(j)-edge(j+1));
      total+=area*W;
      for(let i=4*j*W+3;i<4*(j+1)*W;i+=4){
        const before=waterAlpha(start[i]);
        if(before===waterAlpha(end[i]))continue;
        if(before)dry+=area;else wet+=area;
        mask.data.set(before?[255,156,56,218]:[192,140,255,220],i-3);
      }
    }
    ctx.putImageData(mask,0,0);
    last=key;
    return result={canvas,dry,wet,total,W,H,dx:1000*6371.0088*r*w*Math.cos((n-h/2)*r)/W,dy:1000*6371.0088*r*h/H,from:dates[a],to:dates[b]};
  };
}

export function dashboard(t,fmt,link,q){
  const bases=[-1500,-800,-600,-560,-400,-300,1,200,300,900,1000,1200,1500,2026];
  let base=bases.includes(+q.get('fromDelta'))?+q.get('fromDelta'):-560;
  const codes=['MIL 233','MIL 194','MIL 231','Eph 276','Eph 414'];
  let open=q.has('deltas'),sample=Math.max(0,codes.indexOf(q.get('core')));
  const date=d=>d>0&&d!==2026?t(d+' CE','MS '+d):fmt(d);
  const button=(id,label)=>'<button data-delta="'+id+'">'+label+'</button>';
  function render(y,seas){
    const el=document.getElementById('geo8');
    let html='<div class="row">'+button('toggle',open?t('Close comparison','Karşılaştırmayı kapat'):t('Compare the deltas','Deltaları karşılaştır'))+'</div>';
    if(open){
      const num=v=>v.toLocaleString(t('en','tr'),{minimumFractionDigits:1,maximumFractionDigits:1});
      const sites=[t('Ephesus','Efes'),t('Miletus','Milet')];
      html+='<div id="delta17" style="line-height:1.5;font-size:13px;padding:8px;background:#102531;color:#eef6f7;border-radius:9px">'+
        '<div class="row">'+button('ef',sites[0])+button('mi',sites[1])+button('both',t('Both','İkisi'))+'</div>'+
        '<label>'+t('Reference ','Başlangıç ')+'<select id="base17">'+bases.map(d=>'<option value="'+d+'" '+(base===d?'selected':'')+'>'+date(d)+'</option>').join('')+'</select></label>'+
        '<div>'+t('Timeline → ','Zaman çizelgesi → ')+date(y)+'</div>'+
        '<small>'+t('Orange · water to land<br>Purple · land to water','Turuncu · sudan karaya<br>Mor · karadan suya')+'</small>';
      seas.forEach((s,i)=>{
        const c=s.diff(base,y);
        html+='<div style="border-top:1px solid #45616b;margin:6px 0;padding-top:5px"><b>'+sites[i]+'</b> ';
        if(!c)html+=c===null?t('No earlier phase','Erken evre verisi yok'):t('Loading…','Yükleniyor…');
        else html+='<br>'+t('Model dates ','Model tarihleri ')+date(c.from)+' → '+date(c.to)+'<br><small>'+t('Grid extent ','Izgara alanı ')+num(c.total)+' km² · '+c.W+' × '+c.H+'<br>'+t('Cell at centre ','Merkezde hücre ')+num(c.dx)+' × '+num(c.dy)+' m</small><b style="color:#ffae61">■ '+num(c.dry)+'</b> · <b style="color:#cdadff">■ '+num(c.wet)+'</b> km²';
        html+='</div>';
      });
      const samples=[
        ['MIL 233',t('Beach sediments 1.40–0.25 m below modern sea level.','Güncel deniz seviyesinin 1,40–0,25 m altında plaj çökelleri.'),94],
        ['MIL 194',t('Charcoal at 2.31 m (3353–3103 cal BCE), wood at 0.90 m (812–673 cal BCE). Depths below modern sea level.','Güncel deniz seviyesinin 2,31 m altında kömür (kal. MÖ 3353–3103), 0,90 m altında odun (kal. MÖ 812–673).'),95],
        ['MIL 231',t('Marine flooding followed early occupation. A Late Bronze Age wall records renewed occupation.','İlk yerleşimden sonra deniz ilerledi. Geç Tunç Çağı duvarı yeniden yerleşime işaret ediyor.'),94],
        ['Eph 276',t('Roman model · nearest water cell centre 94 m away. Check harbour geometry and coordinate datum.','Roma modelinde en yakın su hücresinin merkezi 94 m uzakta. Liman geometrisi ve koordinat datumu doğrulanmalı.'),'https://doi.org/10.1002/esp.3914'],
        ['Eph 414',t('Former river branch north of the harbour canal. Location unverified.','Liman kanalının kuzeyinde eski akarsu kolu. Kesin konumu doğrulanmadı.'),'https://www.oeaw.ac.at/fileadmin/Institute/OEAI/PDF/Kommunikation/Jahresberichte/OeAI_Jahresbericht_2015.pdf#page=30']
      ];
      const [,note,ref]=samples[sample];
      // Only the published interval and the two dated samples are plotted.
      const profile=sample<2?`<svg viewBox="0 0 240 140" width="100%" fill="#e3edf3" font-size="11" role="img" aria-label="${t("Depth below modern sea level","Güncel deniz seviyesinin altında derinlik")}">
        <rect x="${sample===0?37:121}" y="2" width="80" height="134" rx="5" stroke="#ffe090" fill="#ffe09019"/>
        <text x="47" y="14">MIL 233</text><text x="129" y="14">MIL 194</text>
        ${[0,1,2,3].map(d=>'<text x="4" y="'+(29+d*34)+'">'+d+' m</text><path stroke="#527488" d="M34 '+(25+d*34)+'h198"/>').join('')}
        <rect x="54" y="33.5" width="25" height="39.1" fill="#e4bb77"/>
        <text x="83" y="40">0.25</text><text x="83" y="73">1.40</text>
        <circle cx="146" cy="55.6" r="4" fill="#77e7da"/><text x="156" y="60">0.90</text>
        <circle cx="146" cy="103.54" r="4" fill="#77e7da"/><text x="156" y="108">2.31</text>
      </svg><small>${t("Below modern sea level · beach interval / dated samples. Blank = not plotted.","Güncel deniz seviyesinin altında · plaj tabakası / tarihlenen örnekler. Boş kesimler çizilmedi.")}</small><br>`:sample===2?'<p role="status"><b>MIL 231</b> · '+t('No quantitative depth profile in this atlas. Qualitative description only.','Atlasta sayısal derinlik profili yok. Yalnızca nitel açıklama mevcut.')+'</p>':'';
      html+='<small>'+t('Extents, cell sizes and time spans differ. Do not compare rates directly. Model change does not measure sediment volume.','Alan, hücre boyutu ve süre farklıdır. İlerleme hızları doğrudan karşılaştırılamaz. Model farkı tortu hacmini göstermez.')+'</small><hr>'+
        '<label>'+t('Core ','Sondaj ')+'<select id="core17">'+samples.map(([id],i)=>'<option value="'+i+'" '+(sample===i?'selected':'')+'>'+id+'</option>').join('')+'</select></label><div>'+note+'</div>'+
        profile+link(t('Source','Kaynak'),typeof ref==='number'?'https://webdoc.sub.gwdg.de/ebook/serien/qa/GeoRS/01.pdf#page='+ref:ref)+'</div>';
    }
    el.insertAdjacentHTML('afterbegin',html);
  }
  return {render,get code(){return codes[sample]},get open(){return open},get base(){return base},
    set(v){open=v},change(id,v){if(id==='core17')sample=+v;else if(bases.includes(+v))base=+v}};
}
