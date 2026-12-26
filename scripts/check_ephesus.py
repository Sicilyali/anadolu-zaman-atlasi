"""Model-cell distances, not estimates of ancient shoreline error."""
from pathlib import Path
import json
from PIL import Image
import numpy as np
from pyproj import Transformer
t=Transformer.from_crs(4326,32635,always_xy=True)
inventory=json.loads(Path("cores.geojson").read_text())["features"]
masks=np.asarray(Image.open("efes-sea.png"))
rom=np.split(masks,7)[3]
l,n,w,h=27.20214843,38.03169723,.230026105,.10827344
dy,dx=np.where(rom>0)
a,b=t.transform(l+(dx+.5)*w/rom.shape[1],n-(dy+.5)*h/rom.shape[0])
for code in ("Eph 244","Eph 276"):
 x,y=next(f['geometry']['coordinates'] for f in inventory if f['properties']['code']==code)
 i,j=int((n-y)*rom.shape[0]/h),int((x-l)*rom.shape[1]/w)
 u,v=t.transform(x,y)
 d=np.hypot(a-u,b-v).min()
 print(code,'cell',i,j,'water',bool(rom[i,j]),'nearest wet centre (m)',round(d,1))
