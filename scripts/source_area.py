"""Generate lossless-in-coordinate PA analysis inputs and independently check browser areas."""
import csv,hashlib,json,sys,zipfile,io
from pathlib import Path
from shapely import geometry,union_all,make_valid,transform
from pyproj import Transformer
z=zipfile.ZipFile(sys.argv[1])
zones=z.read('zones.geojson')
events=z.read('territorial_changes.csv')
assert hashlib.sha256(zones).hexdigest()=='9e3bed0a7b6ed52c27d5705b0c01c2bc2aff180a5a5f11ac32d16d4b1352ee89'
assert hashlib.sha256(events).hexdigest()=='b512cf42bafc20fbf632960f1a7a9809191fe74e3bfa56512a44bd09edec7d4e'
def parts(g):
 if g.geom_type=='Polygon':yield g
 elif hasattr(g,'geoms'):
  for c in g.geoms:yield from parts(c)
f=json.loads(zones)['features']
raw={r['id']:geometry.shape(r['geometry']) for r in f}
polys={k:union_all(list(parts(make_valid(v,method='structure')))) for k,v in raw.items()}
changes=sorted([[int(r['year']),r['zone_id'],r['change']] for r in csv.DictReader(io.StringIO(events.decode('utf-8-sig'))) if int(r['year'])<=1922],key=lambda r:r[0])
payload={'changes':changes,'zones':{k:geometry.mapping(v) for k,v in polys.items()}}
with zipfile.ZipFile('src/pa-source.zip','w',zipfile.ZIP_DEFLATED) as out:
 for name,data in [('zones.geojson',zones),('territorial_changes.csv',events),('analysis.json',json.dumps(payload,separators=(',',':')))]:
  info=zipfile.ZipInfo(name);info.compress_type=zipfile.ZIP_DEFLATED;out.writestr(info,data)
proj=Transformer.from_crs(4326,6933,always_xy=True)
def area(y):
 ids=set()
 for year,key,op in changes:
  if year<=y:(ids.add if op=='gain' else ids.discard)(key)
 return union_all([make_valid(transform(polys[k],proj.transform,interleaved=False),method="structure") for k in sorted(ids)])
a,b=map(area,map(int,sys.argv[2:4]))
print([g.area/1e6 for g in [a,b,a&b,b-a,a-b]])
