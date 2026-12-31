// Pixel edges in the original 1840 × 1180 raster. No reprojection.
const xs=[0,352,696,760,1112,1176,1512,1840],ys=[0,232,504,768,976,1180];
export const grid=xs.slice(1).flatMap((x,i)=>ys.slice(1).map((y,j)=>({
  x:xs[i],y:ys[j],w:x-xs[i],h:y-ys[j],id:i+'-'+j
})));
export function intersects(t,b){
  const l=(b.x+45)*1840/157,r=l+b.w*1840/157,
    top=(66-b.y)*1180/87,bottom=top+b.h*1180/87;
  // Pad for bilinear sampling and endpoint-based elevation lookup.
  return t.x<r+3&&t.x+t.w>l-3&&t.y<bottom+3&&t.y+t.h>top-3;
}
// Geometries outside this guard rectangle cannot affect the opening view.
export function regional(b){
  return b.x>=12 && b.x+b.w<=58 && b.y<=71 && b.y-b.h>=7;
}

// Contiguous source rectangles for the two most common tile intersections.
export const strips={north:['3-0','3-1','3-2'],east:['2-1','3-1','4-1']};
