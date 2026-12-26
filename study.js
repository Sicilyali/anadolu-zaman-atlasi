const $=s=>document.getElementById(s),c=$('map'),g=c.getContext('2d'),q=new URLSearchParams(location.search)
let tr=q.get('lang')==='tr',y=+q.get('y')||1453,b=+q.get('b')||1699,m=+q.get('m')||0,d=q.get('d')==='1',x=+q.get('x')||31,v=+q.get('v')||39,z=+q.get('z')||39,pt=q.has('p')?q.get('p').split(',').map(Number):null
const t=(en,tu)=>tr?tu:en,put=(id,s)=>$(id).textContent=s,fmt=a=>a<0?t(-a+' BCE','MÖ '+-a):a===2026?t('Today','Bugün'):a,link=(n,u)=>'<a target="_blank" rel="noreferrer" href="'+u+'">'+n+' ↗</a>',C=link('Cliopatria','https://doi.org/10.1038/s41597-025-04516-9'),P=link('Padişahlar Atlası','https://doi.org/10.5281/zenodo.24258905'),ne=link('Natural Earth','https://naturalearthdata.com'),un=n=>'https://whc.unesco.org/en/list/'+n+'/',td=n=>'https://islamansiklopedisi.org.tr/'+n
const sites=[
['İzmir · Smyrna / Bayraklı',27.17,38.46,0,'https://izmir.ktb.gov.tr/EN-240340/smyrna-tepekule--bayrakli.html'],
['Efes · Ephesus',27.34,37.94,0,un(1018)],['Milet · Miletus',27.28,37.53,0,'https://www.britannica.com/place/Miletus'],['Sardes · Sardis',28.04,38.49,0,un(1731)],['Hattuşa · Hattusa',34.62,40.02,2,un(377)],['Ani',43.57,40.51,2,un(1518)],['Gordion',31.99,39.65,2,un(1669)],['İstanbul · Constantinople · Byzantion',28.98,41.01,1,un(356)],['Bursa · Prusa',29.06,40.18,1,un(1452)],['İznik · Nicaea',29.72,40.43,1,td('iznik')],['Malazgirt · Manzikert 1071',42.54,39.15,3,td('malazgirt-muharebesi')],['Ankara · Çubuk 1402',33,40.2,3,td('ankara-savasi')]]
const films=[[-1650,-1300],[200,395,600],[1097,1200,1237],[1299,1326,1453],[1453,1517,1699,1878,1914],[1914,1922,1923,1939]]
const notes={
'-1650':['Early Hittite heartland around Hattusa.','Hattuşa çevresindeki erken Hitit çekirdeği.'],
'-1300':['Hittite rule extended towards Syria.','Hitit egemenliği Suriye yönünde genişledi.'],
200:['Rome linked Anatolian provinces across the Mediterranean.','Roma, Anadolu eyaletlerini Akdeniz ağına bağladı.'],395:['After Theodosius died, his sons ruled the two halves.','Theodosius ölünce iki yarıyı oğulları yönetti.'],600:['Constantinople anchored the eastern empire.','Konstantinopolis doğu imparatorluğunun merkeziydi.'],1097:['The loss of Nicaea shifted Seljuk power inland.','İznik kaybedilince Selçuklu ağırlığı iç kesimlere kaydı.'],1200:['Konya was the political centre of Rum.','Konya Anadolu Selçuklularının siyasi merkeziydi.'],1237:['Kayqubad I died before the Mongol victory of 1243.','I. Alâeddin Keykubad 1243 Moğol zaferinden önce öldü.'],1299:['Traditional founding date, disputed.','Geleneksel kuruluş tarihi tartışmalıdır.'],1326:['Bursa became an Ottoman centre after its surrender.','Bursa teslim olunca Osmanlı merkezi oldu.'],1453:['Constantinople fell on 29 May, ending Byzantine rule.','29 Mayıs’ta İstanbul alındı ve Bizans yönetimi sona erdi.'],1517:['The conquest of Egypt ended the Mamluk sultanate.','Mısır’ın fethi Memlük Sultanlığı’nı sona erdirdi.'],1699:['Karlowitz transferred much of Ottoman Hungary to the Habsburgs.','Karlofça ile Osmanlı Macaristanı’nın çoğu Habsburglara geçti.'],1878:['Berlin recognised the independence of Romania, Serbia and Montenegro.','Berlin’de Romanya, Sırbistan ve Karadağ’ın bağımsızlığı tanındı.'],1914:['The empire entered World War I.','Osmanlı I. Dünya Savaşı’na girdi.'],1922:['The assembly abolished the sultanate.','Meclis saltanatı kaldırdı.'],1923:['The Republic was proclaimed on 29 October.','29 Ekim’de Cumhuriyet ilan edildi.'],1939:['Hatay joined Turkey.','Hatay Türkiye’ye katıldı.']}
const unzip=async s=>new Response(new Blob([Uint8Array.from(atob(s),a=>a.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).json()
function path(pp){let p=new Path2D;for(let poly of pp)for(let r of poly){p.moveTo(r[0],r[1]);for(let i=2;i<r.length;i+=2)p.lineTo(r[i],r[i+1]);p.closePath()}return p}
async function start(){
let s=await(await fetch('index.html')).text(),read=(a,h)=>JSON.parse(s.split(','+a+'=')[1].split(','+h+'=')[0]),[[keys,ch,,,zones],areas]=read('EXTRA','DATA'),[[dict,ep],fine]=read('DATA','IMAGES'),land=path(fine),rows=[],pa={},names=Object.fromEntries(read('CITYTEXT','EXTRA').trim().split('\n').map(l=>l.split('|').slice(0,2)))
for(let block of read('GLOBAL','CITYTEXT'))for(let [n,f,h,,,size,box,,,rings] of await unzip(block)){
if(n.startsWith('('))continue
let p=new Path2D
for(let r of rings){let a=0,b=0;for(let i=0;i<r.length;i+=2){a+=r[i];b+=r[i+1];p[i?'lineTo':'moveTo'](a/1000,b/1000)}p.closePath()}
rows.push({n,f,h,size,box,p})}
rows.sort((a,b)=>b.size-a.size)
for(let key of new Set(Object.values(keys)))pa[key]=path(await unzip(areas[key]))
const images=JSON.parse(s.split(',IMAGES=')[1].split('</script>')[0]),relief=new Image,dem=new Image
relief.src=images[3];dem.src=images[2];await Promise.all([dem.decode(),relief.decode()])
let dc=document.createElement('canvas').getContext('2d');dc.canvas.width=1096;dc.canvas.height=820;dc.drawImage(dem,0,0)
let elevations=sites.filter(r=>r[3]!==3).map(r=>dc.getImageData((r[1]-23)*1095/24,(46-r[2])*819/14,1,1).data[0]*20)
let heat
function turnover(){
let h=document.createElement('canvas').getContext('2d',{willReadFrequently:true});h.canvas.width=700;h.canvas.height=450
let counts=new Uint16Array(315000),prev
for(let k of Object.keys(pa).filter(k=>k<=1922)){
 h.resetTransform();h.clearRect(0,0,700,450);h.setTransform(10,0,0,-10,-50,550);h.fill(pa[k],'evenodd')
 let a=h.getImageData(0,0,700,450).data
 if(prev)for(let i=0;i<counts.length;i++){let j=i*4+3;if((a[j]>127)!==(prev[j]>127))counts[i]++}
 prev=a
}
let out=h.createImageData(700,450);counts.forEach((n,i)=>{if(n)out.data.set(n>3?[255,248,110,255]:n>1?[255,127,40,230]:[109,66,145,215],4*i)});h.putImageData(out,0,0);return h.canvas
}
let years=[...ep.slice(0,15).map(r=>+r[0].replace('MÖ ','-')),...Array.from({length:624},(_,i)=>1299+i),1923,1938,1939,2026]
if(![0,1,2].includes(m))m=0;if(!years.includes(y))y=1453;if(!keys[b]||b>1922)b=1699
let extra={}
for(let [i,a] of [[0,-1650],[25,1923],[26,1938],[27,1939]])extra[a]=ep[i][3].filter(([id])=>['hit','tur','hat'].includes(id)).map(([id,,pp])=>({n:({hit:'Hittite core',tur:'Türkiye',hat:'Hatay'})[id]+' *',p:path(pp),f:a,h:a}))
let modern=ep.at(-1)[3].map(([id,,pp])=>({n:dict[id][0],p:path(pp),f:2026,h:2026})),world=a=>a===2026?modern:rows.filter(r=>r.f<=a&&a<=r.h&&!(extra[a]&&['Ottoman Empire','Republic of Turkey'].includes(r.n))).concat(extra[a]||[]),ott=a=>world(a).filter(r=>r.n==='Ottoman Empire'),A,B,W,H,S,L,R,timer,anim,report='',history=[],enabled=[true,false,false,false,false,false],mask=document.createElement('canvas').getContext('2d')
const hit=(p,a,b)=>p&&mask.isPointInPath(p,a,b,'evenodd'),label=r=>tr&&names[r.n]||r.n,opts=(id,l,i)=>{$(id).innerHTML=l.map((n,j)=>'<option value="'+j+'">'+n+'</option>').join('');$(id).selectedIndex=i}
function ui(){
document.documentElement.lang=tr?'tr':'en'
put('lang',tr?'English':'Türkçe');put('share',t('Copy link','Bağlantıyı kopyala'));put('sub',t('Explore the changing political landscape of Anatolia.','Anadolu’nun değişen siyasi coğrafyasını keşfet.'))
opts('mode',[t('Two sources · Ottoman','İki kaynak · Osmanlı'),t('Two dates · Ottoman','İki tarih · Osmanlı'),t('Political atlas','Siyasi atlas')],m)
opts('year',years.map(fmt),years.indexOf(y));opts('other',years.slice(15,-4),b-1299);$('track').max=years.length-1
$('search').placeholder=t('Find Smyrna, İznik…','Smyrna, İznik ara…');$('names').innerHTML=sites.map(r=>'<option>'+r[0]+'</option>').join('')
put('ls',t('Places across periods','Dönemler boyunca yerler'));$('layers').innerHTML=[t('Ancient cities','Antik kentler'),t('Settlements','Yerleşimler'),t('Heritage','Miras'),t('Battles · vicinity','Savaşlar · çevre'),t('Relief · Mapzen','Rölyef · Mapzen'),t('PA turnover · 1299–1922','PA değişim · 1299–1922')].map((n,i)=>'<label><input type=checkbox '+(enabled[i]?'checked':'')+'>'+n+'</label> ').join('')
$('layers').innerHTML+='<p><small>'+t('PA changes per cell · purple 1, orange 2–3, yellow 4+. Modern elevation of 10 sample sites (m), below 250 / 250–999 / 1000+','Hücrede PA değişimi · mor 1, turuncu 2–3, sarı 4+. 10 örnek yerin güncel yükseltisi (m), 250 altı / 250–999 / 1000+')+' → '+[elevations.filter(n=>n<250).length,elevations.filter(n=>n>=250&&n<1000).length,elevations.filter(n=>n>=1000).length].join(' / ')+'</small></p>'
put('cs',t('Cinematic mode','Sinema modu'));opts('film',tr?['Hitit','Roma','Selçuklu','Kuruluş','Genişleme ve daralma','Cumhuriyet']:['Hittites','Rome','Seljuks','Ottoman origins','Expansion & retreat','Republic'],Math.max(0,$('film').selectedIndex))
put('ms',t('Sources & limitations','Kaynaklar ve sınırlamalar'));put('cite',t('Export citation','Atıf indir'))
$('methods').innerHTML=C+' · '+P+' · '+ne+'<p>'+t('Generalised modern coast. Dashed lines are approximate. Dots mark changes with uncertain dates. No independent specialist review. Place markers are approximate and timeless.','Genelleştirilmiş modern kıyı. Kesikler yaklaşık sınır, noktalar tarihi belirsiz değişimdir. Bağımsız uzman incelemesi yok. Yer işaretleri yaklaşık ve dönemden bağımsızdır.')+'</p>'
refresh()}
const green='#279e7c',orange='#e79435',purple='#ac83cf',white='#eae6db'
function draw(){
W=c.clientWidth;H=c.clientHeight;let k=Math.min(2,devicePixelRatio);c.width=W*k;c.height=H*k;S=W/z;L=x-z/2;R=v+H*.39/S
function base(ctx){ctx.setTransform(k*S,0,0,-k*S/.78,-L*S*k,R*S*k/.78)}
function fill(p,color){if(p){g.fillStyle=color;g.fill(p,'evenodd')}}
function edge(p,col,dash=[5,3]){if(!p)return;g.strokeStyle=col;g.lineWidth=1.25/S;g.setLineDash(dash.map(n=>n/S));g.stroke(p)}
base(g);fill(land,'#405356')
let w=world(y)
for(let r of w){if(r.n==='Ottoman Empire'&&m!==2)continue
let hue=[...r.n].reduce((h,a)=>(h*31+a.charCodeAt())%360,0);fill(r.p,'hsl('+hue+' 26% 34%)');edge(r.p,'#d6d8c17d')}
if(m!==2){
if(d&&A&&B){
fill(A,orange);fill(B,purple);g.save();g.clip(A,'evenodd');fill(B,green);g.restore()
edge(A,'#fff');edge(B,'#171b30',[1,2])
}else{
for(let i of [0,1]){g.save();g.resetTransform();let cut=c.width*$('split').value/100;g.beginPath();g.rect(i?cut:0,0,i?c.width-cut:cut,c.height);g.clip();base(g);let p=i?B:A;if(!p)fill(land,white);else{fill(p,i?purple:orange);edge(p,'#fff')}g.restore()}
g.resetTransform();g.fillStyle=white;g.fillRect(c.width*$('split').value/100,0,2*k,c.height);base(g)}
for(let r of ch[y]||[])if(r[6]!=='confirmed'&&zones[r[0]])edge(path(zones[r[0]]),'yellow',[1,2])
}
if(enabled[4]||enabled[5]){g.save();g.scale(1,-1);if(enabled[4]){g.globalAlpha=.45;g.globalCompositeOperation='overlay';g.drawImage(relief,23,-46,24,14);g.globalCompositeOperation='source-over';g.globalAlpha=1}if(enabled[5])g.drawImage(heat??=turnover(),5,-55,70,45);g.restore()}
g.setTransform(k,0,0,k,0,0);g.font='bold 12px system-ui';g.lineWidth=3;g.strokeStyle='#142931';g.setLineDash([])
let taken=[]
for(let [n,a,h,i] of [...(pt?[['',...pt,4]]:[]),...sites]){
if(i!==4&&!enabled[i])continue
let u=(a-L)*S,j=(R-h)*S/.78;g.fillStyle=i===4?'#fff':'#ffdd93';g.beginPath();g.arc(u,j,i===4?7:4,0,7);g.fill();g.stroke()
if(!n||taken.some(([p,q])=>Math.abs(p-u)<80&&Math.abs(q-j)<16))continue
taken.push([u,j]);g.strokeText(n.split(' ·')[0],u+7,j);g.fillText(n.split(' ·')[0],u+7,j)}
}
function owners(a){return world(a).filter(r=>hit(r.p,...pt)).map(label).join(' / ')||'—'}
function refresh(){
if(!keys[y]||y>1922)m=2
$('mode').selectedIndex=m;$('track').value=$('year').selectedIndex=years.indexOf(y)
A=m===0?ott(y)[0]?.p:pa[keys[y]];B=pa[keys[m===1?b:y]]
$('other').hidden=m!==1;$('diff').hidden=m===2;$('diff').disabled=!A||!B;$('split').style.display=m===2||d&&A&&B?'none':'block'
put('diff',d&&A&&B?t('Split view','Bölünmüş ekran'):t('Show differences','Farkları göster'))
let left=m===0?'Cliopatria '+y:'A · '+y,right=m===0?'Padişahlar '+y:'B · '+b
put('legend',m===2?fmt(y)+' · '+(y===2026?'Natural Earth':'Cliopatria'):'◀ '+left+'   |   '+right+' ▶')
$('key').innerHTML=m!==2&&d&&A&&B?'<span style="color:#54d8ac">■ '+t('Both','Ortak')+'</span>　<span style="color:#ffb050">▰ '+t('Left only','Yalnız sol')+'</span>　<span style="color:#d6afff">◆ '+t('Right only','Yalnız sağ')+'</span>':t('– – Approximate · Click a point','– – Yaklaşık · Nokta seç')+(m!==2&&(!A||!B)?t(' · □ Missing layer',' · □ Katman yok'):'')
put('range',world(y).length+t(' records',' kayıt'))
let o=ott(y)[0],src=y===2026?ne:C+(o?' · '+o.f+'–'+o.h:'')+(keys[y]&&y<=1922&&m!==2?'<br>'+P+' · '+keys[y]+(m===1?' / '+keys[b]:''):'')
let html='<h2>'+fmt(y)+'</h2>'+(notes[y]?.[+tr]||'')+'<p>'+src+'</p>'
if(extra[y])html+='<p>* '+t('Atlas v5 · approximate editorial sketch','Atlas v5 · yaklaşık editoryal çizim')+'</p>';if(pt)html+='<small>'+world(y).filter(r=>hit(r.p,...pt)).map(r=>label(r)+' · '+fmt(r.f)+'–'+fmt(r.h)).join('<br>')+'</small>';if(m===1)html+='<p>'+b+' · '+(notes[b]?.[+tr]||'')+'</p>'
if(m!==2)html+='<small>'+t('Ottoman outlines only. Political scope unverified. Differences may reflect dependencies, scale or timing. Background at ','Yalnız Osmanlı çizimleri. Siyasi kapsam eşitliği doğrulanmadı. Farklar bağlılık, ölçek veya tarihten kaynaklanabilir. Altlık yılı ')+y+'.</small>'
if(pt){
let [a,h]=pt
let nearby=sites.map(r=>[r,111*Math.hypot((a-r[1])*Math.cos(h*Math.PI/180),h-r[2])]).sort((r,s)=>r[1]-s[1])
html+='<section><h3>'+t('The history beneath your feet','Seçtiğin noktanın tarihi')+'</h3>'+h.toFixed(3)+'°, '+a.toFixed(3)+'°<p>'+owners(y)+' · '+(y===2026?ne:C)+'</p>'
if(m!==2)html+=[A,B].map((p,i)=>(i?right:left)+' '+(!p?'—':hit(p,a,h)?t('inside','içinde'):t('outside','dışında'))).join('<br>')
html+='<p>'+nearby.slice(0,3).map(([r,n])=>link(r[0],r[4])+' ≈ '+Math.round(n)+' km').join('<br>')+'</p>'
if(nearby.some(([r,n])=>r===sites[1]&&n<35))html+=link(t('Ephesus · coastal sedimentation','Efes · kıyı birikimi'),'https://www.sciencedirect.com/science/article/pii/S104061821631521X')
history=[]
for(let j of years){let n=owners(j),p=j>=1299&&j<=1922?(hit(pa[keys[j]],a,h)?'✓':'×'):'—',l=history.at(-1);if(j>1299&&j<=1922&&n===l[2]&&p===l[3])l[1]=j;else history.push([j,j,n,p])}
let switches=history.filter((r,i)=>i&&r[2]!=='—'&&history[i-1][2]!=='—'&&r[2]!==history[i-1][2]&&r[0]<=1922).length
html+='<p>'+t('Observed label changes','Gözlenen ad değişimi')+' · '+switches+'</p>'
html+='<details><summary>'+t('Point history','Nokta geçmişi')+' · '+history.length+'</summary><small>Cliopatria / PA ✓ × · — '+t('no match','eşleşme yok')+'</small>'+history.map(([i,j,n,p])=>'<p><button data-y="'+i+'">'+fmt(i)+(i===j?'':'–'+j)+'</button> '+n+' · '+p+'</p>').join('')+'</details></section>'
}
if(ch[y]&&y<=1922)html+='<section><h3>'+t('Regional records · Turkish','Bölge kayıtları')+'</h3>'+ch[y].map(r=>'<p>'+ (r[6]!=='confirmed'?'⋯ '+r[6]+' ':'')+(r[4]?.startsWith('https://')?link(r[1],r[4]):r[1])+' · '+r[3]+'</p>').join('')+'</section>'
$('info').innerHTML=html+'<section id="area"></section>';draw();measure()
}
function measure(){
if(m===2||!A||!B)return
let totals=[0,0,0],u=mask.canvas;u.width=1400;u.height=900
function sample(p){mask.clearRect(0,0,u.width,u.height);mask.save();mask.setTransform(20,0,0,-20,-100,1100);mask.fill(p,'evenodd');mask.restore();return mask.getImageData(0,0,u.width,u.height).data}
let a=sample(A),h=sample(B)
for(let j=0;j<900;j++){let weight=30.91*Math.cos((55-(j+.5)/20)*Math.PI/180);for(let i=4*j*1400+3;i<4*(j+1)*1400;i+=4){let k=(a[i]>127?1:0)+(h[i]>127?2:0);if(k)totals[k-1]+=weight}}
$('area').innerHTML='<h3>'+t('Estimated footprint','Yaklaşık çizim alanı')+'</h3>'+[totals[0]+totals[2],totals[1]+totals[2],totals[2]].map((n,i)=>['A','B','A ∩ B'][i]+' ≈ '+(Math.round(n/100)*100).toLocaleString(tr?'tr':'en')+' km²').join('<br>')+'<p><small>5–75°E · 10–55°N · 0.05° · '+t('grid estimate, not sovereignty','ızgara tahmini, egemenlik ölçüsü değil')+'</small></p>'
}
function stop(){clearInterval(timer);cancelAnimationFrame(anim);timer=null;put('play','▶')}
function go(i){stop();y=years[Math.min(years.length-1,Math.max(0,i))];refresh()}
$('track').oninput=e=>go(+e.target.value);$('year').onchange=e=>go(e.target.selectedIndex)
$('next').onclick=()=>go(years.indexOf(y)+1);$('prev').onclick=()=>go(years.indexOf(y)-1)
$('mode').onchange=e=>{stop();m=e.target.selectedIndex;if(m!==2&&(y<1299||y>1922))y=1453;refresh()}
$('other').onchange=e=>{b=1299+e.target.selectedIndex;refresh()}
$('diff').onclick=()=>{d=!d;refresh()};$('split').oninput=draw;$('lang').onclick=()=>{tr=!tr;ui()}
$('layers').onchange=()=>{enabled=Array.from($('layers').querySelectorAll('input'),r=>r.checked);draw()}
$('info').onclick=e=>{if(e.target.dataset.y)go(years.indexOf(+e.target.dataset.y))}
$('search').oninput=e=>{let n=e.target.value.toLowerCase().replaceAll('̇',''),r=sites.find(r=>r[0].toLowerCase().replaceAll('̇','').includes(n));if(r&&n.length>=3){stop();pt=[x=r[1],v=r[2]];z=9;refresh()}}
let drag
c.onpointerdown=e=>{stop();drag=[e.offsetX,e.offsetY,x,v];c.setPointerCapture(e.pointerId)}
c.onpointermove=e=>{if(drag){x=drag[2]-(e.offsetX-drag[0])/S;v=drag[3]+(e.offsetY-drag[1])*.78/S;draw()}}
c.onpointerup=e=>{if(drag&&Math.hypot(e.offsetX-drag[0],e.offsetY-drag[1])<4){pt=[L+e.offsetX/S,R-e.offsetY*.78/S];refresh()}drag=null}
c.onpointercancel=()=>drag=null
function zoom(f){stop();z=Math.max(1,Math.min(340,z*f));draw()}
$('plus').onclick=()=>zoom(.7);$('minus').onclick=()=>zoom(1.4);c.onwheel=e=>{e.preventDefault();zoom(e.deltaY>0?1.15:.87)}
$('home').onclick=()=>{stop();x=31;v=39;z=39;pt=null;refresh()}
$('play').onclick=()=>{if(timer)return stop();let steps=films[$('film').selectedIndex],i=0;pt=null;m=2;put('play','Ⅱ')
function tick(){if(i===steps.length)return stop();y=steps[i++];let a=x,h=v,l=z,start=performance.now(),end=y===1453?29:y===1326?29:34;refresh()
function move(now){let r=(1-Math.cos(Math.PI*Math.min(1,(now-start)/2000)))/2;x=a+(end-a)*r;v=h+(39-h)*r;z=l+((y===1453?15:y>1500?58:33)-l)*r;draw();if(r<1)anim=requestAnimationFrame(move)}anim=requestAnimationFrame(move)}
timer=setInterval(tick,3400);tick()}
const url=()=>location.origin+location.pathname+'?'+new URLSearchParams({lang:tr?'tr':'en',y,b,m,d:+d,x,v,z,...(pt?{p:pt.join(',')}:{})})
$('share').onclick=async()=>{try{await navigator.clipboard.writeText(url());put('share',t('Copied','Kopyalandı'))}catch{prompt('URL',url())}}
function save(n,s){let a=document.createElement('a');a.download=n;a.href=URL.createObjectURL(new Blob([s],{type:'text/plain;charset=utf-8'}));a.click()}
$('cite').onclick=()=>save('atlas.txt','Anatolia Through Time (v6). '+new Date().toISOString().slice(0,10)+'\n'+url()+'\n'+$('info').innerText+'\n'+Array.from($('info').querySelectorAll('a'),a=>a.href).join('\n'))
$('csv').onclick=()=>save('atlas.csv',pt?'lon,lat,start,end,Cliopatria_or_modern_NaturalEarth,PA\n'+history.map(r=>[...pt,...r].map(n=>JSON.stringify(n)).join(',')).join('\n'):'year,source,start,end,name\n'+world(y).map(r=>[y,y===2026?'Natural Earth':r.n.endsWith('*')?'Atlas v5':'Cliopatria',r.f,r.h,JSON.stringify(r.n)].join(',')).join('\n'))
window.onresize=draw;ui();$('load').remove()
}
start().catch(e=>{put('load',e.message);console.error(e)})
