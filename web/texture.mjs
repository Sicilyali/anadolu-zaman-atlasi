// One lossless opening texture per scope. Never persist searches or selected locations.
export function openingTexture(connection){
  const params=new URLSearchParams(location.search);
  if([...params.keys()].some(k=>!['lab','lang','y','style','v'].includes(k))||
    (params.has('y')&&params.get('y')!=='1453'))return null;
  const slot='opening-texture';
  const prefix=JSON.stringify([TEXTURE_VERSION,innerWidth,innerHeight,devicePixelRatio,
    params.get('lab'),params.get('lang'),params.get('style'),params.has('y')]);
  let candidate,used=false;
  const lookup=connection.then(db=>new Promise(resolve=>{
    if(!db||used)return resolve();
    const req=db.transaction('cells').objectStore('cells').get(slot);
    req.onerror=()=>resolve();
    req.onsuccess=async()=>{
      const item=req.result;
      if(used||item?.prefix!==prefix)return resolve();
      try{
        const bitmap=await createImageBitmap(item.png);
        if(used)bitmap.close();
        else candidate={key:item.key,bitmap};
      }catch{}finally{resolve()}
    };
  })).catch(()=>{});
  function firstLayer(canvas,ctx,state,prepared=false){
    if(used)return false;
    used=true;
    const key=JSON.stringify(state);
    if(candidate){
      const {bitmap}=candidate;
      const hit=!prepared&&key===candidate.key&&canvas.width===bitmap.width&&canvas.height===bitmap.height;
      if(hit)ctx.drawImage(bitmap,0,0);
      bitmap.close();
      candidate=null;
      if(hit){performance.mark('atlas-texture-hit');return true}
    }
    const save=()=>{
      if(!canvas.width||!canvas.height)return;
      try{
        canvas.toBlob(png=>{
          if(!png)return;
          connection.then(db=>{
            if(!db)return;
            const tx=db.transaction('cells','readwrite');
            tx.objectStore('cells').put({prefix,key,png},slot);
            tx.oncomplete=()=>{
              try{localStorage.setItem(slot+location.pathname,prefix)}catch{}
              performance.mark('atlas-texture-stored');
            };
          }).catch(()=>{});
        },'image/png');
      }catch{}
    };
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      if(window.requestIdleCallback)requestIdleCallback(save);
      else setTimeout(save,100);
    }));
    return false;
  }
  // Cold starts never wait for a database. Bound a matching warm lookup
  // so inaccessible storage cannot delay a normal render indefinitely.
  try{firstLayer.warm=localStorage.getItem(slot+location.pathname)===prefix}catch{}
  firstLayer.ready=async()=>{
    try{if(localStorage.getItem(slot+location.pathname)!==prefix)return}catch{return}
    let timer;
    await Promise.race([lookup,new Promise(done=>{timer=setTimeout(done,200)})]);
    clearTimeout(timer);
  };
  return firstLayer;
}
