from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter, distance_transform_edt as edt, label
import json,heapq,numpy as np
# Regional guides. Decimal degrees relative to 27 E and 37 N. Not surveyed vertices.
ef=[(.429,1.018),(.424,1.008),(.41,1.003),(.395,.995),(.384,.986)]
mi=[(.512,.757),(.502,.744),(.469,.739),(.458,.721),(.427,.724),(.401,.705)]
guides=[
[ef+[(.374,.976),(.366,.962)],ef+[(.369,.981),(.372,.973),(.36,.969),(.35,.961)],ef+[(.367,.974),(.351,.973),(.344,.957),(.329,.948)],
ef+[(.373,.979),(.359,.974),(.36,.965),(.349,.96),(.338,.962),(.329,.951),(.315,.949)],
ef+[(.368,.976),(.359,.964),(.342,.962),(.333,.957),(.318,.956),(.304,.946)],
ef+[(.366,.977),(.359,.964),(.347,.962),(.336,.969),(.321,.964),(.316,.956),(.303,.958),(.286,.948)],
ef+[(.374,.979),(.354,.968),(.351,.96),(.338,.961),(.326,.959),(.314,.956),(.306,.951),(.298,.957),(.283,.947),(.271,.942)]],
[mi+[(.392,.683)],mi+[(.372,.7),(.345,.673),(.327,.666),(.31,.627)],mi+[(.363,.699),(.352,.676),(.319,.663),(.303,.628),(.289,.61),(.295,.58)],
mi+[(.368,.7),(.347,.676),(.306,.654),(.302,.625),(.278,.607),(.28,.568)],
mi+[(.363,.69),(.326,.668),(.31,.657),(.301,.631),(.283,.608),(.275,.582),(.258,.562),(.256,.55)],
mi+[(.36,.685),(.31,.656),(.296,.627),(.288,.6),(.271,.585),(.263,.556),(.243,.542)],
mi+[(.359,.688),(.316,.663),(.299,.634),(.284,.613),(.3,.597),(.29,.57),(.31,.555),(.29,.538),(.272,.538),(.258,.527),(.235,.507),(.202,.491)],
mi+[(.36,.685),(.304,.655),(.302,.63),(.278,.598),(.286,.574),(.258,.571),(.24,.544),(.22,.551),(.204,.544),(.169,.54)]]]
def route(cost,start,end):
 H,W=cost.shape
 queue=[(0,start)];dist={start:0};prev={}
 while queue:
  d,p=heapq.heappop(queue)
  if d>dist[p]:continue
  if p==end:break
  a,b=p
  for x,y in ((a-1,b),(a+1,b),(a,b-1),(a,b+1),(a+1,b+1),(a+1,b-1),(a-1,b+1),(a-1,b-1)):
   if not(0<=x<W and 0<=y<H):continue
   nd=d+(1.414 if x!=a and y!=b else 1)*cost[y,x]
   if nd<dist.get((x,y),np.inf):prev[x,y]=p;dist[x,y]=nd;heapq.heappush(queue,(nd,(x,y)))
 out=[end]
 while out[-1]!=start:out.append(prev[out[-1]])
 return out[::-1]
allrows=[]
for i,(name,n,l,t,w,h,x0,y0,c,r) in enumerate([('efes',7,27.20214843,38.03169723,.230026105,.10827344,2358,1580,640,380),('milet',8,27.10327156,37.76782508,.50811778,.315323797,1179,792,560,420)]):
 im=Image.open(name+'-sea.png');W,H=im.width,im.height//n
 def tile(x,y):
  a=np.asarray(Image.open(f'tiles/{12-i}-{x}-{y}.png')).astype(float)
  return a[:,:,0]*256+a[:,:,1]-32768+a[:,:,2]/256
 z=np.block([[tile(x,y) for x in range(x0-3,x0+4)] for y in range(y0-2,y0+3)])[r:r+H,c:c+W]
 def xy(p):return (int((27+p[0]-l)/w*W),int((t-37-p[1])/h*H))
 def ll(x,y):return [round(l+(x+.5)*w/W,6),round(t-(y+.5)*h/H,6)]
 rows=[]
 for j,guide in enumerate(guides[i]):
  sea=np.array(im)[j*H:j*H+H]>0
  regions,_=label(sea);ocean=regions==np.bincount(regions.ravel())[1:].argmax()+1
  guide=[xy(p) for p in guide]
  b=Image.new('L',(W,H));ImageDraw.Draw(b).line(guide,fill=1)
  land,_=label(~sea);low,_=label((~sea)&(z<20));shore=np.where((edt(~ocean)==1)&(low==low[guide[0][1],guide[0][0]]))
  x,y=guide[-1];k=np.argmin((shore[1]-x)**2+(shore[0]-y)**2)
  end=(int(shore[1][k]),int(shore[0][k]))
  cost=1+(edt(np.array(b)==0)/10)**2+np.maximum(gaussian_filter(z,1),0)**2/95
  cost[z>20]=np.inf;cost[sea]=np.inf
  path=route(cost,guide[0],end)
  last=np.argwhere(ocean[end[1]-1:end[1]+2,end[0]-1:end[0]+2])[0]
  path=[*path,*[(end[0]+int(last[1])-1,end[1]+int(last[0])-1)]]
  # Cartographic smoothing, retaining both ends and avoiding water before the final vertex.
  grid=np.array(path,float)
  smooth=gaussian_filter(grid,(4,0),mode="nearest")
  smooth[:3]=grid[:3];smooth[-6:]=grid[-6:]
  coords=[]
  for ii,(x,y) in enumerate(smooth):
   if ii<len(path)-1 and sea[round(y),round(x)]:x,y=grid[ii]
   coords.append(ll(x,y))
  rows.append(coords)
  print(name,j,len(path),coords[-1],max(z[y,x] for x,y in path))
 allrows.append(rows)
open('src/channels.js','w').write('export default '+json.dumps(allrows,separators=(',',':'))+';\n')
