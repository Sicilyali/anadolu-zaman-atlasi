# V15 · Data credits and reuse

## Miletus

[milet.png](milet.png), [milet.webp](milet.webp), [milet-lines.png](milet-lines.png) are adaptations of [Miletus Peninsula Elevation, DAI 6339](https://geoserver.dainst.org/catalogue/#/dataset/6339). Miletgrabung 2022, F. Neupert (BHT, 2020, Pléiades stereo), L. Steinmann (MegaMil, edited and smoothed using ancient coast research by H. Brückner et al.). The metadata identifier says cc_by but the detailed description explicitly specifies [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). These three adapted files are distributed under CC BY-NC-SA 4.0. Non-commercial use only. For other uses contact the [Miletus Excavation](https://www.miletgrabung.uni-hamburg.de/en/material/karten.html). Changes include geographic resampling, zero floor, decimetre encoding, hillshade, colours and isolines.

[north.png](north.png) derives from [Miletus North Elevation Contours, DAI 5684](https://geoserver.dainst.org/catalogue/#/dataset/5684), BHT, Michael Breuer and Jens Rothe, CC BY per catalogue. WMS transparency extracted for recolouring. The northern survey is separate from the ancient coastline edit. The rendered labels and contours retain the original WMS geometry at the requested resolution.

## Ephesus

[efes.png](efes.png), [efes.webp](efes.webp), [efes-lines.png](efes-lines.png) are cropped, resampled, clipped, encoded and shaded derivatives of [Copernicus DEM GLO-30](https://doi.org/10.5270/ESA-c5d3d65). The original licence and notices remain applicable.

produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.

[Product and licence](https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM)

## Reproduction

Download [Miletus WCS](https://geoserver.dainst.org/geoserver/ows?service=WCS&request=GetCoverage&coverageid=geonode__Miletus_DHM_BHT_coastline_edit2022_smooth&format=image%2Ftiff&version=2.0.1&compression=DEFLATE&tileWidth=512&tileHeight=512), [GLO-30 tile](https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_N37_00_E027_00_DEM/Copernicus_DSM_COG_10_N37_00_E027_00_DEM.tif) and [BHT WMS](https://geoserver.dainst.org/gs/wms?service=WMS&request=GetMap&version=1.1.1&layers=geonode:Miletus_North_contour_no_trenches_from1dm&styles=&srs=EPSG:4326&bbox=27.27566,37.53068,27.28493,37.53651&width=1600&height=1264&transparent=true&format=image/png). From the repository root use Python with NumPy, Rasterio, SciPy, ContourPy and Pillow.

```sh
python scripts/terrain.py milet.tif efes.tif north.png
```

Source SHA-256 in the same order as the command arguments

```
721188156ddf4c6a9e0b326dfc8e4492ae422c392e15c1ed3f2c4e32eb218c48
3aecaa74d2db4489b5207f2e37c57e533fa986ceb023090051a8ac9de0c143f8
3b8ceb04246ab10c3bca4e09d7c9767152572b9f543c470e10b8439c654e5494
```
