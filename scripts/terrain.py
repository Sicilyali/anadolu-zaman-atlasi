"""Run from repo root. Arguments: Milet WCS TIFF, Efes GLO30 TIFF and north Milet WMS PNG."""
import sys
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter
import rasterio
from rasterio.warp import reproject, Resampling
from rasterio.transform import from_bounds
from contourpy import contour_generator
from pathlib import Path
import json
Path('terrain').mkdir(exist_ok=True)
meta={}
for site,file,box,W,H,interval in [
 ('milet',sys.argv[1],[27.2454,37.5124,27.29545,37.54255],2200,1676,5),
 ('efes',sys.argv[2],[27.247,37.91,27.404,37.994],565,302,20)]:
 l,b,r,t=box
 a=np.zeros((H,W),dtype=np.float32)
 with rasterio.open(file) as src:
  reproject(rasterio.band(src,1),a,dst_transform=from_bounds(*box,W,H),dst_crs='EPSG:4326',resampling=Resampling.bilinear)
 dx=(r-l)*88300/W
 dy=(t-b)*111000/H
 z=np.maximum(a,0)
 code=np.round(z*10).astype('uint16')
 print(site,dx,dy,z.max(),z.mean())
 # RGB holds a decimetre integer, not a statement about vertical accuracy.
 rgb=np.stack((code>>8,code%256,code*0),axis=-1).astype('uint8')
 Image.fromarray(rgb).save('terrain/'+site+'.png',optimize=True)
 gy,gx=np.gradient(gaussian_filter(z,1.3 if site=='milet' else .65),dy,dx)
 slope=(.65*gx+.65*gy+.52)/np.sqrt(1+gx**2+gy**2)
 colors=np.array([[185,192,154],[149,167,121],[124,140,97],[179,158,113],[217,203,165]])
 levels=[0,.085,.28,.64,1]
 base=np.stack([np.interp(z/z.max(),levels,k) for k in colors.T],-1)
 shade=np.clip(base*(1+1.15*(slope[:,:,None]-.52)),35,250)
 if site=='milet':shade[a<=0]=[26,86,108]
 Image.fromarray(shade.astype('uint8')).save('terrain/'+site+'.webp',quality=92)
 # Antialiased isolines. Milet north WMS is rendered separately.
 s=2 if site=='milet' else 5
 lines=Image.new('L',(W*s,H*s))
 draw=ImageDraw.Draw(lines)
 gen=contour_generator(z=z)
 for value in range(interval,int(z.max())+1,interval):
  for path in gen.lines(value):
   if len(path)>2:
    draw.line(((path+.5)*s).ravel().tolist(),fill=205 if value%(5*interval)==0 else 120,width=3 if value%(5*interval)==0 else 2)
 if site=='milet':lines=lines.resize((W,H),Image.Resampling.LANCZOS)
 lines.save('terrain/'+site+'-lines.png',optimize=True)
 meta[site]=dict(box=box,interval=interval)
alpha=Image.open(sys.argv[3]).convert('RGBA').getchannel('A')
alpha.save('terrain/north.png',optimize=True)
Path('terrain/bounds.json').write_text(json.dumps(meta,indent=2)+'\n')
