const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
export function mapScale(W,H,small,span,k){
  const S=Math.min(
    (W - (small ? 22 : 342)) / (span * k),
    (H - (small ? 169 : 210)) / (span * 0.345),
  );
  return Math.max(S, 0.7);
}
export function footprint({W,H,small,CX,CY,S,tilt,az,lng,lat,span,k,detailed,turn=false}) {
  let rad =
    Math.hypot(Math.max(CX, W - CX), Math.max(CY, H - CY) / Math.cos(tilt)) / S;
  let w = Math.min(360, (2.23 * rad) / k),
    h = Math.min(180, 2.23 * rad);
  // Keep the mesh grid and texels per degree. Cull offscreen rows in
  // wide views, allowing room for elevated terrain and camera motion.
  const fullH=h,fullW=w;
  const fullColumns=detailed?(small?240:360):(small?128:210);
  const fullRows=Math.ceil(fullColumns*h/(w*k));
  const extent=(Math.max(CX,W-CX)*Math.abs(Math.sin(az))+
    Math.max(CY,H-CY)*Math.abs(Math.cos(az))/Math.cos(tilt))/S;
  const margin=Math.min(1,span/3)*Math.tan(tilt);
  const trim=turn||small?0:Math.max(0,Math.floor((.5-(1.14*extent+margin)/h)*fullRows));
  const across=(Math.max(CX,W-CX)*Math.abs(Math.cos(az))+
    Math.max(CY,H-CY)*Math.abs(Math.sin(az))/Math.cos(tilt))/S;
  const trimX=turn?0:Math.max(0,Math.floor((.5-(1.14*across+margin)/(w*k))*fullColumns));
  const segments=fullColumns-2*trimX;
  w=fullW*segments/fullColumns;
  const rows=fullRows-2*trim;
  h=fullH*rows/fullRows;
  let x = clamp(lng - w / 2, -180, 180 - w),
    y = clamp(lat + h / 2, -90 + h, 90);
  return {x,y,w,h,fullW,segments,rows};
}
