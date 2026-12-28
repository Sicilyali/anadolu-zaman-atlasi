// Lossless V18 data bundle. Binary JSON assets carry gzip inside the file,
// independent of any compression applied by the HTTP server.
async function read(name){
  const response=await fetch('./assets18/'+name+'.bin');
  if(!response.ok)throw Error(name+' '+response.status);
  return new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).json();
}
export async function loadWorld(file="world"){
  return expandWorld(await read(file));
}
export function expandWorld([rows,rings]){
  for(let i=0;i<rings.length;i++)rings[i]=Int32Array.from(rings[i]);
  for(const row of rows)row[9]=row[9].map(id=>rings[id]);
  return rows;
}
export async function loadAtlas(short=false){
  const [base,rows,[refs,coords]]=await Promise.all([read('base'),
    short?loadWorld("world1453").catch(()=>loadWorld()):loadWorld(),read('pa')]);
  return assembleAtlas(base,rows,[refs,coords]);
}
export function expandAreas([refs,coords]){
  for(const ring of coords){
    let x=0,y=0;
    for(let i=0;i<ring.length;i+=2){
      x+=ring[i];y+=ring[i+1];
      ring[i]=x/100000;ring[i+1]=y/100000;
    }
  }
  for(const group of Object.values(refs))
    for(const polygon of group)
      for(let i=0;i<polygon.length;i++)polygon[i]=coords[polygon[i]];
  return refs;
}
export function assembleAtlas(base,rows,packed){
  base.EXTRA[1]=expandAreas(packed);
  base.GLOBAL=rows;
  base.IMAGES=['0.png','1.jpeg','2.png','3.jpeg'].map(file=>'./assets18/'+file);
  return base;
}
