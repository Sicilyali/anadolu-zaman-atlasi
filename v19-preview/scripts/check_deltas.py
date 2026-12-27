"""Independent mask-area regression for the default V17 comparison."""
from PIL import Image
import numpy as np

for site, count, north, width, height, expected in [
    ('efes', 7, 38.03169723, .230026105, .10827344, 16.4),
    ('milet', 8, 37.76782508, .50811778, .315323797, 141.1),
]:
    image = Image.open(site+'-sea.png').convert('RGBA')
    masks = np.split(np.asarray(image)[:,:,3] > 127, count)
    a,b = (masks[0], masks[3]) if site=='efes' else (masks[1],masks[4])
    rows,cols = a.shape
    edges = np.linspace(north, north-height, rows+1)
    area = -np.diff(np.sin(np.radians(edges))) * np.radians(width/cols) * 6371.0088**2
    dry = (a & ~b).sum(axis=1) @ area
    wet = (~a & b).sum(axis=1) @ area
    print(site, dry, wet)
    assert round(dry,1)==expected and round(wet,1)==0
