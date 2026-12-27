"""Run from atlas root with V11 masks. No source figures redistributed."""
import json
from pathlib import Path
from PIL import Image, ImageDraw
import numpy as np
from scipy.ndimage import distance_transform_edt, label, binary_dilation

# Approximate image ties, Brückner 2021 fig 1 to July 2025 image.
p=np.array([[423,92,315,105],[261,301,180,259],[338,349,257,295],
 [797,465,598,385],[835,527,633,428],[984,617,740,510],
 [776,662,588,526],[739,476,548,390]])
a=np.c_[p[:,:2],np.ones(len(p))]
fit=lambda a,b:np.linalg.lstsq(a,b,rcond=None)[0]
b=fit(a,p[:,2:])
def error(pred):
 return np.linalg.norm((pred-p[:,2:])*[65,64.45],axis=1)
loo=error([a[i]@fit(np.delete(a,i,0),np.delete(p[:,2:],i,0)) for i in range(len(a))])
print('RMSE and leave-one-out RMSE (m)',*[round(np.mean(v*v)**.5) for v in (error(a@b),loo)])
def mi(x,y):
 u,v=[x,y,1]@b
 return [round(26.99+.7*u/950,6),round(37.78-.36*v/620,6)]
def ef(x,y):
 return [round(27+20/60+(x-332)/(229*60),6),round(37+57/60-(y-435)/(286*60),6)]

# Generalised interpretation. No borehole coordinates inferred from oblique photo.
pool=[ef(x,y) for x,y in [(267,519),(290,502),(332,505),(353,518),
 (347,548),(307,546),(284,539),(267,519)]]
canal=[ef(x,y) for x,y in [(310,525),(270,521),(200,484),(118,451)]]
front=[mi(x,y) for x,y in [(530,491),(536,467),(551,442),(594,420),
 (615,436),(605,455),(635,437),(639,461),(651,434),(686,462)]]
features=[]
for name,coords,source,phase in [('Ephesus basin',pool,'10.1002/esp.3914 Fig 2a','Roman'),
 ('Ephesus access',canal,'10.1002/esp.3914 Fig 2a','Roman'),
 ('Latmian delta sector',front,'10.11588/propylaeum.905.c11770 Fig 1','ca 300 CE')]:
 features.append(dict(type='Feature',properties=dict(name=name,source=source,phase=phase,
  interpretation='approximate guide, not a survey'),geometry=dict(type='LineString',coordinates=coords)))
Path('palaeo.geojson').write_text(json.dumps(dict(type='FeatureCollection',features=features),indent=2)+'\n')
print('canal',canal)
for name,n,l,t,w,h,j in [('efes',7,27.20214843,38.03169723,.230026105,.10827344,3),
 ('milet',8,27.10327156,37.76782508,.50811778,.315323797,4)]:
 path=name+'-sea.png'
 im=Image.open(path)
 W,H=im.width,im.height//n
 def xy(point):
  x,y=point
  return int((x-l)*W/w),int((t-y)*H/h)
 frames=np.array(im).reshape(n,H,W)
 wet=frames[j]>0
 if name=='efes':
  mask=Image.new('1',(W,H))
  draw=ImageDraw.Draw(mask)
  draw.polygon(list(map(xy,pool)),fill=1)
  draw.line(list(map(xy,canal)),fill=1,width=1)
  revised=wet|binary_dilation(np.array(mask))
  assert label(revised)[0][xy(canal[0])[::-1]]==label(revised)[0][xy(canal[-1])[::-1]]!=0
 else:
  # Only withdraw water north of the new eastern front. Preserve later water.
  mask=Image.new('1',(W,H))
  ImageDraw.Draw(mask).polygon(list(map(xy,front+[[27.394,37.583],[27.36,37.602],[27.299,37.59]])),fill=1)
  revised=wet & ~(np.array(mask)&(frames[j+1]==0))
  assert revised[xy([27.28,37.532])[::-1]]
 print(name,'changed cells',np.count_nonzero(wet!=revised))
 dist=distance_transform_edt(revised)
 frames[j]=np.where(revised,1+np.round(40*(1-np.exp(-dist/12))),0)
 out=Image.fromarray(frames.reshape(n*H,W))
 out.putpalette(im.getpalette())
 out.save(path,transparency=0,optimize=True)

# Preserve V11 up to the delta, then end on first open water, not in the canal.
file=Path('src/channels.js')
data=json.loads(file.read_text().split('export default ')[1].split(';')[0])
route=data[0][3][:341]
water=np.asarray(Image.open('efes-sea.png'))[1200:1600]>0
for x,y in np.linspace(route[-1],[27.324,37.949],55)[1:]:
 route.append([round(x,6),round(y,6)])
 if water[int((38.03169723-y)*400/.10827344),int((x-27.20214843)*670/.230026105)]:break
print('Model outlet',route[-1])
data[0][3]=route
file.write_text('export default '+json.dumps(data,separators=(',',':'))+';\n')
