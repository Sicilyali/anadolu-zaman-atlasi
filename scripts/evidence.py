"""V13. Run from repo root. No network or unpublished borehole coordinates."""
import json
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import distance_transform_edt as edt
from scipy.ndimage import binary_dilation,binary_erosion

# Reuse the exact observations, not the water mask rebuild.
import ast
assignment=next(s for s in ast.parse(Path('scripts/palaeo.py').read_text()).body if isinstance(s,ast.Assign) and s.targets[0].id=='p')
p=np.array(ast.literal_eval(assignment.value.args[0]))
X=p[:,:2]
Y=p[:,2:]*[65,64.45]
for model in ['affine','similarity']:
 a=np.c_[X,np.ones(len(p))]
 y=Y
 if model=='similarity':
  a=np.c_[X[:,0]+1j*X[:,1],np.ones(len(p))]
  y=Y[:,0]+1j*Y[:,1]
 e=[]
 for i in range(len(p)):
  mask=np.arange(len(p))!=i
  pred=a[i]@np.linalg.lstsq(a[mask],y[mask],rcond=None)[0]
  e.append(np.linalg.norm(pred-y[i]))
 print(model,np.round(e),np.mean(np.square(e))**.5)

base='https://webdoc.sub.gwdg.de/ebook/serien/qa/GeoRS/01.pdf#page='
records=[]
def add(code,lon,lat,raw,source,datum,en,tr):
 records.append(dict(type='Feature',geometry=dict(type='Point',coordinates=[round(lon,7),round(lat,7)]) if lon else None,
  properties=dict(code=code,original=raw,source=source,datum=datum,en=en,tr=tr)))
add('EPH 204',27+21/60+33.48420/3600,37+55/60+45.53155/3600,
 '27°21′33.48420″ E 37°55′45.53155″ N',base+'97','WGS84',
 'Çukuriçi Höyük, trench N1. Cultural layers, elevation 25.03 m. Not a shoreline fix.',
 'Çukuriçi Höyük, N1 açması. Kültür katmanları, yükselti 25,03 m. Kıyı konumu vermez.')
add('MIL 233',27+16/60+17.31/3600,37+31/60+41.29/3600,
 '27°16′17.31″ E 37°31′41.29″ N',base+'94',None,
 'Athena precinct, Fig. 3f. Littoral facies 1.40–0.25 m below present mean sea level. Bronze Age context.',
 'Athena çevresi, Şekil 3f. Güncel ortalama deniz seviyesinin 1,40–0,25 m altında kıyı fasiyesi. Tunç Çağı bağlamı.')
add('BAFA09P02',27+31.363/60,37+29.733/60,'27°31.363′ E 37°29.733′ N','https://doi.org/10.1002/gea.21791',None,
 'Eastern Lake Bafa, 2009. Core 2.98 m, water depth 4.9 m. Regional lake record.',
 'Bafa Gölü doğusu, 2009. Karot 2,98 m, su derinliği 4,9 m. Bölgesel göl kaydı.')
for code in ['Eph 244','Eph 276','Mil 3','Mil 262']:
 add(code,None,None,None,'https://doi.org/10.1002/esp.3914' if code.startswith('Eph') else 'https://tidsskrift.dk/pdia/article/download/24132/21170/55836',None,'Location unverified','Konum doğrulanamadı')
Path('cores.geojson').write_text(json.dumps(dict(type='FeatureCollection',features=records),ensure_ascii=False,indent=2)+'\n')

for name,n,m in [('efes',6,30),('milet',7,60)]:
 im=Image.open(name+'-sea.png')
 W,H=im.width,im.height//(n+1)
 water=np.asarray(im).reshape(n+1,H,W)>0
 dist=[edt(s)+edt(~s) for s in water[:-1]]
 out=[]
 for j in range(n):
  s=water[j]
  band=np.zeros_like(s,dtype='uint8')
  for k in (j-1,j+1):
   if 0<=k<n:
    band[(s!=water[k])&(dist[j]<=dist[k])]=1
  if name=='milet' and j==4:
   line=json.loads(Path('palaeo.geojson').read_text())['features'][2]['geometry']['coordinates']
   mask=Image.new('1',(W,H))
   ImageDraw.Draw(mask).line([(int((x-27.10327156)*W/.50811778),int((37.76782508-y)*H/.315323797)) for x,y in line],fill=1)
   band[edt(~np.array(mask))*m<=811]=2
  edge=binary_dilation(s)^binary_erosion(s,border_value=1)
  band[edge]=3
  assert (band==1).any() and (band==3).any()
  print(name,j,np.bincount(band.ravel()))
  out.append(band)
 result=Image.fromarray(np.vstack(out))
 result.putpalette([0,0,0,255,187,66,208,141,255,255,231,148])
 result.save(name+'-bands.png',transparency=bytes([0,90,118,175]),optimize=True)
