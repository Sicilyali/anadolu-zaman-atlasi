# A point-based comparison of historical coastal models at Ephesus and Miletus

**Working data note • Anatolia Through Time • V20.11 • Sicilyali**

## Research question

What can a reader infer about a former harbour from two reconstructions of a delta? In this atlas a user can inspect a site while holding the spatial cell fixed and varying the historical phase. A political year and the nearest preceding coastal phase are shown separately. This distinction is needed at Ephesus and Miletus, where records of human activity and regional landscape change have different chronological resolutions.

## Material and method

The regional outlines draw on [Brückner and Stock](https://cnrs.hal.science/hal-04255653) and [Brückner](https://doi.org/10.11588/propylaeum.905.c11770). Six historical phases at Ephesus and seven at Miletus are supplemented by one modern reference in each region. The masks are interpretive atlas products. A mask at year 1 represents an approximate turn-of-era reconstruction. The modern endpoint does not imply a survey made in 2026.

At a location, longitude and latitude are mapped to a zero-based column and row within each site's geographic raster. Each cell is classified as water when its original alpha exceeds 127. Sensitivity codes are read independently from the band image. The map renders class transitions and the CSV records phase selection, cell indices, classification and source URLs. Areas are summed by row using spherical rectangles with radius 6,371.0088 km. No annual interpolation is performed.

## Results and validation

At the Eph 244 inventory coordinate the cell in column 357, row 314 is wet in the approximately 200 CE reconstruction and dry in the approximately 900 CE reconstruction. At MIL 233 the cell in column 244, row 440 is wet around 1000 CE and dry around 1500 CE. These interval comparisons do not date harbour abandonment. A cell and a dated core sample are different units of evidence.

For the atlas snapshots 560 BCE and 395 CE, Ephesus uses approximately 600 BCE and 200 CE. Miletus uses approximately 800 BCE and 300 CE. The independent mask calculation yields 16.38 and 141.10 square kilometres of modelled water-to-land transition respectively. The two spatial extents, resolutions and time spans preclude a direct comparison of rates.

The regression suite checks all 49 and 64 ordered pairs of phases against the prior implementation. It tests computational consistency. It cannot establish the historical accuracy of every shoreline. Core datum uncertainty, grid resolution and the use of modern topography limit interpretation. The 811 m eastern guide scenario at Miletus is local to one phase. Unmarked cells may also be uncertain.

## Reproduction and reuse

Run `python scripts/check_deltas.py` and `python scripts/check_channels.py` from the repository root. Build the static export and run `python check-coast.py` in web. [Methods](../METHODS.md) document registration trials and evidence. Consult [rights](../THIRD_PARTY_NOTICES.md) for each layer before redistribution. No atlas DOI or independent expert endorsement has been assigned in this manuscript.
