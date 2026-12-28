// Only display images use the common land and sea palette. Elevations and
// comparison masks never enter this operation.
export const theme=()=>document.body.classList.contains("night")?"night":document.body.dataset.space;
const oceans={night:[18,53,68],research:[202,214,218],day:[184,208,213]};
export const ocean=()=>oceans[theme()]||oceans.day;
export function feather(im,kind,style=theme()){
 const c=typeof document==="undefined"?new OffscreenCanvas(im.width,im.height):document.createElement("canvas"),w=c.width=im.width,h=c.height=im.height;
 const g=c.getContext("2d");
 g.drawImage(im,0,0);
 if(kind){
   const img=g.getImageData(0,0,w,h),p=img.data,water=oceans[style]||oceans.day;
   const local=kind==="local",night=style==="night";
   const low=night?[63,86,79]:[168,181,154],high=night?[114,112,94]:[184,173,152];
   for(let i=0;i<p.length;i+=4){
     // Recognise the rendered water tint, not a hydrological classification.
     const blue=Math.max(0,Math.min(1,(p[i+2]-p[i]-15)/42));
     const light=.25*p[i]+.65*p[i+1]+.10*p[i+2];
     const slope=Math.max(0,Math.min(1,(p[i]-p[i+1]+20)/32));
     const relief=(light-(local?179:90)-slope*(local?6:45))*(night?.55:.72);
     for(let k=0;k<3;k++){
       const land=low[k]+(high[k]-low[k])*slope+relief;
       p[i+k]=land+(water[k]-land)*blue;
     }
   }
   g.putImageData(img,0,0);
 }
 // Smoothstep, with zero derivative at the inner and outer edges.
 g.globalCompositeOperation="destination-in";
 const margin=kind==="regional"?.22:.135;
 for(const fade of [g.createLinearGradient(0,0,w,0),g.createLinearGradient(0,0,0,h)]){
   for(let i=0;i<=24;i++){
     const x=i/24,a=x*x*(3-2*x),color="rgba(0,0,0,"+a+")";
     fade.addColorStop(margin*x,color);fade.addColorStop(1-margin*x,color);
   }
   g.fillStyle=fade;g.fillRect(0,0,w,h);
 }
 return c;
}
// Only colour processing goes to the worker. Never transfer source DEMs.
async function prepareShade(im,kind,style){
 let worker;
 try{
   if(typeof OffscreenCanvas!=="undefined" && typeof Worker!=="undefined"){
     worker=new Worker(new URL("./shade-worker.js?v=19.2",import.meta.url),{type:"module"});
     const bitmap=await createImageBitmap(im);
     return await new Promise((resolve,reject)=>{
       worker.onmessage=e=>resolve(e.data);
       worker.onerror=worker.onmessageerror=reject;
       worker.postMessage({bitmap,kind,style},[bitmap]);
     });
   }
 }catch{}finally{worker?.terminate()}
 return feather(im,kind,style);
}
export async function display(im,kind,style=theme()){
 let copy=await prepareShade(im,kind,style);
 return ()=>{
   if(style!==theme()){
     copy.close?.();style=theme();copy=feather(im,kind,style);
   }
   return copy;
 };
}
// Raster-derived terrain within the existing atlas mesh. See METHODS.md V15.
export function relief(api,t,active,refresh){
  const q=new URLSearchParams(location.search),root=document.getElementById("geoNote");
  let site=["efes","milet"].includes(q.get("terrain"))?q.get("terrain"):"",
      lines=q.get("lines")!=="0",factor=[1,2,3].includes(+q.get("ex"))?+q.get("ex"):2;
  const cache={},badge=document.createElement("div");
  document.getElementById("guide").append(badge);
  const enabled=()=>!!site&&active(8);
  function image(path){
    return new Promise((ok,fail)=>{
      const im=new Image(); im.onload=()=>ok(im);im.onerror=fail;
      im.src="./terrain/"+path;
    });
  }
  function pixels(im){
    const c=document.createElement("canvas");
    c.width=im.width;c.height=im.height;
    const g=c.getContext("2d");
    g.drawImage(im,0,0);
    return g.getImageData(0,0,c.width,c.height);
  }
  function ink(im){
    const data=pixels(im),a=data.data,c=document.createElement("canvas");
    c.width=im.width;c.height=im.height;
    for(let i=0;i<a.length;i+=4){
      a[i+3]=a[i];a[i]=56;a[i+1]=40;a[i+2]=26;
    }
    c.getContext("2d").putImageData(data,0,0);
    return c;
  }
  let bounds;
  function warm(id){
    if(navigator.connection?.saveData || navigator.deviceMemory<=2)return;
    if(!["research","landscape"].includes(document.body.dataset.space))return;
    if(!cache[id])load(id);
  }
  function selectSite(id){
    site=id;
    // The Miletus preset includes the BHT inset. Start it alongside the grid.
    if(id==="milet" && lines){
      load(id);
      if(!cache[id].failed)loadInk(id,cache[id],"north");
    }
  }
  async function load(id){
    if(!id||cache[id])return;
    const entry=cache[id]={pending:true};
    if(lines)loadInk(id,entry,"contour");
    try{
      const [meta,z,shade]=await Promise.all([
        (bounds??=fetch("./terrain/bounds.json").then(r=>r.json())),image(id+".png"),image(id+".webp").then(im=>display(im,"local",site===id||theme()==="night"?theme():"landscape")),
      ]);
      const {data}=pixels(z),height=new Uint16Array(z.width*z.height);
      for(let i=0;i<height.length;i++)height[i]=(data[4*i]<<8)+data[4*i+1];
      Object.assign(entry,{height,W:z.width,H:z.height,box:meta[id].box,shade,pending:false});
    }catch{bounds=null;if(site!==id){delete cache[id];return}cache[id]={failed:true}}
    if(site===id&&enabled()){status();api.paint(false)}
  }
  // Optional contours can fail independently of the elevation model.
  async function loadInk(id,d,key){
    if(d[key] || d[key+"Busy"] || d[key+"Error"])return;
    d[key+"Busy"]=true;
    try{
      const im=await image(key==="north"?"north.png":id+"-lines.png");
      d[key]=feather(ink(im));
    }catch{d[key+"Error"]=true}
    finally{d[key+"Busy"]=false}
    if(site===id && cache[id]===d && enabled() && lines && !d.pending){
      status();api.paint(false);
    }
  }
  function status(){
    badge.hidden=!enabled();
    if(!enabled())return;
    let d=cache[site];
    badge.textContent=d?.failed?t("Terrain unavailable","Arazi yüklenemedi"):d?.pending?"…":
      (site==="milet"?t("Miletus · edited Pléiades terrain, 2 m grid","Milet · düzenlenmiş Pléiades, 2 m hücre"):
      t("Ephesus · modern Copernicus surface, ≈30 m","Efes · güncel Copernicus yüzeyi, ≈30 m"))+
      " · "+factor+"×"+(lines?(site==="milet"?" · 5 m / BHT":" · 20 m"):"");
    if(lines && d && !d.pending && !d.failed){
      if(d.contourError || (d.northError && d.northVisible))badge.textContent+=t(" · Contours unavailable"," · Eğriler yüklenemedi");
      else if(!d.contour || (d.northVisible&&!d.north))badge.textContent+=" …";
    }
  }
  function ui(){
    if(enabled())load(site);
    status();
    if(!enabled())return "";
    return '<div style="padding:8px 0"><label><input id="terrainLines" type="checkbox" '+(lines?"checked":"")+'> '+
      t("Contours","Eş yükselti eğrileri")+'</label><div class="row">'+[1,2,3].map(n=>'<button data-ex="'+n+'" class="'+(n===factor?"on":"")+'">'+n+'×</button>').join("")+
      (site==="milet"?'<button data-dem="north">'+t("North · BHT","Kuzey · BHT")+'</button>':'')+
      '<button data-dem="off">'+t("Back to shores","Kıyıya dön")+'</button></div><small>'+
      t("Vertical exaggeration. Fixed surface within frame. Historical water and comparison fills are hidden. ","Düşey abartı. Çerçeve içindeki yüzey tarihle değişmez. Tarihsel su ve karşılaştırma dolguları gizli. ")+
      (site==="milet"?t("5 m contours. North inset uses separate BHT contours, which can cross model water. Tap land for height. Miletgrabung 2022 · CC BY-NC-SA 4.0.","5 m aralık. Kuzeydeki BHT eğrileri model suyunu kesebilir. Yükseklik için karaya dokun. Miletgrabung 2022 · CC BY-NC-SA 4.0."):
      t("Tap land for height. 20 m contours. Copernicus GLO-30 DSM includes vegetation and buildings.","Yükseklik için karaya dokun. 20 m aralık. Copernicus GLO-30 yüzeyi bitki ve yapıları içerir."))+
      ' <a target="_blank" rel="noreferrer" href="https://github.com/Sicilyali/anadolu-zaman-atlasi/blob/main/METHODS.md#v15">'+t("Sources","Kaynaklar")+' ↗</a></small></div>';
  }
  root.addEventListener("change",e=>{
    if(e.target.id==="terrainLines"){lines=e.target.checked;
      if(lines&&cache[site]){
        cache[site].contourError=cache[site].northError=false;
      }
      status();api.paint(false)}
  });
  root.addEventListener("click",e=>{
    const {ex,dem}=e.target.dataset;
    if(ex){factor=Number(ex);refresh();api.paint(false)}
    if(dem==="north"){lines=true;refresh();api.paint(false);api.place(27.2803,37.53358,.011,0,.53)}
    if(dem==="off"){site="";refresh();api.paint(false)}
  });
  function height(x,y,base,span,probe=false){
    const d=cache[site];
    if(!d?.height||!enabled())return base;
    const [l,b,r,n]=d.box;
    if(x<=l||x>=r||y<=b||y>=n)return base;
    const {W,H,height:a}=d;
    const u=Math.max(0,Math.min(W-1.0001,(x-l)/(r-l)*W-.5)),
      v=Math.max(0,Math.min(H-1.0001,(n-y)/(n-b)*H-.5));
    const i=Math.floor(u),j=Math.floor(v),k=j*W+i,f=u-i,h=v-j;
    const z=((1-h)*((1-f)*a[k]+f*a[k+1])+h*((1-f)*a[k+W]+f*a[k+W+1]))*.1;
    if(probe)return z;
    const blend=Math.min(1,u/(W*.04),v/(H*.04),(W-1-u)/(W*.04),(H-1-v)/(H*.04));
    return base+(z*factor/111000-base)*blend;
  }
  function paint(g,S,view){
    const d=cache[site];
    if(!enabled()||!d?.height)return;
    const [l,b,r,n]=d.box;
    if(r<view.x||l>view.x+view.w||n<view.y-view.h||b>view.y)return;
    g.save();g.scale(1,-1);g.setLineDash([]);

    g.drawImage(d.shade(),l,-n,r-l,n-b);
    if(lines){
      if(d.contour)g.drawImage(d.contour,l,-n,r-l,n-b);
      else loadInk(site,d,"contour");
      const box=[27.27566,-37.53651,.00927,.00583];
      const [x,y,w,h]=box;
      const visible=site==="milet" && api.camera()[2]<.09 &&
        x+w>=view.x && x<=view.x+view.w && -y>=view.y-view.h && -y-h<=view.y;
      if(d.northVisible!==visible){d.northVisible=visible;status()}
      if(visible){
        if(d.north)g.drawImage(d.north,...box);
        else loadInk(site,d,"north");
      }
    }
    g.restore();
  }
  function inspect(x,y){
    const z=height(x,y,null,0,true);
    if(z===null)return false;
    document.getElementById("geoPick").textContent=(site==="milet"?"Pléiades":"GLO-30")+" · "+
      (z>0?t("Model height ≈ ","Model yüksekliği ≈ ")+Math.round(z)+" m":t("Water or clipped zero","Su veya sıfıra kırpılan alan"))+
      " · "+y.toFixed(5)+", "+x.toFixed(5);
    return true;
  }
  return {height,paint,ui,warm,enabled,inspect,set:selectSite,get site(){return site},
    params:()=>enabled()?{terrain:site,lines:+lines,ex:factor}:{}};
}
