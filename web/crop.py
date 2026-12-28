"""Build dependency: python -m pip install turbojpeg==0.0.2"""
import json,sys,turbojpeg
from pathlib import Path
root=Path(sys.argv[1])
src=(root/'1.jpeg').read_bytes()
for t in json.load(sys.stdin):
    data=turbojpeg.transform(src,crop=True,optimize=True,**{k:t[k] for k in ('x','y','w','h')})
    (root/'tiles'/(t['id']+'.jpeg')).write_bytes(data)
# Reorder existing quantized DCT coefficients, without a second quantization.
relief=root/'3.jpeg'
relief.write_bytes(turbojpeg.transform(relief.read_bytes(),optimize=True,progressive=True))
