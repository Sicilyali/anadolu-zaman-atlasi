export function painter(){
  let worker,disabled=false,timer;
  const jobs=new Map();
  function close(){
    worker?.terminate();
    worker=null;
    for(const finish of jobs.values())finish(null);
    jobs.clear();
  }
  function fail(){disabled=true;close()}
  return (t,cells,encoded)=>{
    if(disabled||typeof Worker==='undefined'||typeof OffscreenCanvas==='undefined')return null;
    try{
      clearTimeout(timer);
      if(!worker){
        worker=new Worker('./src/shade.js?v=20.8');
        worker.onmessage=({data})=>{
          jobs.get(data.id)?.(data.image?data:null);
          jobs.delete(data.id);
          if(!jobs.size)timer=setTimeout(close,3000);
        };
        worker.onerror=worker.onmessageerror=fail;
      }
      if(!t){timer=setTimeout(close,4000);return}
      return new Promise(resolve=>{
        const timeout=setTimeout(fail,4000);
        jobs.set(t.id,value=>{clearTimeout(timeout);resolve(value)});
        // Keep the original cell data for synchronous fallback on worker failure.
        try{worker.postMessage({...t,cells,encoded})}catch{fail()}
      });
    }catch{fail();return null}
  };
}
