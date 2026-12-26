export function guide(api,t,fmt){
 const panel=document.querySelector("aside"), handle=document.createElement("button");
 handle.id="sheet"; panel.prepend(handle);
 function label(){
   const folded=panel.classList.contains("fold");
   handle.textContent=folded?t("⌃ Open details","⌃ Bilgi panelini aç"):t("⌄ Collapse","⌄ Küçült");
   handle.setAttribute("aria-expanded",String(!folded));
 }
 new MutationObserver(label).observe(panel,{attributes:true,attributeFilter:["class"]});
 handle.onclick=()=>panel.classList.toggle("fold");
 let start;
 handle.onpointerdown=e=>{start=e.clientY;handle.setPointerCapture(e.pointerId)};
 handle.onpointerup=e=>{
   if(Math.abs(e.clientY-start)>22){
     panel.classList.toggle("fold",e.clientY>start);
     handle.onclick=null;setTimeout(()=>handle.onclick=()=>panel.classList.toggle("fold"),100);
   }
 };
 const box=document.createElement("section");box.id="guide";
 box.innerHTML='<strong id="phase"></strong><div id="chapter"></div>';
 document.body.append(box);
 const phase=box.firstChild, card=box.lastChild;
 let site=-1,step=0,amount=85;
 const dates=[[-560,200,900,1517,200],[-560,395,1025,1517,395]];
 function view(i,n){
   site=i;step=n;amount=85;return dates[i][n];
 }
 function render(y,active,titles){
   label();
   if(!active||site>=0&&dates[site][step]!==y)site=-1;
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
    t("The sacred cove connected the sanctuary area to the sea.","Kutsal koy, tapınak çevresini denize bağlıyordu."),
    t("The Cayster carried sediment into the bay. A canal connected the Roman harbour to the sea.","Küçük Menderes koya alüvyon taşıdı. Roma limanı denize bir kanalla bağlanıyordu."),
    t("The delta spread westward. Follow the shift towards Çanakgöl.","Delta batıya yayıldı. Liman faaliyetlerinin Çanakgöl yönüne kayışını izleyin."),
    t("As access to the old basin declined, landing places shifted towards the river.","Eski limana ulaşım zorlaştıkça yükleme noktaları akarsuya yaklaştı.")
   ];
   card.innerHTML='<p>'+(lines[step]||t("Fade in the satellite image over the model.","Uydu görüntüsünü modelin üzerine bindirin."))+'</p>'+
    (step===4?'<label>Sentinel-2 · 30.07.2025 <input type=range min=0 max=100 value="'+amount+'"></label><small id="credit">Contains modified Copernicus Sentinel data 2025</small>':'')+
    '<button data-step="-1" '+(!step?'disabled':'')+'>‹ '+t("Back","Geri")+'</button> '+(step+1)+' / 5 '+(step<4?'<button data-step="1">'+t("Next","İleri")+' ›</button> ':'')+'<button data-step="0">'+t("Exit","Kapat")+'</button>';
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
 return {render,view,satellite,card,close:()=>site=-1,get site(){return site},get step(){return step}};
}
