"""Exact subset for the default camera year, preserving row order and shared rings."""
import gzip,json
from pathlib import Path
folder=Path(__file__).resolve().parents[1]/'assets18'
rows,rings=json.loads(gzip.decompress((folder/'world.bin').read_bytes()))
chosen=[r for r in rows if r[1]<=1453<=r[2]]
ids=sorted({i for r in chosen for i in r[9]})
mapping={v:i for i,v in enumerate(ids)}
subset=[r[:9]+[[mapping[i] for i in r[9]]] for r in chosen]
payload=json.dumps([subset,[rings[i] for i in ids]],separators=(',',':'),ensure_ascii=False)
target=folder/'world1453.bin'
target.write_bytes(gzip.compress(payload.encode(),mtime=0))
selected,paths=json.loads(gzip.decompress(target.read_bytes()))
assert [r[:9]+[[paths[i] for i in r[9]]] for r in selected]==[r[:9]+[[rings[i] for i in r[9]]] for r in chosen]
print(len(selected),len(paths),target.stat().st_size)
