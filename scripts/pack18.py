"""Build lossless atlas assets from atlas-data.txt at Git revision 55ce2a4."""
import json,gzip,base64,subprocess,sys
from pathlib import Path
source=Path(sys.argv[1]).read_bytes() if len(sys.argv)>1 else subprocess.check_output(['git','show','55ce2a4:atlas-data.txt'])
raw=source.decode().split('const PHYSICAL=')[1].split('</script>')[0]
data={}
for key in ['IMAGES','DATA','EXTRA','CITYTEXT','GLOBAL']:
 raw,part=raw.rsplit(','+key+'=',1)
 data[key]=json.loads(part)
data['PHYSICAL']=json.loads(raw)
out=Path('assets18')
out.mkdir(exist_ok=True)
def write(name,b):
 (out/name).write_bytes(b)
 print(name,len(b))
def store(name,value):
 b=json.dumps(value,ensure_ascii=False,separators=(',',':')).encode()
 z=gzip.compress(b,compresslevel=7,mtime=0)
 assert json.loads(gzip.decompress(z))==value
 write(name+'.bin',z)
def unpack(s):return json.loads(gzip.decompress(base64.b64decode(s)))
for i,img in enumerate(data.pop('IMAGES')):
 head,body=img.split(',')
 write(str(i)+'.'+head.split('/')[1].split(';')[0],base64.b64decode(body))
rows=[r for s in data.pop('GLOBAL') for r in unpack(s)]
index={}
rings=[]
def ref(a):
 key=tuple(a)
 if key not in index:
  index[key]=len(rings)
  rings.append(a)
 return index[key]
meta=[r[:-1]+[[ref(a) for a in r[-1]]] for r in rows]
assert all([rings[j] for j in m[-1]]==r[-1] for m,r in zip(meta,rows))
store('world',[meta,rings])
index.clear()
rings.clear()
areas={k:unpack(s) for k,s in data['EXTRA'][1].items()}
data['EXTRA'][1]=None
refs={k:[[ref(a) for a in poly] for poly in group] for k,group in areas.items()}
assert all([[rings[j] for j in poly] for poly in refs[k]]==areas[k] for k in refs)
print('rings',len(rings),sum(map(len,rings)))
def delta(a):
 prev=[0,0];result=[]
 for i,x in enumerate(a):
  n=round(x*100000)
  assert n/100000==x,x
  result.append(n-prev[i%2])
  prev[i%2]=n
 return result
store('pa',[refs,[delta(a) for a in rings]])
store('base',data)
