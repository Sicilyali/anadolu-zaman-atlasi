// Display copies only. Never pass DEM samples, core coordinates or analytical masks.
export function feather(im,base=false){
 const c=document.createElement("canvas"),w=c.width=im.width,h=c.height=im.height;
 const g=c.getContext("2d");
 g.drawImage(im,0,0);
 if(base){
   // Bring the regional hillshade into the atlas palette without modifying source imagery.
   const img=g.getImageData(0,0,w,h),p=img.data;
   for(let i=0;i<p.length;i+=4){
     const sea=p[i+2]>p[i]+24;
     const rgb=sea?[184,208,213]:p[i+1]>p[i]+4?[168,181,154]:p[i]<136?[184,173,152]:[233,227,213];
     const ratio=sea?.86:.49;
     for(let k=0;k<3;k++)p[i+k]=p[i+k]*(1-ratio)+rgb[k]*ratio;
   }
   g.putImageData(img,0,0);
 }
 g.globalCompositeOperation="destination-in";
 for(const fade of [g.createLinearGradient(0,0,w,0),g.createLinearGradient(0,0,0,h)]){
   for(const [x,a] of [[0,0],[.025,.15],[.065,.85],[.09,1],[.91,1],[.935,.85],[.975,.15],[1,0]])fade.addColorStop(x,"rgba(0,0,0,"+a+")");
   g.fillStyle=fade;g.fillRect(0,0,w,h);
 }
 return c;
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
  async function load(id){
    if(!id||cache[id])return;
    cache[id]={pending:true};
    try{
      const [meta,z,shade,contour,north]=await Promise.all([
        fetch("./terrain/bounds.json").then(r=>r.json()),image(id+".png"),image(id+".webp"),
        image(id+"-lines.png"),id==="milet"?image("north.png"):null
      ]);
      const {data}=pixels(z),height=new Uint16Array(z.width*z.height);
      for(let i=0;i<height.length;i++)height[i]=(data[4*i]<<8)+data[4*i+1];
      cache[id]={height,W:z.width,H:z.height,box:meta[id].box,shade:feather(shade),contour:feather(ink(contour)),north:north&&feather(ink(north))};
    }catch{cache[id]={failed:true}}
    if(site===id&&enabled()){status();api.paint(false)}
  }
  function status(){
    badge.hidden=!enabled();
    if(!enabled())return;
    let d=cache[site];
    badge.textContent=d?.failed?t("Terrain unavailable","Arazi yüklenemedi"):d?.pending?"…":
      (site==="milet"?t("Miletus · edited Pléiades terrain, 2 m grid","Milet · düzenlenmiş Pléiades, 2 m hücre"):
      t("Ephesus · modern Copernicus surface, ≈30 m","Efes · güncel Copernicus yüzeyi, ≈30 m"))+
      " · "+factor+"×"+(lines?(site==="milet"?" · 5 m / BHT":" · 20 m"):"");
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
    if(e.target.id==="terrainLines"){lines=e.target.checked;status();api.paint(false)}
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
  function paint(g,S){
    const d=cache[site];
    if(!enabled()||!d?.height)return;
    const [l,b,r,n]=d.box;
    g.save();g.scale(1,-1);g.setLineDash([]);
    if(document.body.classList.contains("night"))g.filter="brightness(62%)";
    g.drawImage(d.shade,l,-n,r-l,n-b);
    if(lines){
      g.drawImage(d.contour,l,-n,r-l,n-b);
      if(d.north&&api.camera()[2]<.09){
        const box=[27.27566,-37.53651,.00927,.00583];
        g.drawImage(d.north,...box);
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
  return {height,paint,ui,enabled,inspect,set:id=>{site=id},get site(){return site},
    params:()=>enabled()?{terrain:site,lines:+lines,ex:factor}:{}};
}
