// Gzip wraps a JSON skeleton followed by signed variable-length coordinate deltas.
// Each descriptor is [value count, scale, byte offset]. No precision is discarded.
export function unpack(buffer){
  const bytes=new Uint8Array(buffer);
  const end=4+new DataView(buffer).getUint32(0,true);
  const root=JSON.parse(new TextDecoder().decode(bytes.subarray(4,end)));
  function restore(obj){
    if(typeof obj!=='object'||obj===null)return obj;
    if(Object.hasOwn(obj,'$ring')){
      const [length,scale,offset]=obj.$ring;
      const values=new Array(length);
      let pos=end+offset;
      for(let i=0;i<length;i++){
        let n=0,shift=0,b;
        do{
          if(pos>=bytes.length||shift>28)throw Error("Malformed atlas coordinates");
          b=bytes[pos++];n|=(b&127)<<shift;shift+=7;
        }while(b&128);
        const delta=(n>>>1)^-(n&1);
        values[i]=delta+(i>1?values[i-2]:0);
      }
      if(scale!==1)for(let i=0;i<length;i++)values[i]/=scale;
      return values;
    }
    for(const key of Object.keys(obj))obj[key]=restore(obj[key]);
    return obj;
  }
  return restore(root);
}
