// Local context is attached to a city, never asserted at the selected coordinate.
const stock='https://doi.org/10.1002/esp.3914',herda='https://tidsskrift.dk/pdia/article/download/24132/21170/55836';
const cases=[
 {id:'efes',names:'Efes · Ephesos · Ephesus',xy:[27.34,37.94],source:stock,
  period:['Roman period','Roma dönemi'],place:['Harbour basin and canal','Liman havzası ve kanal'],
  event:['356 BCE · Fire at the Temple of Artemis','MÖ 356 · Artemis Tapınağı yangını'],
  doc:'https://whc.unesco.org/uploads/nominations/1018rev.pdf#page=34',
  sample:['Eph 244 · 4.51 m below modern mean sea level. Sample dated to 256–402 cal CE.','Eph 244 · Güncel ortalama deniz seviyesinin 4,51 m altında. Örnek kalibre MS 256–402 aralığına tarihlendi.']},
 {id:'milet',names:'Milet · Miletos · Miletus',xy:[27.28,37.53],source:herda,
  period:['Archaic period','Arkaik dönem'],place:['Lion Harbour and the sanctuary of Apollo Delphinios','Aslanlı Liman ve Apollon Delphinios kutsal alanı'],
  event:['494 BCE · Naval battle off Lade near Miletus','MÖ 494 · Milet yakınlarında Lade Deniz Savaşı'],
  doc:'https://www.livius.org/articles/battle/lade-494-bce/',
  sample:['MIL 194 · Wood at 0.90 m below modern sea level, 812–673 cal BCE.','MIL 194 · Güncel deniz seviyesinin 0,90 m altında odun, kalibre MÖ 812–673.'],
  lab:'https://webdoc.sub.gwdg.de/ebook/serien/qa/GeoRS/01.pdf#page=95'}
];
// Example cells at inventory coordinates. Neither core dates a water/land change.
const examples=[
  {code:'Eph 244',xy:[27.3248256,37.9466097],years:[395,900]},
  {code:'MIL 233',xy:[27.271475,37.5281361],years:[1025,1500]}
];
export function pilot({q,t,fmt,link,years,owners,onAction}){
 const panel=document.createElement('section');
 panel.id='past19';
 document.getElementById('sub').after(panel);
 let other=years.includes(+q.get('then'))?+q.get('then'):(+q.get("y")===200?2026:200);
 const date=n=>n>0&&n!==2026?t(n+' CE','MS '+n):fmt(n);
 const buttons=()=>cases.map((c,i)=>'<button data-visit="'+i+'">'+c.names.split(' · ')[t(2,0)]+'</button>').join('');
 const cite=(label,ref)=>'<small>'+link(label,ref)+'</small>';
 let mod,pending,broken=false,view,show=q.get("shoreDiff")==="1";
 const key=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ı','i').trim();
 const nearby=pt=>cases.findIndex(c=>Math.hypot((pt[0]-c.xy[0])*.79,pt[1]-c.xy[1])*111<=12);
 const exampleButtons=()=>'<h3>'+t('How did the coast change?','Kıyı nasıl değişti?')+'</h3>'+
       '<small>'+t('Compare two models at a core location.','Bir sondaj konumunda iki kıyı modelini karşılaştır.')+'</small><div class="row">'+
       examples.map((ex,i)=>'<button data-example="'+i+'">'+cases[i].names.split(' · ')[t(2,0)]+' · '+ex.code+'</button>').join('')+'</div>';
 function render(space,pt,y,seas,coast){
   const focused=panel.contains(document.activeElement)?document.activeElement.id:"";
   view=null;
   panel.replaceChildren();
   if(space==='stories'){
     panel.innerHTML=cases.map((c,i)=>'<button class="question" data-tell="'+i+'">'+(i?t('How did the gulf at Miletus fill in?','Milet Körfezi nasıl doldu?'):t('Why is Ephesus inland today?','Efes neden bugün denizden uzakta?'))+' ›</button>').join('')+exampleButtons();
     return;
   }
   if(space!=='explore')return;
   let html='<h3>'+t('What was here before?','Burada eskiden ne vardı?')+'</h3><div class="row">'+buttons()+'</div>';
   if(!pt){
     panel.innerHTML=html+'<small>'+t('Pick a point or search for a place.','Haritadan bir nokta seç veya yer ara.')+'</small>'+
       exampleButtons();
     return;
   }
   html+='<p>'+pt[1].toFixed(4)+'° · '+pt[0].toFixed(4)+'°</p>';
   const idx=nearby(pt);
   const c=cases[idx],sea=seas.find(s=>s.contains(pt));
   if(sea&&!pending&&!mod&&!broken){
     pending=import("./coast-history.js?v=20.11").then(m=>{mod=m}).catch(()=>{broken=true})
       .finally(()=>{pending=null;onAction("refresh")});
   }
   const cell=sea?.profile(pt);
   if(c)html+='<b>'+c.names+'</b><small>'+t('Nearby city within 12 km. Names are search variants, not a dated sequence.','12 km içindeki kent. Adlar arama karşılıklarıdır, tarih sıralaması içermez.')+'</small>';
   else html+='<small>'+t('Outside both city context areas. No local archaeology assigned.','İki kentin de 12 km çevresi dışında. Bu noktaya yerel arkeolojik bilgi atanmadı.')+'</small>';
   if(sea)html+='<button id="coastToggle" data-coast="1">'+(coast?t('View political map','Siyasi haritayı gör'):t('View coast model','Kıyı modelini gör'))+'</button>';
   if(sea&&mod&&cell?.phases){
     const example=examples.find(ex=>ex.xy.every((n,i)=>n===pt[i]));
     view=mod.card({pt,example,t,link,date,years,cell,y,other,coast,show});
     html+=view.html;
   }else if(sea){
     html+='<small role="status">'+(broken||cell?.status==="error"?t("Coast data failed to load. Reload to retry.","Kıyı verileri yüklenemedi. Sayfayı yenileyin."):t("Reading coast models…","Kıyı modelleri okunuyor…"))+'</small>';
   }else html+='<small>'+t("Outside the coastal grids.","Kıyı modellerinin kapsama alanı dışında.")+'</small>';
   const row=n=>{
     const name=owners(n),source=n===2026?'https://naturalearthdata.com':'https://doi.org/10.1038/s41597-025-04516-9';
     return '<article><b>'+date(n)+'</b> · '+(name==='—'?t('No record','Kayıt yok'):name)+' '+
       cite(n===2026?'Natural Earth':t('Reconstruction','Rekonstrüksiyon'),source)+'</article>';
   };
   html+='<h3>'+t('Political boundaries','Siyasi sınırlar')+'</h3>'+
     (!view?'<label>'+t('Compare with ','Karşılaştır ')+'<select id="then19">'+years.map(n=>'<option value="'+n+'" '+(n===other?'selected':'')+'>'+date(n)+'</option>').join('')+'</select></label> <button data-swap="1">⇄ '+t('Swap','Değiştir')+'</button>':'')+
     row(y)+row(other)+'<small>'+t('Polygon matches do not establish sovereignty.','Sınır eşleşmeleri kesin hâkimiyet göstermez.')+'</small>';
   if(c)html+='<h3>'+t('City context','Kent çevresi')+'</h3><p>'+t(...c.period)+' · '+t(...c.place)+' '+cite(t('Archaeology','Arkeolojik bulgu'),c.source)+'</p><p>'+t(...c.event)+' '+cite(t('Historical account','Tarihsel kayıt'),c.doc)+'</p><p>'+t(...c.sample)+' '+cite(t('Core measurement & dating','Sondaj ölçümü ve tarihleme'),c.lab||c.source)+'</p><button data-tell="'+idx+'">'+t('Start story','Hikâyeyi başlat')+' ›</button>';
   if(c)html+='<details><summary>'+t('What is uncertain?','Neler belirsiz?')+'</summary><p>'+(idx?
     t('4th century CE · A written account places the river mouth near Lade. Its exact location and the course drawn here remain uncertain.','MS 4. yüzyıl · Yazılı anlatı, nehir ağzını Lade yakınında tarif eder. Tam konumu ve çizilen yatak belirsizdir.'):
     t('200 CE model · Eph 276 is about 94 m from the nearest wet cell centre. This is a discrepancy, not a correction to the shore.','MS 200 modeli · Eph 276 en yakın su hücresi merkezinden yaklaşık 94 m uzakta. Bu uyumsuzluk kıyı çizgisini düzeltmek için tek başına yeterli değildir.'))+' '+cite(t("Source","Kaynak"),c.source)+' '+cite(t("Method","Yöntem"),"./METHODS.md")+'</p></details>';
   panel.innerHTML=html;
   if(focused)document.getElementById(focused)?.focus({preventScroll:true});
 }
 panel.onclick=e=>{
   const d=e.target.closest("button")?.dataset;
   if(!d)return;
   if(d.phase!=null&&years.includes(+d.phase))onAction('phase',+d.phase);
   if(d.change!=null){show=!view?.pair;onAction("change")}
   if(d.shoreCsv!=null&&view)onAction("shoreCsv",view);
   if(d.coast)onAction("coast");
   if(d.example!=null){
     const ex=examples[+d.example];
     other=ex.years[1];show=true;
     onAction('example',ex);
   }
   if(d.visit!=null)onAction('visit',cases[+d.visit].xy);
   if(d.tell!=null)onAction('story',+d.tell);
   if(d.swap)onAction('swap',other);
 };
 panel.onchange=e=>{
   if(e.target.id==='mapYear')onAction("year",+e.target.value);
   if(e.target.id==='then19'){other=+e.target.value;onAction('refresh')}};
 return {render,clearPair(){show=false},get pair(){return view?.pair},get regionalMilet(){return view?.name==="milet"},get report(){return view?.report},near:pt=>nearby(pt)>=0,get other(){return other},set other(n){other=n},
   find(s){return cases.find(c=>c.names.split(' · ').some(v=>key(v)===key(s))||key(s)===key(c.names))?.xy}};
}
