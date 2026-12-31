import C from "clipper-lib";
import {zipSync,strToU8} from "fflate";
import {jsPDF} from "jspdf";
import font from "dejavu-fonts-ttf/ttf/DejaVuSans.ttf";

const scale=1e7;
const point=(x,y)=>({X:Math.round(x*scale),Y:Math.round(y*scale)});
function decode(shape){
 if(!shape)throw Error("Missing polygon geometry");
 return (shape.world||shape.local.flat()).map(a=>{
   const ring=[];let x=0,y=0;
   for(let i=0;i<a.length;i+=2){
     if(shape.world){x+=a[i];y+=a[i+1];ring.push(point(x/1000,y/1000))}
     else ring.push(point(a[i],a[i+1]));
   }
   return ring;
 });
}
function intersect(subject,mask){
 const clip=new C.Clipper(C.Clipper.ioStrictlySimple),out=new C.PolyTree();
 if(!clip.AddPaths(subject,C.PolyType.ptSubject,true)||!clip.AddPaths(mask,C.PolyType.ptClip,true))return [];
 if(!clip.Execute(C.ClipType.ctIntersection,out,C.PolyFillType.pftEvenOdd,C.PolyFillType.pftEvenOdd))throw Error("Intersection failed");
 return C.JS.PolyTreeToExPolygons(out).map(p=>[p.outer,...p.holes]);
}
function coordinates(polys){
 return polys.map(poly=>poly.map((ring,i)=>{
   const xy=ring.map(p=>[p.X/scale,p.Y/scale]);
   if(C.Clipper.Orientation(ring)!==(i===0))xy.reverse();
   return [...xy,xy[0]];
 }));
}
function prepare(s,[lon,lat],whole){
 const {image,pxLon,pxLat,data}=s,w=image.width,h=image.height;
 const west=lon-w/2/pxLon,north=lat+h/2/pxLat,east=west+w/pxLon,south=north-h/pxLat;
 const frame=[[point(west,south),point(east,south),point(east,north),point(west,north)]];
 const land=intersect(decode({local:data.land}),frame),mask=land.flat();
 const areas=[],cities=[];
 for(const row of data.rows){
   const paths=decode(row.shape);
   let rings;
   if(whole){
     const clip=new C.Clipper(C.Clipper.ioStrictlySimple),out=new C.PolyTree();
     clip.AddPaths(paths,C.PolyType.ptSubject,true);
     clip.Execute(C.ClipType.ctUnion,out,C.PolyFillType.pftEvenOdd,C.PolyFillType.pftEvenOdd);
     rings=C.JS.PolyTreeToExPolygons(out).map(p=>[p.outer,...p.holes]);
   }else rings=intersect(paths,mask);
   const polygons=coordinates(rings);
   const props={scope:whole?"atlas":"frame",year:data.year,polity:row.name,source:row.source,record:row.record,
     model_year:row.id==="dynasty"?s.model:s.modern?2024:null,valid_from:row.from,valid_to:row.to,
     basis:s.modern?"generalised":"approximate",color:row.color,
     reference:row.source==="Cliopatria"?"https://doi.org/10.1038/s41597-025-04516-9":row.id==="dynasty"?"https://doi.org/10.5281/zenodo.24258905":s.modern?"https://www.naturalearthdata.com/":"https://github.com/Sicilyali/anadolu-zaman-atlasi/blob/v20-next/METHODS.md"};
   if(polygons.length)areas.push({type:"Feature",properties:props,geometry:{type:"MultiPolygon",coordinates:polygons}});
   if(row.city&&Number.isFinite(row.x)&&Number.isFinite(row.y)&&(whole||(row.x>=west&&row.x<=east&&row.y>=south&&row.y<=north)))
     cities.push({type:"Feature",properties:{year:data.year,city:row.city,polity:row.name,major:row.major?1:0,source:"Atlas centre inventory",record:row.record},geometry:{type:"Point",coordinates:[row.x,row.y]}});
 }
 return {...s,w,h,west,north,east,south,land:coordinates(land),areas,cities};
}

// Baseline little-endian GeoTIFF. The tie point describes the outer corner of pixel (0,0).
function tif({image,w,h,pxLon,pxLat,west,north}){
 const keys=[1,1,0,4,1024,0,1,2,1025,0,1,1,2048,0,1,4326,2054,0,1,9102];
 const fields=[[256,4,[w]],[257,4,[h]],[258,3,[8,8,8]],[259,3,[1]],[262,3,[2]],[273,4,[512]],[277,3,[3]],[278,4,[h]],[279,4,[w*h*3]],[284,3,[1]],[33550,12,[1/pxLon,1/pxLat,0]],[33922,12,[0,0,0,west,north,0]],[34735,3,keys]];
 const bytes=new Uint8Array(512+w*h*3),view=new DataView(bytes.buffer);
 const short=(p,n)=>view.setUint16(p,n,true),long=(p,n)=>view.setUint32(p,n,true);
 short(0,0x4949);short(2,42);long(4,8);short(8,fields.length);
 let offset=192;
 fields.forEach(([tag,type,values],i)=>{
   const entry=10+i*12,length=type===3?2:type===4?4:8,external=values.length*length>4;
   short(entry,tag);short(entry+2,type);long(entry+4,values.length);
   if(external)long(entry+8,offset);
   values.forEach((n,j)=>{
     const p=(external?offset:entry+8)+length*j;
     if(type===12)view.setFloat64(p,n,true);else (type===3?short:long)(p,n);
   });
   if(external)offset+=Math.ceil(values.length*length/8)*8;
 });
 const rgba=image.getContext("2d").getImageData(0,0,w,h).data;
 for(let i=0,j=512;i<rgba.length;i+=4){bytes[j++]=rgba[i];bytes[j++]=rgba[i+1];bytes[j++]=rgba[i+2]}
 return bytes;
}

const esc=x=>String(x).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"}[c]));
function vector(panels,view,t,opts,svg){
 const W=841.89,H=595.276,ink="#263c3b",line="#756958";
 const el=[`<svg xmlns="http://www.w3.org/2000/svg" width="297mm" height="210mm" viewBox="0 0 ${W} ${H}">`];
 const doc=svg?null:new jsPDF({orientation:"landscape",unit:"pt",format:"a4",compress:true,putOnlyUsedFonts:true,floatPrecision:4});
 if(doc){doc.addFileToVFS("Atlas.ttf",font);doc.addFont("Atlas.ttf","Atlas","normal");doc.setFont("Atlas")}
 function label(str,x,y,size=9,center=false,width=790){
   str=String(str);size=Math.min(size,width/Math.max(1,str.length*.61));
   if(svg)el.push(`<text x="${x}" y="${y}" font-size="${size}" font-family="DejaVu Sans,sans-serif" fill="${ink}" text-anchor="${center?"middle":"start"}">${esc(str)}</text>`);
   else doc.setTextColor(ink).setFontSize(size).text(str,x,y,{align:center?"center":"left"});
 }
 function shape(rings,fill,stroke=line,lw=.32){
   if(!rings.length)return;
   if(svg){
     const d=rings.map(r=>"M"+r.map(([x,y])=>x.toFixed(4)+" "+y.toFixed(4)).join("L")+"Z").join("");
     el.push(`<path d="${d}" fill="${fill}" fill-rule="evenodd" stroke="${stroke}" stroke-width="${lw}" stroke-linejoin="round"/>`);
   }else{
     doc.setDrawColor(stroke).setFillColor(fill).setLineWidth(lw).setLineJoin(1);
     for(const r of rings){doc.moveTo(...r[0]);for(let j=1;j<r.length;j++)doc.lineTo(...r[j]);doc.close()}
     doc.fillStrokeEvenOdd();
   }
 }
 function rect(x,y,w,h,color){shape([[[x,y],[x+w,y],[x+w,y+h],[x,y+h]]],color,color,.02)}
 rect(0,0,W,H,"#faf9f5");
 label(opts.title||t("Anatolia through time","Anadolu Zaman Atlası"),26,27,17,false,560);
 if(opts.author)label(t("Prepared by · ","Hazırlayan · ")+opts.author,26,42,9);
 if(opts.legend){label(t("★ Major centre    ● Other centre","★ Önemli merkez    ● Diğer merkez"),615,25,9);rect(615,37,22,.65,line);label(t("Approximate boundary","Yaklaşık sınır"),643,40,8)}
 panels.forEach((p,i)=>{
   const left=panels.length===1?32.145:26.145+i*401,top=71,k=.24,w=p.w*k,h=p.h*k;
   const xy=([x,y])=>[left+(x-p.west)*p.pxLon*k,top+(p.north-y)*p.pxLat*k];
   const draw=(ps,color)=>shape(ps.flatMap(poly=>poly.map(r=>r.map(xy))),color);
   label(p.name,left,61,13);
   label(p.model?"Padişahlar Atlası "+p.model+" / Cliopatria":p.modern?"Natural Earth 2024":t("Atlas compilation","Atlas derlemesi"),left+154,61,9);
   rect(left,top,w,h,"#b8d0d5");draw(p.land,"#e9e3d5");
   for(const f of p.areas){
     if(svg)el.push(`<g data-polity="${esc(f.properties.polity)}"><title>${esc(f.properties.polity)}</title>`);
     draw(f.geometry.coordinates,f.properties.color||"#ddd6c7");
     if(svg)el.push("</g>");
   }
   if(opts.grid)for(const vertical of [true,false]){
     const density=vertical?p.pxLon:p.pxLat,unit=10**Math.floor(Math.log10(350/density));
     const step=unit*[1,2,5,10].find(v=>v*unit*density>=350);
     const lo=vertical?p.west:p.south,hi=vertical?p.east:p.north;
     for(let j=Math.ceil(lo/step);j<=hi/step;j++){
       const val=j*step,[x,y]=xy([val,val]),s=Number(val.toFixed(7))+"°";
       if(vertical&&x>left+17&&x<left+w-17){rect(x,top,.22,h,"#929f9a");label(s,x,top+h+9,7,true)}
       if(!vertical&&y>top+10&&y<top+h-10){rect(left,y,w,.22,"#929f9a");label(s,left+2,y-2,7)}
     }
   }
   for(const f of p.cities){
     const [x,y]=xy(f.geometry.coordinates);
     if(x<left+4||x>left+w-4||y<top+4||y>top+h-4)continue;
     const major=f.properties.major;
     shape([Array.from({length:major?10:16},(_,i)=>{
       const a=i*Math.PI/(major?5:8),r=major?(i%2?1.6:3.6):1.65;
       return [x+r*Math.sin(a),y-r*Math.cos(a)];
     })],major?"#ffcc64":"#ffffff",ink,.5);
   }
   for(const l of p.data.labels)label(l.text,left+l.u*k,top+l.v*k+l.size*k*.32,l.size*k,true,Math.min(l.u,p.w-l.u)*2*k);
   const nx=left+w-16;
   rect(nx-10,top+4,20,33,"#faf9f5");label("N",nx,top+15,10,true);
   shape([[[nx,top+18],[nx+5,top+34],[nx,top+31],[nx-5,top+34]]],ink,ink);
   const unit=10**Math.floor(Math.log10(p.km*360)),distance=unit*[5,2,1].find(a=>a*unit<=p.km*360);
   rect(left,492,distance/p.km*k,2,ink);label("≈ "+Number(distance.toPrecision(3))+" km",left+distance/p.km*k+7,496);
   label(t("Scale at centre latitude","Merkez paralelinde ölçek"),left+w-137,496,8);
 });
 label(t("Centre","Merkez")+"   "+view.slice(0,2).map(v=>v.toFixed(4)+"°").join("   ")+"     •     "+t("Generalised outlines. Gaps may reflect missing data.","Sınırlar genelleştirilmiştir. Boşluklar veri eksikliğinden kaynaklanabilir."),26,525,10);
 label("Cliopatria · doi:10.1038/s41597-025-04516-9     /     O. E. Öngel, Padişahlar Atlası · doi:10.5281/zenodo.24258905",26,545,9);
 label("Natural Earth   /   A. Ourednik, Historical Basemaps   /   Sicilyali · Anadolu Zaman Atlası V20.12-dev",26,562,9);
 label("github.com/Sicilyali/anadolu-zaman-atlasi/tree/v20-next    •    METHODS.md    •    THIRD_PARTY_NOTICES.md",26,578,8);
 return svg?new Blob([...el,"</svg>"],{type:"image/svg+xml"}):doc.output("blob");
}
function download(file,name){
 const a=document.createElement("a");a.href=URL.createObjectURL(file);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
}
export async function output(sheets,view,t,opts,format){
 const panels=sheets.map(s=>prepare(s,view,opts.whole));
 const name="Anatolia-"+panels.map(p=>p.data.year).join("_");
 if(format==="vector"||format==="svg"){
   download(vector(panels,view,t,opts,format==="svg"),name+(format==="vector"?"-vector.pdf":".svg"));return;
 }
 if(format==="gpkg"){
   const {gpkg}=await import("./geopackage.js");
   download(await gpkg(panels,opts.whole,renderer),name+".gpkg");return;
 }
 const files={},layers=[],tree=[];
 const crs='<spatialrefsys><proj4>+proj=longlat +datum=WGS84 +no_defs</proj4><srid>4326</srid><authid>EPSG:4326</authid><description>WGS 84</description><geographicflag>true</geographicflag></spatialrefsys>';
 for(const [index,p] of panels.entries()){
   const id=p.name[0]+"_"+p.data.year;
   if(opts.whole)files["atlas_"+id+".json"]=strToU8(JSON.stringify(p.data.rows));
   function layer(type,ext,content,features){
     const key=type+"_"+id,path=key+"."+ext;
     files[path]=content;
     const raster=ext==="tif";
     const style=raster?"":renderer(type,features);
     if(style)files[key+".qml"]=strToU8('<qgis version="3.34.0">'+style+'</qgis>');
     tree.push(`<layer-tree-layer name="${key}" source="./${path}" checked="Qt::${!raster&&!index?"Checked":"Unchecked"}" providerKey="${raster?"gdal":"ogr"}" id="atlas_${type}_${index}"/>`);
     layers.push(`<maplayer type="${raster?"raster":"vector"}"><id>atlas_${type}_${index}</id><srs>${crs}</srs><datasource>./${path}</datasource><layername>${key}</layername><provider>${raster?"gdal":"ogr"}</provider>${style}</maplayer>`);
   }
   if(format!=="tif"){
     for(const [type,features] of [["centres",p.cities],["polities",p.areas]]){
       if(features.length)layer(type,"geojson",strToU8(JSON.stringify({type:"FeatureCollection",name:type+"_"+id,features})),features);
     }
   }
   if(format==="tif"||format==="qgis")layer("map","tif",tif(p));
 }
 if(!layers.length)throw Error("No mapped features");
 if(format==="tif"&&panels.length===1){download(new Blob(Object.values(files),{type:"image/tiff"}),name+".tif");return}
 if(format==="qgis")files["Anatolia.qgs"]=strToU8(`<!DOCTYPE qgis><qgis version="3.34.0" projectname="Anatolia"><projectCrs>${crs}</projectCrs><layer-tree-group>${tree.join("")}</layer-tree-group><projectlayers>${layers.join("")}</projectlayers><properties><SpatialRefSys><ProjectCrs type="QString">EPSG:4326</ProjectCrs><ProjectCRSProj4String type="QString">+proj=longlat +datum=WGS84 +no_defs</ProjectCRSProj4String><ProjectionsEnabled type="int">1</ProjectionsEnabled></SpatialRefSys><Paths><Absolute type="bool">false</Absolute></Paths></properties></qgis>`);
 files["README.txt"]=strToU8(`Anadolu Zaman Atlası · V20.12-dev
${opts.title}   ${opts.author}
EPSG:4326 • Longitude, latitude • RGB GeoTIFF, PixelIsArea.
${panels.map(p=>p.name+"  W,S,E,N: "+[p.west,p.south,p.east,p.north].join(", ")).join("\n")}
ZIP'i çıkarın. QGIS projesinde aynı anda tek tarihi görünür tutun.
${opts.whole?"Tam vektörler atlasın mevcut sadeleştirilmiş kayıtlarıdır. Raster yalnız baskı çerçevesidir. Full atlas vectors, no viewport or land clipping. Raw atlas rings in atlas_*.json.":`Siyasi alanlar baskı çerçevesi ve modern kara maskesiyle kesilmiştir. Alan hesabı için kullanmayın.
Extract before opening. Toggle years separately. Polygons intersect the modern land mask and print extent. Outlines are approximate. Gaps are not evidence of absence. No quantitative area inference.`}
Clipper even-odd intersection on a 1e-7 degree grid. Numeric precision is not spatial accuracy.
Cliopatria https://doi.org/10.1038/s41597-025-04516-9 and O. E. Öngel https://doi.org/10.5281/zenodo.24258905 (CC BY 4.0).
Natural Earth, Mapzen, A. Ourednik Historical Basemaps (GPL-3.0), atlas editorial records.
https://github.com/Sicilyali/anadolu-zaman-atlasi/tree/v20-next
`);
 for(const path of ["THIRD_PARTY_NOTICES.md","src/GPL-3.0.txt","METHODS.md"]){
   const r=await fetch(new URL(path,document.baseURI));if(!r.ok)throw Error(path);
   files[path.split("/").pop()]=new Uint8Array(await r.arrayBuffer());
 }
 download(new Blob([zipSync(files,{level:2})],{type:"application/zip"}),name+"-"+format+".zip");
}

function renderer(type,features){
 const point=type==="centres",attr=point?"major":"color";
 const values=[...new Set(features.map(f=>f.properties[attr]))];
 const categories=values.map((v,i)=>`<category value="${v}" symbol="${i}" label="${point?(v?"Ana merkez":"Diğer merkez"):v}" render="true"/>`).join("");
 const symbols=values.map((v,i)=>{
   const rgb=point?(v?"255,204,100":"255,250,232"):v.startsWith("rgb")?v.match(/[0-9]+/g).slice(0,3).join(","):(v.match(/[0-9a-f]{2}/gi)||[]).slice(0,3).map(x=>parseInt(x,16)).join(",");
   const options={color:rgb+",255",outline_color:"99,87,72,255",outline_width:"0.22",outline_style:"solid",...(point?{name:v?"star":"circle",size:v?"4.8":"2.5"}:{style:"solid"})};
   return `<symbol type="${point?"marker":"fill"}" name="${i}" alpha="1"><layer class="${point?"SimpleMarker":"SimpleFill"}" enabled="1"><Option type="Map">${Object.entries(options).map(([k,x])=>`<Option name="${k}" type="QString" value="${x}"/>`).join("")}</Option></layer></symbol>`;
 }).join("");
 return `<renderer-v2 type="categorizedSymbol" attr="${attr}"><categories>${categories}</categories><symbols>${symbols}</symbols></renderer-v2>`;
}
