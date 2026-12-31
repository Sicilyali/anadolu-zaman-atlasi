// Loaded only for a coordinate inside a regional model. An atlas snapshot
// and the model it uses are separate fields, including in the CSV.
const sheet=document.createElement('link');
sheet.rel='stylesheet';
sheet.href=new URL('./coast-history.css?v=20.11',import.meta.url);
document.head.append(sheet);

const methods='https://github.com/Sicilyali/anadolu-zaman-atlasi/blob/v20-next/METHODS.md';
export function card({pt,example,t,link,date,years,cell,y,other,coast,show}){
  const {name,phases,col,row}=cell;
  const ef=name==='efes',place=ef?t('Ephesus','Efes'):t('Miletus','Milet');
  const source=ef?'https://cnrs.hal.science/hal-04255653':'https://doi.org/10.11588/propylaeum.905.c11770';
  const dataset='https://github.com/Sicilyali/anadolu-zaman-atlasi/blob/v20-next/'+name;
  const model=p=>p.year===2026?t('Modern','Günümüz'):'≈ '+date(p.year);
  const cls=p=>p.water?t('Water','Su'):t('Land','Kara');
  const phase=n=>phases.findLast(p=>p.year<=n);
  const first=p=>years.find(n=>phase(n)===p);
  const a=phase(y),b=phase(other),valid=!!(a&&b&&a!==b);
  const bands={
    outside:t('Outside marked bands','Kuşak dışında'),
    change:t('Sensitive to phase choice','Evreye duyarlı'),
    edge:t('Coast edge cell','Kıyı hücresi'),
    registration:t('Registration scenario','Konum senaryosu'),
    unknown:t('Band unavailable','Kuşak verisi yok'),
    modern:t('Reference','Referans')
  };
  const grain=p=>'<i class="grain '+(p.water?'sea':'soil')+'" aria-hidden="true"></i>';
  const missing=t('No earlier model','Önceki model yok');
  const controls=(id,n,p)=>'<div class="pairCell"><label for="'+id+'">'+(id==='mapYear'?t('A · Map','A · Harita'):t('B · Compare','B · Karşılaştır'))+'</label>'+
    '<select id="'+id+'">'+years.map(v=>'<option value="'+v+'"'+(v===n?' selected':'')+'>'+date(v)+'</option>').join('')+'</select>'+
    (p?'<div>'+model(p)+'</div><b>'+grain(p)+cls(p)+'</b>':'<small>'+missing+'</small>')+'</div>';
  const desc=!a||!b?t('At least one year predates this model series.','Yıllardan en az biri ilk kıyı modelinden önce.') :
    a===b?t('Both years use the same model. Change cannot be inferred.','İki yıl da aynı modeli kullanıyor. Değişim ölçülemez.'):
    a.water===b.water?t('Same class at this point in both models.','Bu nokta iki modelde de aynı sınıfta.'):
    t('This point','Bu nokta')+' · '+cls(a)+' → '+cls(b);
  const changes=phases.slice(1).flatMap((p,i)=>phases[i].water===p.water?[]:
    [model(phases[i])+' → '+model(p)+' · '+cls(phases[i])+' → '+cls(p)]);
  const summary=changes.length?changes.join(' / '):t('All available models show ','Tüm evrelerde ')+cls(phases[0]).toLowerCase()+'.';
  const legend=t('Orange · water to land / Purple · land to water','Turuncu · sudan karaya / Mor · karadan suya');
  const caption=valid?place+' · A '+model(a)+' → B '+model(b)+' · '+legend:'';
  const pair=show&&coast&&valid?{name,other,caption}:null;
  const choose=p=>{
    const n=first(p),label=[p===a?'A':'',p===b?'B':''].filter(Boolean).join('·');
    const info=(label?label+' · ':'')+t('Show on map','Haritada göster')+' · '+date(n)+' / '+model(p)+' · '+cls(p)+' · '+bands[p.band];
    return '<button id="slot'+p.year+'" class="epoch" data-phase="'+n+'" data-mask="'+p.year+'" data-band="'+p.band+
      '" aria-pressed="'+(p===a)+'" title="'+info+'" aria-label="'+info+'">'+
      grain(p)+'<span><b>'+model(p)+'</b><em>'+cls(p)+'</em></span><small>'+bands[p.band]+'</small><strong>'+label+'</strong></button>';
  };
  const warning=t('Model estimates only. The exact year of change is unknown. No annual interpolation.','Modeller yaklaşık değer verir. Kesin değişim yılı bilinmiyor. Yıllık ara değer üretilmedi.');
  const html='<section id="shoreHistory" aria-label="'+t('Coastal history','Kıyı geçmişi')+'">'+
    '<h3>'+place+' · '+t('Coastal history','Kıyı geçmişi')+(example?' · '+example.code:'')+'</h3>'+
    '<div class="shoreKey">'+t('Regional model','Bölgesel model')+' · '+(ef?'≈ 30 m':'≈ 60 m')+' '+t('grid','ızgara')+'</div>'+
    '<div class="pairGrid">'+controls('mapYear',y,a)+'<button id="turnYears" data-swap="1" aria-label="'+t('Swap years','Yılları değiştir')+'">⇄</button>'+controls('then19',other,b)+'</div>'+
    '<div class="finding" role="status">'+desc+'</div>'+
    (valid?'<button data-change="1" id="paintChanges" aria-pressed="'+!!pair+'">'+(pair?t('Hide changes','Farkları gizle'):t('Show changes on map','Farkları haritada göster'))+'</button>':'')+
    (pair?'<small>'+legend+'</small>':'')+
    '<h4>'+t('One point through time','Noktanın zaman içindeki değişimi')+'</h4>'+
    '<div class="sequence">'+summary+'</div>'+
    '<small>'+t('Select a model to open the first map year that uses it.','Bir evre seçtiğinde o modeli kullanan ilk harita yılı açılır.')+'</small>'+
    '<div class="epochs">'+phases.map(choose).join('')+'</div>'+
    '<small>'+warning+'</small>'+
    (example?'<small>'+t('The coordinate datum is unconfirmed. Core dates do not establish when the coast moved.','Koordinat datumu teyit edilmedi. Sondaj tarihleri kıyının değişim yılını vermez.')+'</small>':'')+
    '<details id="shoreMethod"><summary>'+t('How to read the bands','Kuşaklar nasıl okunur?')+'</summary>'+
    '<p>'+t('An edge cell touches the opposite class. A sensitive cell changes class in an adjacent model. Unmarked cells can also be uncertain.','Kıyı hücresi karşı sınıfa komşudur. Evreye duyarlı hücre komşu bir modelde sınıf değiştirir. Kuşak dışında kalmak kesinlik sağlamaz.')+'</p>'+
    (!ef?'<p>'+t('The 811 m scenario applies only to the eastern guide around 300 CE. It gives no probability for this point.','811 m senaryosu yalnızca yaklaşık MS 300 evresindeki doğu kesimine aittir. Noktanın hata olasılığını vermez.')+'</p>':'')+
    '<p>'+t('Water may include lagoons or channels. Only regional masks are sampled. Modern means the atlas reference, not a survey taken in 2026.','Su sınıfı lagün veya kanal da içerebilir. Yalnızca bölgesel maskeler okunur. Günümüz, atlasın referans katmanıdır. 2026 tarihli bir arazi ölçümü değildir.')+'</p></details>'+
    '<div class="shoreRefs"><button data-shore-csv="1" id="phaseCsv">'+t('Phase CSV ↓','Evreler CSV ↓')+'</button>'+
    link(t('Method','Yöntem'),methods+'#coast-history')+' '+link(t('Regional study · ','Bölgesel çalışma · ')+(ef?'Brückner &amp; Stock':'Brückner'),source)+'</div></section>';
  const csv=()=>{
    const rows=[['site','longitude','latitude','column_0','row_0','map_year_a','map_year_b','model_year','reference','water_alpha_gt_127','band','first_map_year','model_a','model_b','mask','band_mask','method','regional_context']];
    for(const p of phases)rows.push([name,...pt,col,row,y,other,p.year,p.year===2026?'modern':'reconstruction',Number(p.water),p.band,first(p),Number(a===p),Number(b===p),dataset+'-sea.png',p.year===2026?'':dataset+'-bands.png',methods,source]);
    return rows.map(r=>r.join(',')).join('\r\n')+'\r\n';
  };
  const report=[place+(example?" · "+example.code:"")+' · '+pt.join(', '),'A · '+date(y)+' / '+(a?model(a)+' · '+cls(a):missing),
    'B · '+date(other)+' / '+(b?model(b)+' · '+cls(b):missing),desc,summary,warning,methods,source].join('\n');
  return {html,pair,csv,name,report};
}
