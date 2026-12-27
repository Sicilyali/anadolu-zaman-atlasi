// English equivalents of the existing atlas key dates, indexed by calendar year.
export const captions={
 '-1650':'The rise of Hattusa','-1300':'Hittite expansion westward','-700':'Phrygia and Urartu','-560':'Both banks of the Halys','-500':'Persian rule','-323':'Alexander’s legacy','-89':'Campaigns of Mithridates',
 200:'Rome’s eastern frontier',395:'Two imperial courts',600:'Eastern Rome and the Sasanians',900:'Frontiers along the Taurus',1025:'Final year of Basil II',1097:'Siege of Nicaea',1200:'Seljuk Anatolia',1237:'Seljuks on two seas',
 1299:'Söğüt and its surroundings',1300:'Osman I',1326:'Capture of Bursa',1331:'Capture of Nicaea',1340:'Orhan',1354:'From Gallipoli into Rumelia',1361:'Around Edirne',1389:'Battle of Kosovo',1396:'Battle of Nicopolis',1402:'Battle of Ankara',1413:'End of the Interregnum',1451:'Mehmed II',1453:'Capture of Constantinople',1461:'Black Sea coast',1462:'Capture of Lesbos',1473:'Battle of Otlukbeli',1512:'Selim I',1514:'Battle of Chaldiran',1516:'Battle of Marj Dabiq',1517:'Egyptian campaign',1520:'Janbirdi al-Ghazali revolt',1526:'Battle of Mohács',1534:'Capture of Baghdad',1541:'Province of Buda',1571:'Cyprus and Lepanto',1590:'Treaty of Constantinople',1596:'Capture of Eger',1600:'Capture and defence of Kanizsa (1600–01)',1639:'Treaty of Zuhab',1669:'End of the Cretan campaign',1683:'Second siege of Vienna',1686:'Loss of Buda',1699:'Treaty of Karlowitz',1718:'Treaty of Passarowitz',1739:'Treaty of Belgrade',1774:'Treaty of Küçük Kaynarca',1829:'Treaty of Adrianople',1878:'Treaty of Berlin',1882:'British occupation of Egypt',1912:'Tripolitania and the Balkans',1913:'End of the Balkan Wars',1918:'Armistice of Mudros',1919:'Occupation and resistance',1920:'Assembly in Ankara',1921:'Treaty of Ankara',1922:'Abolition of the sultanate',1923:'Ankara becomes the capital',1938:'State of Hatay',1939:'Hatay joins Turkey',2026:'Republic of Türkiye'
};
export function workspace(t,q,choose){
 const names=['explore','stories','research','landscape','networks'];
 const pane=document.querySelector('aside'),bar=document.createElement('div');
 bar.id='spaces';pane.insertBefore(bar,document.getElementById('tools'));
 let night=q.get('night')==='1';
 const controls=document.createElement("div");
 controls.id="design19";document.getElementById("lab").prepend(controls);
 let style=['A','B','C'].includes(q.get('style'))?q.get('style'):'A',safe=q.get('safe')==='1';
 function render(name){
   document.body.dataset.design=style;
   document.body.classList.toggle("safe19",safe);
   const research=['research','landscape','networks'].includes(name);
   controls.innerHTML='<select id="style19" aria-label="'+t("Map style","Harita tarzı")+'">'+
    [t("Academic","Akademik"),t("Topographic","Topoğrafik"),t("Textured","Dokulu")].map((v,i)=>'<option '+('ABC'[i]===style?'selected':'')+' value="'+'ABC'[i]+'">'+'ABC'[i]+' · '+v+'</option>').join('')+'</select>'+
    '<button id="safe19" aria-pressed="'+safe+'">'+t('Colour safe','Renk erişimi')+'</button>'+
    '<button id="full19" aria-label="'+t('Full screen','Tam ekran')+'">⛶</button>'+
    (research?'<div class="row"><button data-area="research">'+t('Analysis','Analiz')+'</button><button data-area="landscape">'+t('Terrain','Arazi')+'</button><button data-area="networks">'+t('Networks','Ağlar')+'</button></div>':'');

   document.body.dataset.space=name;
   document.body.classList.toggle('night',night);
   bar.innerHTML=[t('Explore','Keşfet'),t('Stories','Hikâyeler'),t('Research','Araştır')].map((n,i)=>
    '<button data-space="'+names[i]+'" aria-pressed="'+((research?"research":name)===names[i])+'">'+n+'</button>').join('')+
    '<button id="night" aria-label="'+t('Night mode','Gece modu')+'" aria-pressed="'+night+'">'+(night?'☀':'☾')+'</button>';
 }
 controls.onchange=e=>{if(e.target.id==="style19"){style=e.target.value;render(document.body.dataset.space);choose(null)}};
 controls.onclick=async e=>{
   if(e.target.dataset.area)choose(e.target.dataset.area);
   if(e.target.id==="safe19"){safe=!safe;render(document.body.dataset.space);choose(null)}
   if(e.target.id==="full19")try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{e.target.textContent=t('Unavailable','Desteklenmiyor')}
 };
 bar.onclick=e=>{
   if(e.target.id==='night'){night=!night;render(document.body.dataset.space);choose(null)}
   else if(e.target.dataset.space)choose(e.target.dataset.space);
 };
 return {render,get params(){return {style,safe:+safe}},get night(){return night},names};
}
