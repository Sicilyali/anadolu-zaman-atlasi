# Data rights and third-party notices

The MIT license covers original software only. It does not relicense the data, quotations, third-party code, imagery or maps. CSV and PNG exports retain the relevant source obligations. Credit changes such as filtering, simplification, coordinate transformation, resampling and recolouring where applicable.

| Material | Provider and terms |
| --- | --- |
| WebGL scene and Three.js core | [Three.js](https://threejs.org) · [MIT notice](src/Three-LICENSE.txt). The web build uses a limited renderer for the atlas plane. |
| Ancient historical geography | André Ourednik, [Historical Basemaps](https://github.com/aourednik/historical-basemaps) · [GPL-3.0](src/GPL-3.0.txt). Processed geometry can be exported from Sources. The GPL text belongs to this layer. |
| Political snapshots | Seshat Global History Databank, [Cliopatria](https://doi.org/10.1038/s41597-025-04516-9) and O. E. Öngel, [Padişahlar Atlası](https://doi.org/10.5281/zenodo.24258905) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Polygons were simplified, filtered and aggregated. |
| Roman roads | De Soto et al., [Itiner-e](https://doi.org/10.5281/zenodo.17122148) · CC BY 4.0. Regional selection and classified line styles. |
| Modern base and relief | [Natural Earth](https://www.naturalearthdata.com/) public domain. [Mapzen source-specific credits](https://github.com/tilezen/joerd/blob/master/docs/attribution.md) apply to the terrain. |
| Miletus | Miletgrabung 2022 coastline and DAI–RUB–UHH–BHT survey data, adapted under CC BY. Pléiades relief and derived lines from DAI 6339 are treated as [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). Separate BHT northern contours use CC BY. See [dataset-level notes](terrain/README.md). |
| Ephesus | [Copernicus DEM GLO-30](https://doi.org/10.5270/ESA-c5d3d65) and the [original attribution and modifications](terrain/README.md). |
| Satellite comparison | Contains modified Copernicus Sentinel data 2025. See [methods](METHODS.md). |
| Boreholes, archaeological locations, reconstructed coasts and route interpretations | See feature sources in [cores.geojson](cores.geojson), [palaeo.geojson](palaeo.geojson) and [METHODS.md](METHODS.md). A citation alone does not grant permission to reproduce a paper's figures. |

A combined archive has no blanket Creative Commons grant. Check each source before extracting or commercially redistributing data. Repository software dependencies retain their own licenses as recorded by npm.

GIS export uses clipper-lib 6.4.2 (Angus Johnson, Boost Software License), jsPDF (MIT), fflate (MIT), and DejaVu Sans. See web/package-lock.json for versions and src/*-LICENSE.txt in the built application for font, jsPDF and fflate notices.
GeoPackage export uses sql.js (MIT). See src/sql.js-LICENSE.txt in the build.
