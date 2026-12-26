"""Regional experiment. Inputs in V12 figure and 950 x 620 Sentinel image pixels."""
import numpy as np
import ast,json
from pathlib import Path
from pyproj import Transformer
t=Transformer.from_crs(4326,32635,always_xy=True)
def ll(p):
 return np.column_stack([26.99+.7*(p[:,2]+.5)/950,37.78-.36*(p[:,3]+.5)/620])
def utm(p):
 return np.column_stack(t.transform(*ll(p).T))
def fit(p,xy):
 z=p[:,0]+1j*p[:,1]
 a=np.c_[z,np.ones(len(z))]
 y=xy[:,0]+1j*xy[:,1]
 m,c=np.linalg.lstsq(a,y,rcond=None)[0]
 def transform(q):
  r=(q[:,0]+1j*q[:,1])*m+c
  return np.column_stack([r.real,r.imag])
 return transform
def read(name):
 return np.array(ast.literal_eval(next(n for n in ast.parse(Path('scripts/palaeo.py').read_text()).body if isinstance(n,ast.Assign) and n.targets[0].id==name).value.args[0]))
old=read('p')
p=np.array([[21,156,36.5,152],[111,171,101,162],[137,278,122,242],[103,115,98,120],[837,528,633,429],[851,578,645,466],[900,586,681,473],[797,469,605,384],
 [79,123,80,127],[48,161,56,155],[16,254,17,224],[188,283,156,253],[775,503,596,414],[897,655,679,525],[985,615,743,494]])
train,test=p[:8],p[8:]
def report(label,errors):
 print(label,np.round(errors,1),'RMSE',np.sqrt(np.mean(errors**2)))
def err(a,b):return np.linalg.norm(a-b,axis=1)
for name,pts in [('old',old),('new',train)]:
 model=fit(pts,utm(pts)*[1,-1])
 report(name+' check',err(model(test)*[1,-1],utm(test)))
 report(name+' loo',np.array([err(fit(r,utm(r)*[1,-1])(pts[[i]])*[1,-1],utm(pts[[i]]))[0] for i in range(len(pts)) for r in [np.delete(pts,i,0)]]))
 if name=='old':
  baseline=fit(pts,pts[:,2:]*[65,64.45])
  q=np.c_[test[:,:2],baseline(test)/[65,64.45]]
  report('V13 on same seven',err(utm(q),utm(test)))
front=next(x for x in ast.walk(ast.parse(Path('scripts/palaeo.py').read_text())) if isinstance(x,ast.Assign) and x.targets[0].id=='front')
line=model(np.array(ast.literal_eval(front.value.generators[0].iter)))*[1,-1]
coordinates=np.array(t.transform(*line.T,direction='INVERSE')).T.round(6)
print(coordinates)
# Four CC BY datasets from Miletgrabung via DAI GeoServer.
from shapely.geometry import shape,box,mapping
from shapely.ops import transform
from urllib.request import urlopen
import sys
root=Path(sys.argv[1] if len(sys.argv)>1 else 'cache')
root.mkdir(exist_ok=True)
def get(name):
 f=root/name
 if not f.exists():
  u='https://geoserver.dainst.org/gs/wfs?service=WFS&version=1.0.0&request=GetFeature&typeName=geonode:'+name+'&outputFormat=application/json&srsName=EPSG:4326'
  f.write_bytes(urlopen(u,timeout=60).read())
 return json.loads(f.read_bytes())['features']
data=get('MIL_2022_Fixed_Points')
survey=np.array([[f['properties'][k] for k in ('bendt_e','bendt_n','utm_e','utm_n')] for f in data])
# Sort by station ID so the partition does not depend on WFS order.
survey=survey[np.argsort([f['properties']['ID'] for f in data])]
keep=np.arange(len(survey))%5!=0
local=fit(survey[keep],survey[keep,2:])
errors=err(local(survey[~keep]),survey[~keep,2:])
print('local',keep.sum(),len(errors),np.mean(errors**2)**.5,errors.max())
features=[]
def add(name,geom,credit,url):
 features.append(dict(type='Feature',geometry=geom,properties=dict(name=name,credit=credit,url=url)))
source='https://geoserver.dainst.org/catalogue/#/dataset/'
add('network',dict(type='MultiPoint',coordinates=[f['geometry']['coordinates'] for f in data]),'Miletgrabung (DAI-RUB-UHH-BHT), CC BY, points only',source+'6319')
for period,pk in [('Archaic','6371'),('Imperial','6370'),('MaxTrans','6374')]:
 coast=shape(get('Miletus_Coastline_'+period)[0]['geometry'])
 # Strip the rectangular frame. Simplify in UTM to 2 m, not 2 m accuracy.
 window=box(27.2456,37.51325,27.2953,37.5424)
 edge=coast.boundary.intersection(window)
 water=transform(t.transform,coast.intersection(window)).simplify(2)
 water=transform(lambda x,y:t.transform(x,y,direction='INVERSE'),water)
 add(period+'Water',mapping(water),'Miletgrabung 2022 / L. Steinmann after H. Brückner et al., CC BY, clipped and simplified',source+pk)
 edge=transform(t.transform,edge).simplify(2)
 edge=transform(lambda x,y:t.transform(x,y,direction='INVERSE'),edge)
 add(period,mapping(edge),'Miletgrabung 2022 / L. Steinmann after H. Brückner et al., CC BY, clipped and simplified',source+pk)
add('candidate',dict(type='LineString',coordinates=coordinates.tolist()),'Atlas experimental fit, after Brückner fig. 1','https://doi.org/10.11588/propylaeum.905.c11770')
Path('milet.geojson').write_text(json.dumps(dict(type='FeatureCollection',features=features),separators=(',',':'))+'\n')
# Local offsets read on Fig. 5b (1103 x 1604, 530 x 525 crop from x=573).
inv=json.loads(Path('cores.geojson').read_text())
inv['features']=[r for r in inv['features'] if not r['properties'].get('estimated')]
anchor=next(r for r in inv['features'] if r['properties']['code']=='MIL 233')
e,n=t.transform(*anchor['geometry']['coordinates'])
for code,x,y in [(231,211,287),(232,239,313),(153,100,127),(30,268,65),(151,480,23)]:
 lon,lat=t.transform(e+(x-195)*20/77,n+(320-y)*20/77,direction='INVERSE')
 inv['features'].append(dict(type='Feature',geometry=dict(type='Point',coordinates=[round(lon,6),round(lat,6)]),
  properties=dict(code='MIL '+str(code),estimated=True,original='Fig. 5b · MIL 233',datum=None,source='https://doi.org/10.1016/j.quaint.2008.11.016',
  tr='Ölçekli plandan yaklaşık konum. Ölçüm veya sabit nokta olarak kullanmayın.',
  en='Approximate plan position. Do not use as a survey or control point.')))
Path('cores.geojson').write_text(json.dumps(inv,ensure_ascii=False,indent=2)+'\n')
