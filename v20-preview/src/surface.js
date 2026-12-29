// Shared by the interactive renderer and the first-frame OffscreenCanvas.
// Coordinates, drawing order, alpha, clipping and texture sizes must match.
export const shapes=new WeakMap();
export function path(pp) {
  let p = new Path2D();
  for (let poly of pp)
    for (let r of poly) {
      p.moveTo(r[0], r[1]);
      for (let i = 2; i < r.length; i += 2) p.lineTo(r[i], r[i + 1]);
      p.closePath();
    }
  shapes.set(p,{local:pp});
  return p;
}

export function worldPath(rings){
  let p = new Path2D();
  shapes.set(p,{world:rings});
  for (let a of rings) {
    let x = 0,
      y = 0;
    for (let i = 0; i < a.length; i += 2) {
      x += a[i];
      y += a[i + 1];
      if (i) p.lineTo(x * 0.001, y * 0.001);
      else p.moveTo(x * 0.001, y * 0.001);
    }
    p.closePath();
  }
  return p;
}
export function landPath(box,source,S){
  const pad=24/S,l=box.x-pad,r=box.x+box.w+pad,b=box.y-box.h-pad,t=box.y+pad;
  const code=(x,y)=>(x<l?1:x>r?2:0)|(y<b?4:y>t?8:0);
  const result=new Path2D();
  for(const poly of source)for(const ring of poly){
    if(!ring.length)continue;
    let common=code(ring[0],ring[1]);
    result.moveTo(ring[0],ring[1]);
    for(let i=2;i<ring.length;i+=2){
      const next=code(ring[i],ring[i+1]);
      if(common&next){common&=next;continue}
      if(common)result.lineTo(ring[i-2],ring[i-1]);
      result.lineTo(ring[i],ring[i+1]);
      common=next;
    }
    if(common)result.lineTo(ring[ring.length-2],ring[ring.length-1]);
    result.closePath();
  }
  return result;
}
export function textureSize(box,S,small,dpr,maxSize,draggingTimeline=false){
  const k=.784,
    dim = draggingTimeline
      ? (small?768:1024)
      : Math.min(
          maxSize,
          Math.min(
            small?2560:3328,
            Math.max(small?1440:1800, Math.round(box.fullW * k * S * Math.max(dpr, 1.45))),
          ),
        );
  return [Math.ceil(dim*box.w/box.fullW),Math.ceil((dim*box.h)/(k*box.fullW))];
}

export function ground(g,land,style){
  const {box:{x,y,w,h},S,night,space,design,soil,span,draggingTimeline}=style;
  const p=g.canvas.width/w,q=g.canvas.height/h;
  g.fillStyle = night?"#123544":space==="research"?"#cad6da":design==="B"?"#ccdcdc":design==="C"?"#b0c6be":"#B8D0D5";
  g.fillRect(0, 0, g.canvas.width, g.canvas.height);
  g.setTransform(p, 0, 0, -q, -x * p, y * q);
  g.lineJoin = "round";
  let gap = span > 90 ? 15 : span > 32 ? 5 : 2;
  g.beginPath();
  for (let i = -180; i <= 180; i += gap) {
    g.moveTo(i, -90);
    g.lineTo(i, 90);
  }
  for (let i = -90; i <= 90; i += gap) {
    g.moveTo(-180, i);
    g.lineTo(180, i);
  }
  g.strokeStyle = "#aedfea18";
  g.lineWidth = 0.52 / S;
  g.stroke();
  if(!draggingTimeline)for (let l of [13, 6, 2]) {
    g.strokeStyle = "#8ed7da18";
    g.lineWidth = l / S;
    g.stroke(land);
  }
  g.fillStyle = soil;
  g.fill(land, "evenodd");
  g.save();
  g.clip(land, "evenodd");
}
export function geography(g,style,list,imgs,dynasty,changes,book,territory,chosen,paper){
  const {box:{x,y,w,h},S,night,space,design,soil,draggingTimeline,compare,heat,tint,borders,highlight}=style;
  const p=g.canvas.width/w,q=g.canvas.height/h;
  if (borders)
    for (let r of list) {
      g.fillStyle = compare
        ? ["#485960", "#45545a", "#56666a"][r.c % 3]
        : chosen && chosen !== r
          ? soil
          : chosen===r&&!night?"#B66A4C":tint[r.c];
      g.fill(r.p, "evenodd");
    }
  g.save();
  g.resetTransform();
  // Keep the scientific layers and clipping, defer cosmetic relief until release.
  if(!draggingTimeline)for (let [im, a, b, c, d] of [
    [imgs[1], -45, 66, 157, 87],
    [imgs[3], 23, 46, 24, 14],
  ]) {
    let xx = (a - x) * p,
      yy = (y - b) * q;
    g.save();
    g.beginPath();
    g.rect(xx, yy, c * p, d * q);
    g.clip();
    if (im === imgs[3]) {
      g.setTransform(p, 0, 0, -q, -x * p, y * q);
      g.fillStyle = soil;
      g.fillRect(a, b - d, c, d);
      if (borders)
        for (let r of list) {
          g.fillStyle = compare
            ? ["#485960", "#45545a", "#56666a"][r.c % 3]
            : chosen && chosen !== r
              ? soil
              : chosen===r&&!night?"#B66A4C":tint[r.c];
          g.fill(r.p, "evenodd");
        }
      g.resetTransform();
    }
    g.globalAlpha=night?1:design==="B"?.72:space==="networks"?.19:space==="research"?.26:.53;
    g.globalCompositeOperation = "multiply";
    g.drawImage(im, xx, yy, c * p, d * q);
    g.globalCompositeOperation = "overlay";
    g.globalAlpha = night?.28:.09;
    g.drawImage(im, xx, yy, c * p, d * q);
    g.restore();
  }
  g.restore();
  if(design==="C"&&!night){
    g.save();g.resetTransform();g.fillStyle=g.createPattern(paper,"repeat");
    g.fillRect(0,0,g.canvas.width,g.canvas.height);g.restore();
  }
  if (borders) {
    for (let r of list) {
      if (r.alternate) continue;
      g.strokeStyle = night?"#ffe7aea5":"#776D60";
      g.lineWidth = (design==="B"?.6:.9) / S;
      g.stroke(r.p);
    }
    if (!compare && dynasty) {
      let o = dynasty;
      g.fillStyle = chosen && chosen !== o ? soil : chosen===o&&!night?"#B66A4C":tint[o.c];
      g.globalAlpha = 0.42;
      g.fill(o.p, "evenodd");
      g.globalAlpha = 1;
      g.strokeStyle = night?"#ffdea5":"#776D60";
      g.lineWidth = 1.05 / S;
      g.stroke(o.p);
    }
    if (!compare && !heat && highlight && dynasty) {
      for (let [id, n, action] of changes) {
        let path = book[id].p;
        g.fillStyle = action === "gain" ? "#1ba792d9" : "#e57236c7";
        g.fill(path, "evenodd");
        g.lineWidth = 1.2 / S;
        g.strokeStyle = action === "gain" ? "#adffec" : "#ffd69d";
        g.stroke(path);
      }
    }
    if (!compare && dynasty && territory) {
      let r = territory;
      g.strokeStyle = "#071d2f";
      g.lineWidth = 4 / S;
      g.stroke(r.p);
      g.strokeStyle = "#ffed9c";
      g.lineWidth = 2.25 / S;
      g.stroke(r.p);
    }
    if (chosen) {
      g.strokeStyle = "#ffe39c";
      g.lineWidth = 2.1 / S;
      g.stroke(chosen.p);
    }
  }
}
export function shoreline(g,land,S){
  g.restore();
  g.strokeStyle = "#cee1d7aa";
  g.lineWidth = 0.6 / S;
  g.stroke(land);
}
