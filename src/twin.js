// Loaded only on demand. Each pane owns its own timeline and WebGL context.
export function openPair({years,fmt,t,y,camera,lang}){
 const d=document.createElement("dialog");
 d.id="twin";
 d.setAttribute("aria-label",t("Political comparison","Siyasi karşılaştırma"));
 d.innerHTML=`<style>
 #twin{background:#faf9f5;color:#283735;border:none;max-width:none;max-height:none;width:100vw;height:100dvh;margin:0;padding:0;border-radius:0;overflow:hidden;font:14px system-ui}
 #twin[open]{display:grid;grid-template-rows:auto 1fr auto}
 #twin .bar{display:flex;align-items:center;gap:6px;padding:6px 12px;flex-wrap:wrap}
 #twin .maps{display:grid;grid-template-columns:1fr 1fr;gap:2px;background:#776d60;min-height:0}
 #twin .map{position:relative;min-width:0;min-height:0}
 #twin iframe{position:absolute;inset:0;width:100%;height:100%;border:none}
 #twin label{position:absolute;left:10px;top:10px;background:#faf9f5;padding:4px 8px;border-radius:6px;box-shadow:0 2px 12px #28373533;font-weight:bold}
 #twin :is(button,select){font:600 14px system-ui;color:#283735;background:#e9e3d5;border:0;border-radius:5px;min-height:44px;min-width:44px;padding:5px 10px;cursor:pointer}
 #twin button:disabled{opacity:.55}
 #twin summary{cursor:pointer;padding:12px 7px;font-weight:600}
 #twin .settings{position:absolute;z-index:3;right:8px;top:100%;width:min(360px,95vw);padding:16px;background:#faf9f5;box-shadow:0 8px 30px #172e3633;border-radius:8px;max-height:65dvh;overflow:auto}
 #twin .bar:first-of-type{position:relative;z-index:2}
 #twin .settings label{display:block;position:static;box-shadow:none;padding:5px}
 #twin .settings input[type=text]{display:block;width:100%;font:16px system-ui;padding:10px;border:1px solid #aba99d;background:white;color:#283735;border-radius:5px}
 #twin .settings input[type=checkbox]{width:18px;height:18px;vertical-align:middle}
 #twin #paper{background:#275952;color:white}
 #twin .bar span{flex:1;font-size:13px}
 #twin .bar:last-child{font-size:12px}
 @media(max-width:740px){#twin .maps{grid-template-columns:1fr;grid-template-rows:1fr 1fr}#twin .bar{padding:4px;gap:4px}#twin .bar span{flex-basis:100%}#twin :is(button,select){padding:4px 6px;font-size:13px}}
 </style><div class="bar"><span role="status"></span>
 <button id="homePair">${t("Reset","Sıfırla")}</button>
 <button id="swapPair">A ⇄ B</button>
 <select id="layout" aria-label="${t("Print layout","Baskı düzeni")}"><option>A + B</option><option>A</option><option>B</option></select>
 <details><summary>${t("Print","Baskı")}</summary><div class="settings">
 <label>${t("Title","Başlık")}<input type="text" id="mapTitle" maxlength="78"></label>
 <label>${t("Prepared by","Hazırlayan")}<input type="text" id="byline" maxlength="48"></label>
 <label><input type="checkbox" id="graticule" checked> ${t("Geographic grid","Koordinat ağı")}</label>
 <label><input type="checkbox" id="symbols" checked> ${t("Legend","Lejant")}</label>
 <button id="applyPrint">${t("Done","Tamam")}</button></div></details>
 <select id="geoFormat" aria-label="${t("Export format","Aktarım biçimi")}"><option value="vector">${t("Vector PDF","Vektör PDF")}</option><option value="svg">SVG</option><option value="tif">GeoTIFF</option><option value="json">GeoJSON</option><option value="gpkg">GeoPackage</option><option value="qgis">QGIS ZIP</option></select>
 <select id="scopeGIS" aria-label="${t("Vector scope","Vektör kapsamı")}"><option value="full">${t("Full atlas vectors","Tam atlas geometrileri")}</option><option value="frame">${t("Map frame","Harita çerçevesi")}</option></select>
 <button id="areaCompare">${t("Area change","Alan değişimi")}</button>
 <button id="exportGIS">${t("Export","Aktar")}</button>
 <button id="paper">A4 PNG</button><button id="pdfOut">PDF</button><button id="closeTwin" aria-label="${t("Close","Kapat")}">×</button></div>
 <div class="maps"></div><div class="bar">${t("Click to query both dates · Drag to pan, scroll to zoom. Outlines are approximate. Unmapped areas may lack records. Print resets north and tilt.","İki yılı sorgulamak için haritaya dokunun. Kaydırma ve yakınlaştırma bağlıdır. Sınırlar yaklaşık. Boş alanlarda veri eksik olabilir. Baskı kuzey yukarı ve eğimsizdir.")}</div>`;
 document.body.append(d);d.showModal();
 const $=s=>d.querySelector(s),status=$('[role=status]'),maps=$('.maps');
 const panes=[],dates=[],frames=[];
 let active=0,busy=false,timer,last="";
 const title=i=>years[i]===2026?t("Today · 2024","Bugün · 2024"):fmt(years[i]);
 let point=null;
 const message=()=>{
   if(point){
     const result=panes.map((p,i)=>"AB"[i]+" · "+title(p.index())+" — "+(p.identify(...point)||t("No mapped record","Çizilmiş kayıt yok")));
     status.textContent=point.map(n=>n.toFixed(3)+"°").join(", ")+"   |   "+result.join("   /   ");
     return;
   }
   status.textContent=t("All mapped polities","Kayıtlı tüm yönetimler")+"   •   A  "+title(+dates[0].value)+"    /    B  "+title(+dates[1].value);
 };
 function lock(value){
   busy=value;maps.style.pointerEvents=value?"none":"";
   for(const e of d.querySelectorAll("button:not(#closeTwin),select"))e.disabled=value;
 }
 d.onclose=()=>{clearInterval(timer);for(const f of frames)f.remove();d.remove()};
 $("#closeTwin").onclick=()=>d.close();
 function sync(){
   if(busy||!panes[1])return;
   const v=panes[active].view(),key=v.join();
   if(last!==key){panes[1-active].focus(v);last=key}
 }
 async function change(){
   lock(true);status.textContent=t("Loading dates…","Tarihler yükleniyor…");
   try{
     await Promise.all(panes.map((p,i)=>p.date(+dates[i].value)));
     message();
   }catch{
     panes.forEach((p,i)=>dates[i].value=p.index());
     status.textContent=t("Date unavailable. Check selectors.","Tarih yüklenemedi. Seçimleri kontrol edin.");
   }finally{lock(false)}
 }
 $("#swapPair").onclick=()=>{[dates[0].value,dates[1].value]=[dates[1].value,dates[0].value];change()};
 $("#homePair").onclick=()=>{panes.forEach(p=>p.focus(camera));last="";point=null;message()};
 $("#areaCompare").onclick=async()=>{ const pair=dates.map(e=>years[+e.value]);try{const m=await import("./areas.js?v=20.12");if(d.open)m.openAreas(pair,t)}catch(e){console.error(e);alert(t("Unavailable","Analiz açılamadı"))} };
 $("#applyPrint").onclick=()=>$("details").open=false;
 $("#paper").onclick=()=>render(false);
 $("#pdfOut").onclick=()=>render(true);
 $("#exportGIS").onclick=()=>render(false,$("#geoFormat").value);
 const scope=()=>$("#scopeGIS").hidden=!["qgis","json","gpkg"].includes($("#geoFormat").value);
 $("#geoFormat").onchange=scope;scope();
 async function render(pdf,format){
   $("details").open=false;
   const opts={whole:!!format&&!$("#scopeGIS").hidden&&$("#scopeGIS").value==="full",pdf,title:$("#mapTitle").value.trim(),author:$("#byline").value.trim(),grid:$("#graticule").checked,legend:$("#symbols").checked};
   sync();lock(true);
   status.textContent=t("Rendering A4…","A4 çiziliyor…");
   const layout=$("#layout").selectedIndex;
   const which=layout?[layout-1]:[0,1],view=panes[active].view();
   try{
     const sheets=[];
     for(const i of which){
       if(panes[i].index()!==+dates[i].value)throw Error("Date mismatch");
       sheets.push({...await panes[i].print(layout?1620:810,view,!!format,opts.whole),name:"AB"[i]+"   /   "+title(panes[i].index())});
     }
     if(d.open&&format){
       const {output}=await import("./gis.js?v=20.12");
       await output(sheets,view,t,opts,format);
     }else if(d.open)await poster(sheets,view,t,opts);
     message();
   }catch(e){console.error(e);status.textContent=t("Export failed. Try one panel.","Çıktı alınamadı. Tek panel deneyin.")}
   finally{lock(false)}
 };
 const [x,v,z,az,tilt]=camera;
 for(let i=0;i<2;i++){
   const box=document.createElement("div"),f=document.createElement("iframe"),label=document.createElement("label"),date=document.createElement("select");
   box.className="map";label.textContent="AB"[i]+"   ";
   f.title=t("Political map ","Siyasi harita ")+"AB"[i];
   years.forEach((_,j)=>date.add(new Option(title(j),j)));
   date.value=years.indexOf(i?(y===1878?1453:1878):y);
   date.onchange=change;dates.push(date);frames.push(f);
   label.append(date);box.append(f,label);maps.append(box);
   const u=new URL("./",document.baseURI);
   u.search=new URLSearchParams({pane:1,lang,x,v,z,az,tilt,y:years[+date.value],m:2,layers:"000000000"});
   f.src=u;
 }
 lock(true);status.textContent=t("Loading maps…","Haritalar yükleniyor…");
 const start=performance.now();
 timer=setInterval(()=>{
   if(!frames.every(f=>f.contentWindow?.atlasPane)){
     if(performance.now()-start>45000)status.textContent=t("Still waiting for map data","Harita verileri bekleniyor");
     return;
   }
   clearInterval(timer);
   frames.forEach((f,i)=>{
     const doc=f.contentDocument,style=doc.createElement("style");
     style.textContent="body *:not(#scene,#labels){visibility:hidden!important}#scene,#labels{visibility:visible!important}";
     doc.head.append(style);
     panes.push(f.contentWindow.atlasPane);
     f.contentWindow.addEventListener("atlas-point",e=>{point=e.detail;message()});
     f.contentWindow.addEventListener("keydown",e=>{if(e.key==="Escape")d.close()});
     for(const type of ["pointerdown","wheel","keydown"])doc.addEventListener(type,()=>{active=i;last=""},{capture:true,passive:true});
   });
   timer=setInterval(sync,85);
   if(panes.some((p,i)=>p.index()!==+dates[i].value))change();
   else{lock(false);message()}
 },100);
}

// Insert PNG pHYs (pixels per metre), replacing the browser's 96 dpi default.
async function physicalSize(canvas){
 const blob=await new Promise(resolve=>canvas.toBlob(resolve));
 const bytes=new Uint8Array(await blob.arrayBuffer()),parts=[bytes.slice(0,33)];
 const chunk=new Uint8Array(21),v=new DataView(chunk.buffer);
 v.setUint32(0,9);chunk.set([112,72,89,115],4);
 v.setUint32(8,11811);v.setUint32(12,11811);chunk[16]=1;
 let crc=0xffffffff;
 for(const b of chunk.slice(4,17)){
   crc^=b;
   for(let j=0;j<8;j++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);
 }
 v.setUint32(17,~crc);parts.push(chunk);
 const data=new DataView(bytes.buffer);
 for(let offset=33;offset<bytes.length;){
   const end=offset+12+data.getUint32(offset);
   if(data.getUint32(offset+4)!==0x70485973)parts.push(bytes.subarray(offset,end));
   offset=end;
 }
 return new Blob(parts,{type:"image/png"});
}

async function poster(sheets,[lon,lat],t,opts){
 const c=document.createElement("canvas");c.width=3508;c.height=2480;
 const g=c.getContext("2d");
 g.fillStyle="#faf9f5";g.fillRect(0,0,c.width,c.height);
 function text(s,x,y,size=36,font="sans-serif",max=3280){
   g.font=size+"px "+font;g.fillStyle="#283735";g.fillText(s,x,y,max);
 }
 text(opts.title||t("ANATOLIA THROUGH TIME    /    POLITICAL GEOGRAPHY","ANADOLU ZAMAN ATLASI    /    SİYASİ COĞRAFYA"),110,104,54,"Georgia",2130);
 if(opts.author)text(t("Prepared by  ·  ","Hazırlayan  ·  ")+opts.author,110,154,33,"sans-serif",2110);
 if(opts.legend){
   text(t("★ Major centre     ● Other centre","★ Önemli merkez     ● Diğer merkez"),2320,90,35,"sans-serif",675);
   g.fillStyle="#776d60";g.fillRect(2320,132,78,5);
   text(t("Approximate political boundary","Yaklaşık siyasi sınır"),2420,145,33,"sans-serif",580);
 }
 text("A4     •     300 ppi",3030,115,38);
 sheets.forEach(({image,name,model,modern,km,pxLon,pxLat},i)=>{
   const x=sheets.length===1?134:110+1668*i;
   text(name,x,238,82,"Georgia",710);
   text(modern?"Natural Earth":model?"Padişahlar Atlası · "+model+"   /   Cliopatria":t("Historical reconstruction","Tarihsel rekonstrüksiyon"),x+745,230,34,"sans-serif",865);
   g.drawImage(image,x,289);
   g.strokeStyle="#776d60";g.lineWidth=2;g.strokeRect(x,289,image.width,image.height);
   if(opts.grid)grid(g,x,289,image.width,image.height,lon,lat,pxLon,pxLat,t);
   const n=x+image.width-86;
   g.fillStyle="#faf9f5";g.fillRect(n-44,323,88,148);
   text("N",n-16,371,44);
   g.beginPath();g.moveTo(n,385);g.lineTo(n-23,453);g.lineTo(n,438);g.lineTo(n+23,453);g.fill();
   const power=10**Math.floor(Math.log10(km*360));
   const distance=[5,2,1].find(a=>a*power<=km*360)*power;
   const length=distance/km;
   g.fillStyle="#283735";g.fillRect(x,2030,length,10);
   for(const end of [0,length])g.fillRect(x+end,2012,4,28);
   text("≈ "+Number(distance.toPrecision(3))+" km",x+length+26,2040);
   text(t("Centre parallel · approximate scale","Merkez paraleli · yaklaşık ölçek"),x+805,2040,34);
 });
 text(t("Centre (lon, lat)","Merkez (boylam, enlem)")+"    "+lon.toFixed(4)+"°   "+lat.toFixed(4)+"°     /     "+t("North up · flat view · Generalised boundaries. Blank areas may lack data.","Kuzey yukarı · Düz görünüm · Sınırlar genelleştirilmiştir. Boş alanlarda kayıt eksik olabilir."),110,2154);
 text(t("Atlas sources","Atlas kaynakları")+"    /    Cliopatria   doi:10.1038/s41597-025-04516-9     •     O. E. Öngel, Padişahlar Atlası   doi:10.5281/zenodo.24258905",110,2234);
 text("Natural Earth   •   Mapzen   •   A. Ourednik, Historical Basemaps   /   "+t("Political outlines are not surveyed borders. Not for area measurement.","Siyasi çizimler ölçülmüş sınırlar değildir. Alan ölçümü için kullanmayın."),110,2310);
 text("Sicilyali    /    V20.12-dev     •     github.com/Sicilyali/anadolu-zaman-atlasi/tree/v20-next     •     METHODS.md   +   THIRD_PARTY_NOTICES.md",110,2386,34);
 const a=document.createElement("a");a.href=URL.createObjectURL(opts.pdf?await pdfPage(c):await physicalSize(c));
 a.download="Anatolia-A4-"+sheets.map(s=>s.name.replace(/[^0-9A-Za-z]+/g,"-")).join("_")+(opts.pdf?".pdf":".png");
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}

function grid(g,x,y,w,h,lon,lat,dx,dy,t){
 g.save();g.translate(x,y);
 g.font="600 26px sans-serif";g.lineWidth=2;g.strokeStyle="#28373560";
 for(const vertical of [true,false]){
   const density=vertical?dx:dy,centre=vertical?lon:lat,size=vertical?w:h;
   const unit=10**Math.floor(Math.log10(350/density));
   const step=unit*[1,2,5,10].find(v=>v*unit*density>=350);
   for(let i=Math.ceil((centre-size/2/density)/step);i<=(centre+size/2/density)/step;i++){
     const degree=i*step,at=size/2+(degree-centre)*density*(vertical?1:-1);
     if(at<85||at>size-85||Math.abs(degree)>(vertical?180:90))continue;
     const dir=!i?"":vertical?(i>0?t("E","D"):t("W","B")):(i>0?t("N","K"):t("S","G"));
     const label=Number(Math.abs(degree).toFixed(7))+"°"+dir;
     g.beginPath();g.setLineDash([9,10]);
     g.moveTo(vertical?at:0,vertical?0:at);g.lineTo(vertical?at:w,vertical?h:at);g.stroke();
     const width=g.measureText(label).width;
     const left=vertical?at-width/2:12,top=vertical?h-20:at+9;
     g.fillStyle="#faf9f5eb";g.fillRect(left-6,top-26,width+12,34);
     g.fillStyle="#283735";g.fillText(label,left,top);
   }
 }
 g.restore();
}

// Stream 32 rows at a time. A4 landscape in points, lossless RGB.
async function pdfPage(c){
 const ctx=c.getContext("2d"),width=c.width,height=c.height;
 const compressor=new CompressionStream("deflate");
 const writer=compressor.writable,stream=new Response(compressor.readable).blob();
 const sink=writer.getWriter();
 for(let y=0;y<height;y+=32){
   const rgba=ctx.getImageData(0,y,width,Math.min(32,height-y)).data;
   const rgb=new Uint8Array(rgba.length/4*3);
   for(let i=0,j=0;i<rgba.length;i+=4){rgb[j++]=rgba[i];rgb[j++]=rgba[i+1];rgb[j++]=rgba[i+2]}
   await sink.write(rgb);
 }
 await sink.close();
 const pixels=await stream,parts=[],offsets=[];
 let bytes=0;
 function add(...items){for(const item of items){parts.push(item);bytes+=typeof item==="string"?item.length:item.size}}
 function obj(...items){offsets.push(bytes);add(offsets.length+" 0 obj\n",...items,"\nendobj\n")}
 add("%PDF-1.4\n");
 obj("<< /Type /Catalog /Pages 2 0 R >>");
 obj("<< /Type /Pages /Count 1 /Kids [3 0 R] >>");
 obj("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 841.8898 595.2756] /Resources << /XObject << /Map 4 0 R >> >> /Contents 5 0 R >>");
 obj(`<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /FlateDecode /Length ${pixels.size} >>\nstream\n`,pixels,"\nendstream");
 const draw="q 841.8898 0 0 595.2756 0 0 cm /Map Do Q\n";
 obj(`<< /Length ${draw.length} >>\nstream\n`,draw,"endstream");
 const start=bytes;
 add("xref\n0 6\n0000000000 65535 f \n");
 for(const n of offsets)add(String(n).padStart(10,"0")+" 00000 n \n");
 add("trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n"+start+"\n%%EOF\n");
 return new Blob(parts,{type:"application/pdf"});
}
