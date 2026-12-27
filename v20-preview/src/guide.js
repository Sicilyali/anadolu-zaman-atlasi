export function guide(api,t,fmt){
 const panel=document.querySelector("aside"), handle=document.createElement("button");
 handle.id="sheet"; panel.prepend(handle);
 const mobile=()=>matchMedia("(max-width:850px),(max-height:580px)").matches;
 const stage=()=>panel.classList.contains("fold")?0:panel.classList.contains("tall")?2:1;
 function sheet(n){
   panel.classList.toggle("fold",n===0);
   panel.classList.toggle("tall",n===2);
   if(!n)panel.scrollTop=0;
 }
 function label(){
   if(!stage()&&panel.classList.contains("tall"))panel.classList.remove("tall");
   handle.textContent=[t("⌃ Open panel","⌃ Paneli aç"),t("⌃ Expand","⌃ Genişlet"),t("⌄ Minimize","⌄ Küçült")][stage()];
   handle.setAttribute("aria-expanded",String(stage()>0));
 }
 new MutationObserver(label).observe(panel,{attributes:true,attributeFilter:["class"]});
 let start,drag=false;
 handle.onclick=e=>{if(!drag||!e.detail)sheet((stage()+1)%3);drag=false};
 handle.onpointerdown=e=>{start=e.clientY;drag=false;handle.setPointerCapture(e.pointerId)};
 handle.onpointerup=e=>{
   drag=Math.abs(e.clientY-start)>22;
   if(drag)sheet(Math.max(0,Math.min(2,stage()+Math.sign(start-e.clientY))));
 };
 const minimize=()=>{if(mobile()&&stage())sheet(0)};
 document.addEventListener("pointermove",e=>{if(e.buttons&&e.target.matches("canvas"))minimize()});
 document.addEventListener("wheel",e=>{if(e.target.matches("canvas"))minimize()},{passive:true});
 document.querySelector("nav").addEventListener("click",minimize);
 label();
 const box=document.createElement("section");box.id="guide";
 box.innerHTML='<strong id="phase"></strong><div id="chapter"></div>';
 document.body.append(box);
 const phase=box.firstChild, card=box.lastChild;
 let site=-1,step=0,amount=85,auto=false,timer;
 function pause(){auto=false;clearTimeout(timer)}
 function schedule(){
   clearTimeout(timer);
   if(auto&&step<4&&site>=0)timer=setTimeout(()=>card.querySelector('[data-step="1"]')?.click(),10000);
 }
 function toggle(){
   auto=!auto;
   const btn=card.querySelector('[data-auto]');
   if(btn)btn.textContent=auto?t("Pause","Duraklat"):t("Play","Oynat");
   schedule();
 }
 const dates=[[-560,200,395,900,200],[-560,395,1025,1517,395]];
 function view(i,n){
   if(site!==i||n===4)pause();site=i;step=n;amount=85;schedule();return dates[i][n];
 }
 function render(y,active,titles){
   label();
   if(!active||site>=0&&dates[site][step]!==y){site=-1;pause()}
   box.hidden=!active;
   card.hidden=site<0;
   if(!active)return;
   const names=[t("Ephesus","Efes"),t("Miletus","Milet")];
   phase.textContent=t("Year ","Yıl ")+fmt(y)+t("  ·  Coast model ","  ·  Kıyı modeli ")+titles.map((v,i)=>site<0||site===i?names[i]+" "+v:"").filter(Boolean).join(" / ");
   if(site<0)return;
   const lines=site?[
    t("The Lion Harbour opened onto the Latmian Gulf.","Aslanlı Liman, Latmos Körfezi’ne açılıyordu."),
    t("The Maeander deposited sediment in the gulf. The fourth-century outlet near Lade is debated.","Büyük Menderes körfeze alüvyon taşıdı. IV. yüzyıl ağzının Lade yakınındaki konumu tartışmalı."),
    t("As the delta advanced, open water around Miletus narrowed.","Delta ilerledikçe Milet çevresindeki açık deniz alanı daraldı."),
    t("At Balat, river transport replaced direct access to the sea.","Balat’ta denize doğrudan erişimin yerini nehir ulaşımı aldı.")
   ]:[
    t("The coast reached towards the sanctuary of Artemis. The blue area is a model of the former bay.","Kıyı Artemis Tapınağı çevresine kadar sokuluyordu. Mavi alan eski koyun yaklaşık modelidir."),
    t("The Roman harbour lay west of the city. A canal connected its shallow basin to the sea.","Roma limanı kentin batısındaydı. Sığlaşan havzayı denize bir kanal bağlıyordu."),
    t("The Cayster carried sediment into the bay. Farming and deforestation increased erosion. As alluvium accumulated, the coast moved west.","Küçük Menderes koya tortu taşıdı. Tarım ve ormansızlaşma erozyonu artırdı. Alüvyon biriktikçe kıyı batıya ilerledi."),
    t("Eph 244 · At 4.51 m below modern mean sea level, sample UGAMS 8223 dates to 256–402 cal CE. This dates the sample, not the shore.","Eph 244 · Güncel ortalama deniz seviyesinin 4,51 m altındaki UGAMS 8223 örneği kalibre MS 256–402 aralığına tarihlendi. Bu, örneğin yaşıdır. Kıyının kesin tarihi bilinmiyor.")
   ];
   if(!site)[lines[2],lines[3]]=[lines[3],lines[2]];
   const source=site?"https://tidsskrift.dk/pdia/article/download/24132/21170/55836":step===0?"https://whc.unesco.org/en/list/1018/":"https://doi.org/10.1002/esp.3914";
   const creditName=site?"Herda et al.":step===0?"UNESCO":"Stock et al.";
   if(!site&&step===2)lines[step]+=" "+t("The 200 CE model places Eph 276 on land, about 94 m from a wet cell.","MS 200 modeli Eph 276’yı karada, su hücresine yaklaşık 94 m uzakta gösterir.");
   const quiz=site?t("What narrowed the gulf?","Körfez neden daraldı?"):t("Why is the port inland?","Liman neden karada kaldı?");
   card.innerHTML='<div><button data-step="-1" '+(!step?'disabled':'')+'>‹ '+t("Back","Geri")+'</button> '+(step+1)+' / 5 '+(step<4?'<button data-step="1">'+t("Next","İleri")+' ›</button> <button data-auto="1">'+(auto?t("Pause","Duraklat"):t("Play","Oynat"))+'</button> ':'')+'<button data-step="0">'+t("Exit","Kapat")+'</button></div>'+
     '<p>'+(lines[step]||t("Slide between the ancient model and the modern delta.","Antik kıyı modeliyle günümüzdeki deltayı sürgüyle karşılaştır."))+'</p>'+
     '<small><a target="_blank" rel="noreferrer" href="'+source+'">'+creditName+' ↗</a> · <a target="_blank" rel="noreferrer" href="./METHODS.md">'+t("Model limits","Model sınırları")+'</a></small>'+
     (step===4?'<label>Sentinel-2 · 30.07.2025 <input type=range min=0 max=100 value="'+amount+'"></label><small id="credit">Contains modified Copernicus Sentinel data 2025</small><details><summary>'+quiz+'</summary>'+t("River sediment accumulated and the delta advanced.","Akarsuyun biriktirdiği tortular deltayı denize doğru ilerletti.")+'</details><details><summary>'+t("Is the model an exact survey?","Model kesin ölçüm mü?")+'</summary>'+t("No. Each phase is an estimate.","Hayır. Her evre bir tahmindir.")+'</details>':'');
   if(step===4)card.querySelector("input").oninput=e=>{amount=+e.target.value;api.paint(false)};
 }
 const images=[];
 function satellite(g){
   if(site<0||step!==4||!amount)return;
   const [name,x,n,w,h]=site?["milet",26.99,37.78,.70,.36]:["efes",27.18,38.05,.30,.16];
   if(!images[site]){
     const im=images[site]=new Image();
     im.onload=()=>{
       const canvas=document.createElement("canvas"),ctx=canvas.getContext("2d");
       const w=canvas.width=im.width,h=canvas.height=im.height;
       ctx.drawImage(im,0,0);ctx.globalCompositeOperation="destination-in";
       for(const gradient of [ctx.createLinearGradient(0,0,w,0),ctx.createLinearGradient(0,0,0,h)]){
         for(const f of [0,.055,.945,1]) gradient.addColorStop(f,f===0||f===1?"transparent":"black");
         ctx.fillStyle=gradient;ctx.fillRect(0,0,w,h);
       }
       images[name==="milet"?1:0]=canvas;api.paint(false);
     };
     im.onerror=()=>{if(card.querySelector("small"))card.querySelector("small").textContent=t("Image unavailable","Görüntü yüklenemedi")};
     im.src=name+".jpg";
   }
   const im=images[site];
   if(im instanceof HTMLCanvasElement){g.save();g.scale(1,-1);g.globalAlpha=amount/100;g.drawImage(im,x,-n,w,h);g.restore()}
 }
 return {render,view,satellite,card,toggle,close:()=>{site=-1;pause()},get site(){return site},get step(){return step}};
}
