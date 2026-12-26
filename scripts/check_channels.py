import json,numpy as np
from PIL import Image
rows=json.loads(open('src/channels.js').read().split('export default ')[1].split(';')[0])
for i,(name,n,l,t,w,h) in enumerate([('efes',7,27.20214843,38.03169723,.230026105,.10827344),('milet',8,27.10327156,37.76782508,.50811778,.315323797)]):
 im=Image.open(name+'-sea.png');W,H=im.width,im.height//n
 for j,r in enumerate(rows[i]):
  water=np.asarray(im)[H*j:H*(j+1)]>0
  inside=[water[int((t-y)/h*H),int((x-l)/w*W)] for x,y in r]
  assert inside[-1] and not any(inside[:-1]),(name,j)
 print(name,n,'paths reach sea, no preceding wet vertices')
