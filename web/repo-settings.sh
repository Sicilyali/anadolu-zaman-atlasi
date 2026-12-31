#!/bin/sh
set -eu
repo=Sicilyali/anadolu-zaman-atlasi
gh repo edit "$repo" --homepage 'https://sicilyali.github.io/anadolu-zaman-atlasi/' \
  --description 'Anatolia Through Time • Interactive 3D historical GIS of Anatolia, Ottoman borders and ancient coastlines at Ephesus and Miletus. Türkçe / English.' \
  --add-topic historical-gis,digital-humanities,anatolia,ottoman-empire,webgl,threejs,archaeology,coastal-geomorphology,turkiye
gh label create 'veri doğrulama' --repo "$repo" --color 326659 --description 'Bilimsel kaynak ve konum kontrolü' --force
