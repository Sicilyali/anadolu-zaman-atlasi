# Anatolia Through Time · V20.11 · one 3D atlas

[Launch](https://sicilyali.github.io/anadolu-zaman-atlasi/?lab=1&lang=en) · [Türkçe](https://sicilyali.github.io/anadolu-zaman-atlasi/?lab=1&lang=tr)

1. The integrated analysis panel reads the losslessly repacked data without executing archived scripts. Serve both files over HTTP. The same camera and terrain support both workflows. English controls coexist with original Turkish regional records and place names.
2. One-year comparison shows Ottoman-labelled Cliopatria polygons whose interval includes the selected year versus the last available year-end Padişahlar Atlası reconstruction. Two-date mode uses the latter twice, with the political background fixed at A. The effective PA years appear in order. These are different models, not independently verified equivalent definitions of control. Projected coastlines, dependency rules, generalisation and event dates affect the comparison. White indicates an unavailable whole layer. Grey land means no drawn polity. Neither implies empty land. Local absence within a polygon dataset cannot be separated from missing observations. Approximate edges are dashed. Yellow dots follow PA regions with disputed or offset event dates for the selected year, not measured positional errors.
3. Area is a 0.05 degree raster estimate over 5–75 E, 10–55 N using cell area weighted by cosine of latitude, rounded to 100 km². Turnover counts occupancy flips at 0.1 degrees over distinct PA snapshots. No interpolation. Point histories count changes in matched label sets across sampled dates through 1922, excluding unmatched pairs. Names, overlaps and sparse sampling prevent inference of actual regime counts. Modern countries use Natural Earth. Asterisks indicate v5 editorial approximations, including the early Hittite core and republican transition. The 1923 frame excludes the overlapping Ottoman label. The modern frame is a dataset snapshot.
4. Ten approximate place markers and two battle vicinities are illustrative. Links supply context, not surveyed coordinates. Distances are local planar estimates. Mapzen-derived modern elevations are sampled at 20 m quantisation, not archaeological strata. The six short tours use discrete dates and camera motion only. Source links and licences in README apply. Point CSV uses the last column for PA inclusion. Without a point, CSV lists the political background. Use the citation download alongside dataset DOIs.
5. Further work requires checking territorial definitions, independent review of 1453 and 1923 and a geometry-level provenance audit. [Itiner-e](https://itiner-e.org/about) CC BY 4.0 is a candidate for roads. [UNESCO](https://www.unesco.org/en/silk-roads/about-silk-roads) provides trade context, not licensed route lines. [Ephesus study](https://www.sciencedirect.com/science/article/pii/S104061821631521X) is a research lead. No palaeoshorelines, roads or trade lines have been digitised. Review pending. Record reviewer affiliation, scope, objections and revisions before scholarly use.

## V7 changes

One terrain mesh, shared timeline and camera. The shader splits two registered textures in screen space. Difference mode uses opposite hatch angles for single-source areas. Political labels remain contextual at year A. The PA area estimates use input outlines, while display is clipped to the modern land mask. Point matches are independent of map label priority. The analysis background series is Cliopatria with marked supplements, not every editorial polygon of the atlas.

Approximate reference points, manually located, are provided for [Via Sebaste](https://www.anatolianroads.org/via-sebaste/), [Sultanhanı](https://www.ktb.gov.tr/genel/medya/iltanitimbrosuru-eng/aksaray_eng.pdf#page=55) and [Miletus](https://www.miletgrabung.uni-hamburg.de/en/milet/milet-landschaft.html). These context links do not supply licensed historical polylines. No third-party map was traced. Review priorities include control versus suzerainty, urban location changes, the 1453 effective dates, transition years 1920–23, and paleogeographic dating. No expert endorsement is implied.

## V8

This version supersedes the earlier points-only notes. All overlays share the main terrain camera. The political chronology and environmental reconstructions have different temporal resolutions.

- Brückner, H., & Stock, F. (2023). [How ancient societies dealt with the siltation of their harbours – the example of Ephesus](https://cnrs.hal.science/hal-04255653), fig. 1, after Brückner et al. (2017), fig. 10. Approximate phases at 600 and 400 BCE, the turn of the era, Roman–early Byzantine, middle and late Byzantine. Numeric keys 1, 200, 900 and 1200 are display anchors, not dated measurements.
- Brückner, H. (2021). [Milesian delta study](https://doi.org/10.11588/propylaeum.905.c11770), pp. 33–36, fig. 1, p. 34. Generalised fronts for 1500, 800 and 300 BCE, around the turn of the era, 300, 1000 and 1500 CE.
- Both series are independent schematic interpretations of delta advance, using towns, map scale and hill positions for approximate placement. These are selected open stretches of the delta front, not survey results, complete water polygons, or digitised harbour perimeters. No measured positional error is available. An atlas year selects the latest earlier or matching anchor, not an annual interpolation. Some early phases are only visible as previous lines. Late phases persist until the modern view. The political polygons retain their original coastline. Local relief is derived from [Mapzen Terrarium](https://github.com/tilezen/joerd/blob/master/docs/attribution.md) zoom 12 and 11 elevation mosaics, with custom shading. Modern low ground and water can be difficult to separate.
- De Soto, P., et al. (2025). [Itiner-e static version 2024](https://doi.org/10.5281/zenodo.17122148). [Itiner-e credits and CC BY 4.0](https://itiner-e.org/about). The [Mazzamurro et al. network research repository](https://github.com/MatteoMazzamurro/roman-road-networks/tree/22a44a8c4738d6fbbca1283e9c848896c9ab5144/data/roman_roads) provided the export. The adapted roman.bin layer is shared under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). World Mercator coordinates were converted to WGS84 longitude and latitude, rounded to four decimal places. Retained parts have a vertex within 25.5–44 E and 35.7–42.4 N. Extents cross modern borders. Lines are not annual. Of 2,201 parts, 309 are Certain, 1,860 Conjectured and 32 Hypothetical. The gzip JSON stores source row index, name, road type, segment certainty, contributor, references and coordinate sequence. The source row index is zero-based and specific to this export.
- Önge, M. (2004). [Restoration of Zazadin Han, a 13th century Seljukid caravanserai near Konya](https://open.metu.edu.tr/bitstream/handle/11511/14191/index.pdf#page=122) [Master’s thesis, Middle East Technical University], section 5.2. Three routes were independently sketched between documented towns and caravan stops. Intermediate vertices indicate a general direction only. Eastern route truncated at Erzurum. No surveyed medieval road alignment is claimed. V9 limits this reference to 1201–1300.

## V9

The local water layer extends the V8 delta fronts into interpretive water masks. Modern Mapzen Terrarium elevations at zoom 12 (Ephesus) and 11 (Miletus) constrain hand-drawn bay envelopes. Smoothed modern heights below 14 m and 16 m respectively screen out uplands. These are modelling cutoffs, not ancient sea levels. Large contiguous near-zero elevation areas approximate modern water. Masks were nested backwards to model net progradation. This suppresses temporary reversals and cannot resolve minor channels, subsidence, lagoon salinity, exact harbour basins or sea depth. The graphic flattens covered terrain vertices. Cyan is a shore accent. The westward transition blends two snapshots only. The last phase persists until the next reconstruction. Before the earliest source, the modern backdrop remains. Political analysis still uses the source polygons, not reconstructed shorelines. No independent validation.

Road visibility is an editorial period filter. Roman imperial reference 27 BCE–395 CE, represented by 200 and 395 in the current timeline. Seljuk caravan routes use the thirteenth century (1201–1300). These bounds do not establish construction dates or discontinuation of individual roads. Linework, stops, picking and legends share the same filter.

## V10 · Delta channels and port areas

The lines cover only the lower reaches within the two V9 delta models. They are **hypotheses generated here**, not measured palaeochannels. Published material informs the order of delta advance, harbour relocation and general distributary directions. It does not provide a continuous, georeferenced list of river mouths. Modern topography postdates all historical snapshots. No discharge, navigability or sediment transport is inferred. Do not use the model vertices as archaeological observations.

- [Brückner & Stock, 2023, fig. 1 and discussion](https://cnrs.hal.science/hal-04255653) and [Stock et al., 2013](https://www.sciencedirect.com/science/article/pii/S1040618213001341) inform the Ephesus sequence. The thin access canal at the Roman basin is separate from the proposed Kaystros course. Its path is schematic.
- [Brückner, 2021, fig. 1](https://doi.org/10.11588/propylaeum.905.c11770) provides the regional Maeander delta framework. [Brückner, Herda, Müllenhoff, Rabbel & Stümpel, On the Lion Harbour and other Harbours in Miletos](https://tidsskrift.dk/pdia/article/download/24132/21170/55836), especially sections 3 and 4 and figure 26, informs the port areas and late river access. The fourth-century account places the mouth west of Miletus between Lade and the mainland. Because the V9 water mask gives a different outlet, the 395 view marks the literary alternative separately. Neither location is a survey fix.
- Site markers represent broad eras, not exact openings, closures or surveyed quays. Several port basins fit within a few pixels at regional scale. Historical sites are not moved to the nearest grid coastline. Delta margins, older channels and harbour works are generalisations. Modern endpoints are model estimates too.

### Reproduction

From the repository root, run `python scripts/build_channels.py` with NumPy, SciPy, Pillow and Mapzen Terrarium elevation tiles under `tiles/Z-X-Y.png` (12, X 2355–2361, Y 1578–1582 and 11, X 1176–1182, Y 790–794). The script combines hand-set guide corridors, V9 shore masks and a least-cost path over modern low ground. It excludes water and cells above 20 m before connecting the last land cell to the dominant water component. The cost discourages high ground and distance from each guide. The cutoff and guide vertices are design choices, not estimates of historical sea level. Lines are smoothed for display. Water masks govern the six Ephesus and seven Milesian historical phases plus two modern references. The main timeline samples these phases, so it can skip a phase. The last reconstruction is held until the next one. Years before the first applicable phase omit its channel.

Run `python scripts/check_channels.py` to test that the terminal vertex is in water and earlier vertices are on land for all 15 paths. This checks internal consistency only.

## V11 · Evidence and comparison

The year is the political snapshot. Each coast uses the latest available phase at or before that year. At 395 CE Miletus uses the circa 300 CE reconstruction. These modern-terrain masks and illustrative channels cannot be used to measure ancient harbour depth, distance, sedimentation rate or annual change. See the regional figure references in V9–10. The fourth-century Lade interpretation remains separate from the model outlet.

The fifth chapter returns to the earlier comparison year (Ephesus 200, Miletus 395). The opacity slider blends true-colour imagery over the model. Labels are interpretive overlays. Outside each image footprint the normal atlas remains visible. Contains modified Copernicus Sentinel data 2025. Acquisition 2025-07-30, Sentinel-2C L2A TCI, [Miletus 35SNB](https://earth-search.aws.element84.com/v1/collections/sentinel-2-l2a/items/S2C_35SNB_20250730_0_L2A) and [Ephesus 35SNC](https://earth-search.aws.element84.com/v1/collections/sentinel-2-l2a/items/S2C_35SNC_20250730_0_L2A). Bilinear reprojection from UTM 35N to EPSG:4326, JPEG 1900 × 1240. Bounds west/south/east/north respectively 26.99/37.42/27.69/37.78 and 27.18/37.89/27.48/38.05. These images document modern land cover only.

Itiner-e route classes in roman.bin count segments, not kilometres or probabilities. Solid 309 Certain, dashed 1860 Conjectured, dotted 32 Hypothetical. Filtering affects both drawing and selection. The atlas period filter does not date individual roads.

## V12

### Kapsam ve bulgular

Efes’te Roma / Erken Bizans evresinin liman havzası ve erişim kanalı, Milet’te yaklaşık MS 300 evresinde Latmos Körfezi’nin bir kesimi yeniden yorumlandı. Diğer evrelerin su yüzeyleri değişmedi. [GeoJSON](palaeo.geojson) çizgileri EPSG:4326 boylam ve enlem sırasındadır. Bunlar yalnızca modelin yapımında kullanılan yerel kılavuzlardır. [Hesaplama](scripts/palaeo.py) girdileri ve sınırlamalar aşağıdadır.

| Kayıt | Bulgular | Model ile karşılaştırma |
|---|---|---|
| Eph 244, UGAMS 8223 | Yüzeyden 3,77 m, birim 5b, tohumlar, kalibre MS 256–402 | Kanal tortusu. MS 395 görünümünde kanal suyla bağlantılı. Kesin genişlik ve işletme süresi çıkarılamaz. |
| Eph 276, Lyon-9959 37624 | Yüzeyden 3,62 m, birim 4a, odun, kalibre MS 558–649 | Acı su etkili havza. MS 600 kesitinde önce kara görünen havza merkezi artık su. MS 200 için doğrudan yaş kanıtı sağlamaz. |
| Mil 3 | Güncel deniz seviyesinin yaklaşık 2,25–0,25 m altında acı su göstergeleri ve Erken Bizans seramiği | Aslanlı Liman çevresinde önceki model zaten su gösteriyordu. Bu uyum, doğudaki delta cephesini veya açık deniz koşullarını doğrulamaz. |
| Mil 262 | Antropojenik dolgu içinde MÖ 733–406 radyokarbon aralığı, daha geç seramik bulguları | Yerel insan müdahalesi. Bölgesel doğal delta ilerlemesine dayanak yapılmadı. |

Tarihler tortudaki malzemeye aittir. Kesin karot koordinatları elde edilmedi. Karşılaştırma liman ve kanal ölçeğinde, nitelikseldir. Bunlar bağımsız saha doğrulamaları değildir.

### Registration and uncertainty

- Ephesus. [Stock et al. (2016)](https://doi.org/10.1002/esp.3914), fig. 2a, table I and facies discussion. Page 3 rendered north up at width 740 px. Linear registration from marginal graticule readings x 103,332,561 for 27°19′,20′,21′ E and y 435,721 for 37°57′,56′ N. The 500 m bar spans about 79 pixels, consistent with the grid. No independent positional RMSE. The V11 marker (27.333,37.938) shifted approximately 760 m to the interpreted basin centre. This measures the revision, not its accuracy. Fig. 2b is oblique and was not used as a plan. The canal is widened by a pixel for continuity. Its width is symbolic. The final stretch of the model river stops at first water instead of crossing the new canal. Earlier atlas dates reuse the harbour site only.
- Miletus. [Brückner (2021)](https://doi.org/10.11588/propylaeum.905.c11770), p. 34 fig. 1. Figure frame approximately 1100 × 725 px (PDF volume page 44 rendered to 1400 px long side, trimmed, resized to 1100 px width, crop from y 72). Eight approximate image ties around the Dilek peninsula and Bafa shore to the V11 Sentinel crop resized to 950 × 620. Six-parameter affine fit, approximate metric scales 65 and 64.45 m per reference pixel. Fit RMSE 462 m, leave-one-out RMSE 811 m. Clustered shore points may themselves have moved. Neither number measures ancient shoreline accuracy. Only the eastern sector was adjusted, retaining later water and limiting edits to existing model water. The altered sector is a regional hypothesis. [Brückner et al.](https://tidsskrift.dk/pdia/article/download/24132/21170/55836), sections 3.3–3.4 and fig. 19, inform the harbour interpretation separately.
- Thesis context only. [Stock, Ephesus and the Ephesia](https://kups.ub.uni-koeln.de/6368/) and [Müllenhoff, Büyük Menderes delta catalogue record](https://katalog.slub-dresden.de/en/id/0-1187766135). No coordinates taken from thesis metadata.
- Reproduce from V11 (b14a5851) water PNGs and channels.js with the V12 scripts. Run `python scripts/palaeo.py` then `python scripts/check_channels.py` with NumPy, SciPy and Pillow. Do not regenerate V10 channels afterwards. Guide lines are local interpretations. Published figures are not bundled. Independent specialist review remains outstanding.

## V13

### Sondaj envanteri

[GeoJSON](cores.geojson) nokta sırası boylam, enlem. Kaynağın özgün koordinat metni korunur. Ondalık basamaklar ölçüm doğruluğunu göstermez. Beyaz halkalar tüm dönemlerde araştırma yerlerini gösterir. Sondajlar seçili tarihi otomatik olarak doğrulamaz.

| Kayıt | Dayanak | Konum sınırlaması |
|---|---|---|
| EPH 204 | [Brückner, Urz ve Seeliger, s. 91](https://webdoc.sub.gwdg.de/ebook/serien/qa/GeoRS/01.pdf#page=97), Çukuriçi Höyük | WGS84. Yerleşim kaydı |
| MIL 233 | [Aynı yayın, s. 88, Şekil 3f](https://webdoc.sub.gwdg.de/ebook/serien/qa/GeoRS/01.pdf#page=94), Athena çevresi | Derece, dakika, saniye. Datum teyit edilmedi |
| BAFA09P02 | [Bafa Gölü çalışması, §2.1](https://doi.org/10.1002/gea.21791) | Derece ve ondalık dakika. Datum teyit edilmedi. Göl kaydı |
| Eph 244, Eph 276, Mil 3, Mil 262 | V12 kaynakları | Kesin konum teyit edilmedi. Geometri boş |

Datum belirtilmeyen iki nokta görüntüleme için WGS84 varsayımıyla çizilir. Kontrol noktası olarak kullanılmadı.

### Kıyı kuşakları

[Üretim kodu](scripts/evidence.py) V12 su maskelerindeki 6 Efes ve 7 Milet evresini ayrı işler. Açık sarı kenar çizgisi kara ve suyun birleştiği hücrelerin iki yanını gösterir. Hücre boyu yaklaşık 30 m ve 60 m. Koyu sarı kuşak, önceki veya sonraki tarihsel evre ile su sınıfı değişen ve seçili kıyıya en az diğer kıyı kadar yakın hücrelerin birleşimidir. İlk ve son tarihsel evrede birer komşu kullanıldı. Modern görüntü karşılaştırmaya katılmadı. Evreler arası süre eşit değildir. Bu kuşak hareket duyarlılığı gösterir, ölçülmüş hata veya olasılık vermez. Dar kuşak yüksek doğruluk anlamına gelmez.

Mor bölge sadece Milet yaklaşık MS 300 evresinde V12 kılavuzunun doğu kesimi boyunca 811 m yarıçaplı kayıt hatası senaryosudur. Bu değer liman konumuna, diğer dönemlere veya tüm deltaya genellenemez. Model uygulanmayan tarihlerde kuşak yoktur.

### Milet için dönüşüm deneyi

Sekiz noktanın her biri sırayla çıkarıldı. Kalan yedi nokta ile model yeniden kuruldu. Dışarıda bırakılan noktanın görüntü düzlemindeki farkı V12 ölçeğiyle metreye çevrildi. Sayılar yaklaşık ve yuvarlatılmıştır.

| Model | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | RMSE (m) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Afin, 6 parametre |940|1242|939|126|503|965|647|579|811|
| Benzerlik, 4 parametre |584|1102|668|99|498|999|826|529|726|

İkinci model dönme, öteleme ve tek ölçek kullanır. 6 ve 7 numaralı noktalarda hata büyüdü. Aynı sekiz nokta model seçiminde de kullanıldığı için 726 m bağımsız test sonucu değildir. Kıyı geometrisi V12 olarak tutuldu.

Öncelikle 2 ve 6 numaralı eşleşmeler özgün baskıda yeniden okunmalı. Sırf hata yüksek diye nokta çıkarılmamalı. Haritanın özgün koordinat sistemi, varsa sayısal vektörleri ve pafta kenarındaki koordinat işaretleri edinilmeli. Güncel kıyı yerine iki kaynakta da ayırt edilebilen sabit kaya çıkıntıları ve yerinde duran yapı köşeleri, özellikle ortadaki boşluğu kapsayacak biçimde seçilmeli. Arazi referansları UTM 35N düzlemine dönüştürülmeli. Her iki model, kalibrasyona hiç katılmayan bağımsız noktalarda ve bölge bazında karşılaştırılmalı. Yöntem bağlamı için [harita referanslandırma incelemesi](https://doi.org/10.1080/15230406.2019.1604161).

### English summary

Three published coordinate pairs, two with unverified datums. Four records have null geometry. Yellow compares adjacent historical model phases and marks raster edges. Purple illustrates the local V12 registration scenario only. These are not confidence intervals. Similarity improves internal leave-one-out RMSE from 811 to 726 m but lacks independent validation. V12 geometry is retained.

## V14

### Milet yarımadası

[Hamburg Üniversitesi Milet kazı projesi](https://www.miletgrabung.uni-hamburg.de/en/material/karten.html) · [DAI WFS](https://geoserver.dainst.org/gs/wfs?service=WFS&request=GetCapabilities) · [QGIS verisi](milet.geojson)

| Kaynak | Kapsam ve işlem |
|---|---|
| [6374](https://geoserver.dainst.org/catalogue/#/dataset/6374), [6371](https://geoserver.dainst.org/catalogue/#/dataset/6371), [6370](https://geoserver.dainst.org/catalogue/#/dataset/6370) | Miletgrabung 2022, Lisa Steinmann, H. Brückner ve diğerlerinin yayımladığı rekonstrüksiyonlardan. İlk Tunç (yaklaşık MÖ 2500), Arkaik, Roma İmparatorluk. DAI lisans alanı cc_by. |
| [6319](https://geoserver.dainst.org/catalogue/#/dataset/6319) | Miletgrabung (DAI–RUB–UHH–BHT), 2013–2022 ölçüm ağı, cc_by. Haritada yalnızca 108 istasyonun konumları korunmuştur. |
| [Bölge](https://doi.org/10.11588/propylaeum.905.c11770) | Brückner (2021), Şekil 1. Kesikli deneme çizgisi atlasın kendi yorumudur. DAI tarafından sağlanmamıştır. |

Attribution for CC BY materials: Miletgrabung 2022 (coastlines), Miletgrabung DAI–RUB–UHH–BHT (network). Adapted by the atlas. Original metadata and licence links above. WFS layers retrieved in EPSG:4326, clipped to 27.2456–27.2953 E, 37.51325–37.5424 N, simplified at 2 m in UTM 35N. The tolerance is not a statement of accuracy. The local window displays interpreted water and its shoreline over the existing base. No new bathymetry or terrain is inferred.

Karşılaştırma çerçevesinin düz kenarları veri sınırıdır. Elle seçilen dönem zaman çizelgesinden bağımsızdır. Otomatik seçim MÖ 560 için Arkaik, MS 200 için Roma, MS 395 için bölgesel MS 300 denemesini açar. MÖ 2500 siyasi zaman dizisinin dışında kaldığı için elle seçilir. Belirsizlik kuşakları ve temel su modeli V13'e aittir. Yeni karşılaştırma katmanına aktarılmaz. Yerel katmanlar özgün saha ölçüm dosyası değil, yayımlanmış yorumların sayısallaştırılmış biçimidir.

### İki farklı konum deneyi

**Yerel ağ.** İstasyon kimliğine göre sıralanan 108 kayıt arasından ilk ve her beşinci kayıt test için ayrıldı. 86 nokta ile yerel Bendt koordinatlarından UTM 35N'ye dört parametreli benzerlik dönüşümü kuruldu. Ayrılan 22 noktada yatay RMSE 0,0092 m. Bu, aynı katalogdaki iki koordinat gösteriminin tutarlılığıdır. Kıyının, sondajların ya da istasyonların mutlak konum doğruluğunu ölçmez. 108 nokta bölgesel yayının üzerinde tanımlanamadığı için bölgesel denkleme alınmadı.

**Delta.** V12'de tanımlanan Şekil 1 görüntüsü ve 950 × 620 piksele indirilen Milet Sentinel kırpımı kullanıldı. Görsel olarak ayırt edilen kayalık burunlar, ada ve kıyı ayrıntıları Dilek–Sisam ve Bafa çevresinde eşleştirildi. Bunlar ölçülmüş nirengi noktaları değildir. Görüntü piksel merkezleri EPSG:32635'e dönüştürüldü. Yeni modelin sekiz eşleşmesinin yedisini sırayla kullanıp kalan birini tahmin eden çapraz doğrulamada RMSE yaklaşık 99 m. Aynı iki kümenin kendi içinde benzemesi bu değeri iyimser kılabilir.

| Uygulama | Hesaba katılmayan yedi görüntü eşleşmesindeki RMSE |
|---|---:|
| V13 benzerlik denemesi | 1.201 m |
| V14 benzerlik denemesi | 479 m |

V14 kontrol farkları sırasıyla yaklaşık 62, 20, 1019, 524, 520, 138 ve 38 metredir. V13'teki 726 m başka bir test düzenine aittir. Yedi kontrol noktası denkleme girmedi ancak geliştirme sırasında hatalar görüldü. İlk denemede belirsiz bir kıyı eşleşmesi (231,307 → 198,284) yerine Sisam'daki burun (103,115 → 98,120) kullanıldı. Aynı kontrol setinde ilk deneme yaklaşık 513 m idi (yaklaşık piksel ölçeği). Kör saha doğrulaması yoktur. Orta deltada yeni sabit kontrol noktaları bulunmadan kesikli çizgi ana su modeline işlenmeyecek.

### Ek sondajlar

[Brückner vd. (2010), Şekil 5b ve 5f](https://doi.org/10.1016/j.quaint.2008.11.016). MIL 233 koordinatı, planın kuzey oku ve 20 m grafik ölçeği (77 piksel) kullanılarak MIL 30, 151, 153, 231 ve 232 için göreli konumlar okundu. Tek dayanak konumundaki hata tüm gruba aktarılır. Bunlar doğrudan yayımlanmış koordinatlar değildir. [Envanter](cores.geojson) içinde estimated=true ve ekranda pembe ≈ işaretiyle ayrılırlar. Yakın noktaları ayırt etmek için kayıt adına dokunun. Altlık bu büyütmede parsel hassasiyetinde değildir.

### Reproduction

Run `python scripts/registration.py` with NumPy, pyproj and Shapely 2.x. The script requests four WFS feature collections, caches them under cache/ and writes milet.geojson and cores.geojson. An optional directory argument selects a local WFS cache. The seven checks were excluded from fitting but inspected during development. No independent survey validation of the regional shoreline is claimed.

## V15

[Veri sahipleri, kaynak dosyalar, lisanslar ve üretim adımları](terrain/README.md)

Milet 3B ve Efes 3B düğmeleri aynı haritanın yüzeyini değiştirir. Zaman çizelgesi işaretlerin tarihini seçer. Seçili topoğrafya sabittir. Tarihsel deniz dolgusu, belirsizlik kuşakları ve yerel karşılaştırma poligonları için Kıyıya dön seçilir. Akarsu ve liman işaretleri tarihsel yorumlardır. Modeldeki kıyı ile uyuşmaları garanti edilmez.

| Özellik | Milet | Efes |
|---|---|---|
| Kaynak | F. Neupert / BHT, Pléiades stereo, antik kıyıya göre düzenlenmiş ve yumuşatılmış | Copernicus GLO-30, güncel yüzey, yapı ve bitki örtüsü etkisi |
| Girdi | UTM 35N, yaklaşık 2 m hücre | 1 yay saniyesi, bu enlemde yaklaşık 24,5 × 30,9 m |
| Web yüksekliği | 2200 × 1676 | 565 × 302 |
| Üretilen eş yükselti aralığı | 5 m | 20 m |

Milet kuzeyinde 0,09 dereceden dar görünümde küçük çerçeve içinde 5 m çizgilerin yerini ayrı BHT WMS çizgileri alır. WMS sunum görüntüsünden kot verisi okunmaz. Zemin kotu Pléiades türevine aittir. Bu iki veri kaynağı arasında, özellikle dolgu ve kıyı alanlarında fark görülebilir. Kuzeydeki çizgiler antik deniz derinliği değildir.

[Klotz ve diğerlerinin Efes fotogrametri çalışması](https://www.cipaheritagedocumentation.org/wp-content/uploads/2018/11/Klotz-Photogrammetry-in-Ephesos-%E2%80%93-Recording-basic-spatial-data.pdf) yerel model ve eş yükselti üretimini belgeler. Çalışmanın indirilebilir, yeniden dağıtılabilir sayısal yüzeyini doğrulayamadık. Bu sürüm çalışmanın verisini içermez.

Dönüşümde iki doğrultuda doğrusal enterpolasyon kullanıldı. Eksi yükseklikler sıfıra kırpıldı. Yükseklik kodlaması desimetre birimindedir. Bu kodlama ölçüm duyarlılığı vermez. Harita üzerindeki sorgu yaklaşık değerleri metreye yuvarlar. Düşey abartı yalnızca görüntüye uygulanır. Yüzeyin kenarlarındaki yüzde dörtlük şeritte ana araziye geçiş yumuşatılır. Three.js ağı bakış ölçeğine göre yeniden örneklenir. Kaynak çözünürlüğü ekranda her noktada korunmaz. Çizgiler ve sanal arazi mühendislik ölçüsü, antik kot veya batimetri için kullanılmamalıdır.

## V16

### Efes liman sondajları

[Stock ve diğerleri](https://doi.org/10.1002/esp.3914), “Master core” başlıkları, Tablo I, Şekil 4 ve litostratigrafi açıklamaları. V12–V13 belgelerindeki iki eksik koordinat bu sürümde tamamlandı. Kaynakta derece, dakika ve saniye olarak yer alan değerler [envanterde](cores.geojson) özgün biçimleriyle de saklanır.

| Sondaj | Doğu | Kuzey | MS 395 görünümündeki hücre |
|---|---:|---:|---|
| Eph 244, kanal | 27.3248256 | 37.9466097 | Su |
| Eph 276, havza | 27.3331444 | 37.9424694 | Kara |

İki kaydın yatay datumu teyit edilemedi. Gösterim için WGS84 varsayıldı. [Kontrol betiği](scripts/check_ephesus.py) EPSG:32635 düzleminde her konum ile en yakın su hücresi merkezi arasındaki mesafeyi hesaplar. Değerler sırasıyla 7,1 ve 94,3 m. İkincisi yaklaşık üç hücrelik yerel uyuşmazlıktır. Doğrudan antik kıyı mesafesi, yıllık ilerleme veya haritanın genel hatası değildir. Konumları modele uydurmak için değişiklik yapılmadı.

İki sütun güncel ortalama deniz seviyesinin altındaki derinlikleri karşılaştırır. Yüzeyden ölçülen sondaj derinliği farklı bir büyüklüktür. Eph 276 için dokuz, Eph 244 için sekiz stratigrafik birim gösterilir. Kayaç ve sediment adları baskın bileşene göre sadeleştirildi. Eph 244 birim 8b üst sınırı yaklaşık 0,74 m olarak Tablo I’deki iki derinlik sütununun farkından çıkarıldı. 3b birimi komşu birimler arasındaki 6 cm kalınlığındaki kesimdir. İnce tabakaların adları açılır listede okunabilir.

CSV, Tablo I’den bu iki sondaj için seçilen 10 kalibre yaş aralığını içerir. Eksi işareti MÖ, artı yön MS anlamındadır. Sıfır yılı yoktur. Makalede kanalın 4,51 m örneği için metin ve tablo sınırları farklıdır. Tutarlılık için UGAMS 8223 satırındaki MS 256–402 kullanıldı. Eph 244'te 2,11 m örneğinin tablo birim kodu ile derinliğin denk geldiği stratigrafik birim uyuşmaz. Noktalar derinliğe göre yerleştirilir. Sarı işaret yalnızca seçilen yılın aralığa girdiğini bildirir. Tarihsel kıyı veya liman kullanımının kesin yaşı çıkarılamaz.

### Jeofizik ve arazi verileri

[ÖAI 2015 yıllık raporu, s. 30–31](https://www.oeaw.ac.at/fileadmin/Institute/OEAI/PDF/Kommunikation/Jahresberichte/OeAI_Jahresbericht_2015.pdf#page=30) ve [ÖAI çevre araştırmaları](https://www.oeaw.ac.at/oeai/forschung/historische-archaeologie/historische-archaeologie-im-mittelmeerraum/ephesos-periurbane-forschungen). Eph 414, Eph 419 ve Eph 420a metinsel kayıtlardır. Yüzeyden ölçülen derinlikler deniz seviyesi referanslı sütunlara eklenmedi. Raporun işaretli uydu görselleri yeniden dağıtılmadı. Eski akarsu kolunun hattı ve olası mendirek çizilmedi. Kullanılabilir lisanslı yerel LiDAR, yüksek çözünürlüklü arazi rasteri veya ham jeofizik ölçüm dizisi doğrulanamadı. Efes topoğrafyası V15’teki Copernicus yüzeyidir.

### English summary

The two published coordinates supersede the older null records. Datum is unverified. Both columns use metres below present mean sea level. The channel top is inferred from paired depths. Depth controls sample placement, calibrated ranges follow Table I, and dates apply to sampled material only. The basin falls about 94 m from the nearest wet cell centre. Regional geometry remains unchanged. Three additional ÖAI records have no verified coordinates.

## V17 · İki deltanın karşılaştırılması / Delta comparison

Başlangıç ve hedef için ayrı ayrı seçilen tarihten önceki son mevcut evre (eşitse o evre) kullanılır. İlk evreden önce fark hesaplanmaz. 2026 güncel referans maskesidir. Turuncu sudan karaya, mor karadan suya geçen hücreleri gösterir. Başlangıç daha geçse değişimin yönü tersine döner. Aynı evrede sıfır fark, gerçek kıyının sabit kaldığını kanıtlamaz.

The comparison uses complete regional sea masks before display fading, excluding local candidate overlays. A cell is water above alpha 127. Area in km² equals 6371.0088² × longitude span in radians × the north–south difference in sine latitude per cell. The two geographic windows and phase durations differ. Results include modelling artefacts, do not measure sediment volume or annual rates, and do not validate shorelines. Reproduce with `python scripts/check_deltas.py` from the repository root.

[Brückner, Urz & Seeliger, pp. 86–89, Figs. 3–4](https://webdoc.sub.gwdg.de/ebook/serien/qa/GeoRS/01.pdf#page=92). MIL 233 shows a littoral interval. MIL 194 shows two dated samples, not a continuous deposit. Depth is relative to modern sea level. No spatial interpolation between cores. Eph 276 and Eph 414 follow the V16 records above. No new core locations or changes to shoreline geometry.

## V18 · Presentation and reproducibility / Görüntüleme ve doğrulama

The atlas retains the V17 measurements and analytical masks. In the comparison engine a cell is wet **only when alpha > 127**. The two booleans are compared, so a change from 128 to 255 cannot count as new water. Results cover the entire rectangular model grid, including stable areas. Grid area uses spherical row weights. Cell sizes are approximate east–west and north–south distances at the midpoint, not survey precision. Do not compare rates across models with different dates, extents or cell sizes.

Smoothstep fades cover 22% at each edge of the regional background and 13.5% of each local relief or contour edge. All views use a shared water tint for the background and the visible shoreline model. The terrain palette normalises source imagery while retaining local shading. The comparison engine reads the original PNGs. Display tint, edge fading and night mode never enter elevation or spatial calculations. Palette colours are illustrative and do not classify vegetation. No new layers or historical observations were added.

Karşılaştırmada seçilen sondaj kodu `core`, Efes kesitinde örnek sırası `sample`, harita envanterinde sondaj kimliği `bore` alanında paylaşılır. MIL 231 için yalnızca nitel açıklama vardır. MIL 194 ve 233 grafiğinde çerçeve seçilen kaydı gösterir. Kaynak dilindeki Türkçe bölge kayıtları İngilizce arayüzde ayrı, kapalı bir bölümdedir.

### Reproduction

1. Check out V17 at `8a59a0e` separately. Run `node scripts/check_v18.mjs /path/to/v17` with Python and Pillow available. It compares the signed phase pairs in both directions and identical dates. Run `python scripts/check_deltas.py` and `python scripts/check_channels.py` with NumPy and Pillow.
2. Serve V17 and this branch over HTTP on ports 8767 and 8768 respectively. Run `CHROMIUM=/path/to/chromium python scripts/review18.py` using Playwright. Set ATLAS_REPORT to an existing output directory for screenshots.
3. METRIC values are version, viewport width, loading indicator removal in ms, resource body bytes excluding the HTML document, document width and post-GC JS heap bytes. These are local browser observations. GPU memory and real network latency are outside this test.

## V18.1 · Lossless assets / Kayıpsız veri paketi

`assets18/` replaces the 18,828,228-byte HTML archive. The four embedded images retain their original bytes. Gzip-compressed JSON stores base records, global records and Ottoman boundaries separately. Identical rings share references. Global deltas retain their original integers. PA coordinates use signed differences of integers scaled by 100,000. The packer rejects coordinates that would change during this conversion. No smoothing or simplification is applied to analytical geometry.

Rebuild from the repository root with Python 3 and Node 20+.

```sh
git show 55ce2a4:atlas-data.txt > /tmp/atlas-original.txt
python scripts/pack18.py /tmp/atlas-original.txt
node scripts/check_pack.mjs /tmp/atlas-original.txt
```

The check expands the assets using the application loader and compares every reconstructed record, coordinate and image to the archive. Serve the .bin files as ordinary binary assets. Their internal gzip stream is decoded in JavaScript. Keep all seven files and the application at the same revision.

## V19 · Place pilot / Konum pilotu

[Scope, historical sources, uncertainties and test procedure](V19.md). The two-place pilot uses a 12 km local context filter around each existing gazetteer location. The civic history is contextual and is not assigned to the precise point. A map click reads its own political intersections and regional mask cell. Unknown or out-of-range phases are not extrapolated. The 0.79 longitude correction approximates local distances in western Anatolia and must not be carried over to other latitudes. Name aliases are searchable variants, not an inferred sequence of historical renamings.

Styles A, B and C change rendering only. The paper grain is deterministic. The alternative palette does not constitute a certified accessibility assessment. Comparison is between discrete snapshots. Animated transitions are not historical observations.

<a id="coast-history"></a>

## V20.11 · Noktanın kıyı geçmişi / Coastal history at a point

Keşfet bölümündeki kıyı kartı, seçilen koordinatın bölgesel su maskelerinde hangi sınıfa düştüğünü gösterir. Aynı konumda iki evrenin farklı sınıflar vermesi yalnızca model farkını gösterir. Kesin kıyı geçiş yılı, liman derinliği, gemi geçişi veya kesintisiz birikim hızı bu veriden çıkarılamaz. Su sınıfı kanal veya lagünü de içerebilir. Sınıf aynıysa iki evre arasında hiç değişim olmadığı sonucuna varılamaz.

| Bölge | Yaklaşık model yılları | Her evrenin ızgarası | Kaynak ve kapsam |
| --- | --- | --- | --- |
| Efes | MÖ 600, 400 ve MS 1, 200, 900, 1200 | 670 × 400, yaklaşık 30 m | [Brückner ve Stock, 2023, Şekil 1](https://cnrs.hal.science/hal-04255653) · [Su maskeleri](efes-sea.png) · [Kuşaklar](efes-bands.png) |
| Milet | MÖ 1500, 800, 300 ve MS 1, 300, 1000, 1500 | 740 × 580, yaklaşık 60 m | [Brückner, 2021, Şekil 1](https://doi.org/10.11588/propylaeum.905.c11770) · [Su maskeleri](milet-sea.png) · [Kuşaklar](milet-bands.png) |

Her serinin son dilimi günümüz referansıdır. Takvim anahtarı 2026, ölçüm yılı anlamına gelmez. MS 1, çağ dönümündeki yaklaşık evrenin anahtarıdır. Model yılları arasında doğrusal ara değer üretilmez. Her atlas yılı için o yılı aşmayan son mevcut evre alınır. İlk evreden önce sonuç boş bırakılır. Altlıkta görünen modern deniz, o döneme ait veri sayılmaz. Örneğin MS 395 atlas yılı Efes'te yaklaşık MS 200, Milet'te yaklaşık MS 300 modeline karşılık gelir. Bir evreye dokunmak o evreyi kullanan ilk atlas kesitini açar.

- Hücre, [bölgesel ızgaranın](src/landscape.js) kuzeybatı köşesinden hesaplanır. Doğu ve güney sınırları hariçtir. Boylam ve enlem farkları ilgili ızgara genişliği ve yüksekliğiyle orantılanıp aşağı yuvarlanır. Satır ve sütun sıfırdan başlar. Ekrandaki yumuşatma, uydu görünümü ve Milet'in yerel araştırma çizgisi hesaplamaya girmez.
- [Su sınıfı](src/deltas.js) için ham alfa değeri 127'den büyük olmalıdır. A haritada görünen yıl, B karşılaştırma yılıdır. Turuncu A'da su ve B'de kara, mor A'da kara ve B'de su olan hücreleri gösterir. Yılları ters çevirmek renklerin yönünü değiştirir. Aynı evreye düşen ya da kapsamsız seçimlerde fark üretilmez.
- [V13 kuşakları](#v13) ayrı görüntülerin alfa kodlarından okunur. 0 işaretli kuşak dışında, 90 komşu evreye duyarlı, 118 Milet'in yaklaşık MS 300 evresine özgü doğu kesimindeki 811 m senaryosu, 175 kıyı kenarıdır. Bunlar olasılık sınıfları değildir. İşaretsiz yerler de belirsiz olabilir. Kuşak dosyası yoksa durum bilinmiyor olarak gösterilir. Su dosyası okunamazsa sınıf üretilmez.
- [Eph 244 ve MIL 233](cores.geojson) örnekleri sondaj envanterindeki konumu kullanır. Datum teyit edilmemiştir. Bir sondajdan alınan örneğin radyokarbon yaşı kıyının geçiş tarihi olarak kullanılmaz. Efes kayıtları için V13 envanterini güncelleyen V16 bölümüne bakın.
- Paylaşım bağlantısı konumu, A ve B yıllarını, dili, kamera ayarlarını ve etkinse `shoreDiff=1` seçimini saklar. CSV'de eksi yıllar MÖ'dür. `model_a` ve `model_b` seçili evreyi, `first_map_year` o evreyle açılabilecek ilk atlas yılını, `regional_context` yorumun dayandığı bölgesel yayını verir. Yayınlar atlasın ürettiği her hücreyi ayrı ayrı doğrulamaz.

### Reading the comparison

The card reads one cell from each original regional mask. An alpha above 127 means water, including possible lagoon or channel cells. A is the displayed year. B is the comparison year. The most recent available phase at or before each year is used. No historical estimate is made before the first phase. The final slice is a modern reference. No annual interpolation or exact transition date is implied. Orange marks water at A and land at B. Purple marks the reverse. The comparison uses only the regional model, independently of local overlays or visual blending.

Band codes distinguish edge cells, sensitivity to an adjacent phase and a local registration scenario in eastern Miletus around 300 CE. They are not probabilities. Unmarked cells may also be uncertain. The two core locations have unconfirmed datums. Radiocarbon dates apply to samples. The CSV includes the original coordinate, zero-based grid indices, years, phase flags, class, band and source links.
