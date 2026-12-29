# Anadolu Zaman Atlası

**[V20.10 · Atlası aç](https://sicilyali.github.io/anadolu-zaman-atlasi/?lang=tr&lab=1)** · [Pilotun kapsamı, kaynaklar ve yerel çalıştırma](V19.md). A (Akademik) varsayılandır. Harita tarzı menüsünden B (Topoğrafik) veya C (Dokulu) seçilebilir.

[V20.10 · Efes ve Milet deltalarını karşılaştır](https://sicilyali.github.io/anadolu-zaman-atlasi/?lab=1&lang=tr&layers=000000001&deltas=1&cores=1&y=395&x=27.33&v=37.75&z=1.28&tilt=0.18)

Hitit döneminden günümüze uzanan etkileşimli 3B tarih atlası. Osmanlı dönemi için 1299–1922 arasındaki her yıl seçilebilir. Aynı görünümde diğer devletler kendi tarih aralıklarına göre çizilir.

## V20.10

[Canlı harita](https://sicilyali.github.io/anadolu-zaman-atlasi/atlas-20.10.html?lab=1&lang=tr&y=1453&style=A) · [Önizleme](https://sicilyali.github.io/anadolu-zaman-atlasi/v20-preview/) · [V19.3 ve V20.10 açılış testi](https://sicilyali.github.io/anadolu-zaman-atlasi/compare/) · [Kaynak kodu ve testler](https://github.com/Sicilyali/anadolu-zaman-atlasi/tree/v20-next/web)

Bu dal GitHub Pages için derlenmiş dosyaları içerir. Geliştirme ve yeniden derleme için v20-next dalını kullanın. Haritayı sağ fare tuşuyla veya Shift tuşunu basılı tutup sürükleyerek döndürebilirsiniz. İki parmakla ya da fare tekerleğiyle ölçeği değiştirebilirsiniz. Karşılaştırmada kullanılan V19.3 kopyası v20-preview/v19.3/ altında korunur.

## Kullanım

Yerelde depo kökünde `python -m http.server 8000` komutunu çalıştırın ve tarayıcıda http://localhost:8000 adresini açın. GitHub Pages üzerinden yayın için giriş dosyası deponun kökündedir. Harita sunucusu, anahtar veya kullanıcı hesabı gerektirmez.

- Yılı yazın veya zaman çizelgesini sürükleyin. Yılın yanındaki düğmeler birer yıl, zaman çizelgesinin okları kayıtlı Osmanlı sınır değişimleri arasında ilerler.
- Devletleri ve işaretli merkezleri arayın. Devletin adına veya bölgesine tıklayın. İki yönetimin çizgisine yakın bir noktayı seçerek komşuları inceleyin.
- Geniş açı iki kademelidir. Ev simgesi Anadolu’ya döner. Sağ tuş ve sürükleme ile kamera değişir.
- Turkuaz ve turuncu Osmanlı kazanımlarını ve kayıplarını gösterir. Çakışmalarda Padişahlar Atlası önceliklidir. Yalnızca ikinci kaynakta görülen Osmanlı alanı kahverengidir.

## Kapsam

Yaklaşık tarihî coğrafya görselleştirmesidir. Sınır çizimleri, günümüz kıyıları ve arazi modeli aynı ölçekte doğruluk taşımaz. Gri alanların siyasi kaydı eksiktir. Her devlet için merkez bilgisi bulunmuyor. Bazı işaretler başkent, diğerleri yönetim veya saray merkezidir. Veri aralığı ilgili sınır çiziminin geçerli kabul edildiği yılları gösterir. Bir yıl seçilebilmesi o yıl için yeni bir ölçüm yapıldığı anlamına gelmez. Örtüşen iddialar, denizaşırı bağımlılıklar ve geçici işgaller sadeleştirilmiştir.

## Kaynaklar ve lisanslar

- [Seshat Global History Databank, Cliopatria](https://github.com/Seshat-Global-History-Databank/cliopatria), [veri makalesi](https://doi.org/10.1038/s41597-025-04516-9), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Siyasi kayıtlar tarihe göre süzüldü, geometriler sadeleştirildi ve sıkıştırıldı. Seçili adlar Türkçeleştirildi. Merkez işaretleri ayrıca eklendi.
- Öngel, O. E. (2026). [Padişahlar Atlası, 1299–1938](https://doi.org/10.5281/zenodo.24258905), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Bölge geometrileri onarıldı ve yıl sonuna göre birleştirildi. Kazanım, kayıp ve olay kayıtları uyarlandı.
- [André Ourednik, Historical Basemaps](https://github.com/aourednik/historical-basemaps), GPL-3.0. Ayrı antik veri katmanının işlenmiş koordinatları haritanın Kaynaklar kısmından indirilebilir. Lisans metni src dizininde ve haritada bulunur.
- [Natural Earth](https://www.naturalearthdata.com/) doğal bölgeler, kıyılar, göller, ülkeler ve merkezler. [Mapzen Terrain Tiles](https://github.com/tilezen/joerd/blob/master/docs/attribution.md) günümüz arazi yükseklikleri. [Three.js](https://threejs.org/) MIT.
- Diğer tarihî karşılaştırmalar ve kayıt bağlantıları haritanın Kaynaklar bölümündedir.


## V7 · Tek harita

[Atlas](https://sicilyali.github.io/anadolu-zaman-atlasi/) · [1453 karşılaştırması](https://sicilyali.github.io/anadolu-zaman-atlasi/?lab=1&m=0&y=1453&d=1) · [Methods](METHODS.md)

**Analiz / Research** ile aynı kamera ve tarih üzerinde çalışın. İki kaynak veya iki tarih seçin. Renkleri ve taramaları görmek için Farkları göster düğmesine basın. Siyasi atlas modunda değişim yoğunluğu açılabilir. İnceleme modunda haritaya tıklamak bir nokta seçer. Atlas bilgilerine dönünce devlet ve sınır seçimi yeniden etkin olur.

V18.1 verileri `assets18/` altında saklanır. Tekrarlanan halkalar ortak dizinlerde tutulur. Eski arşiv Git geçmişindeki `55ce2a4:atlas-data.txt` yolundan alınabilir. Yeniden oluşturma ve karşılaştırma için [yöntem belgesine](METHODS.md) bakın. `src/atlas.js` ana uygulama, `study.js` analiz modülüdür. `src/three.js` Three.js 0.186.0 sürümünden esbuild ile üretilmiştir. Eski research.html adresi aynı uygulamaya yönlendirir.

## V9 · Delta gelişimi ve dönem yolları

Analiz / Research panelinden Efes veya Milet’i seçin. Alttaki zaman çizelgesini sürükleyin. Mavi alan, son mevcut kaynak evresine ait yaklaşık su yüzeyini gösterir. Açık turkuaz kıyı vurgusudur, derinlik ölçüsü değildir. Modern yükselti modeli ve genelleştirilmiş delta cepheleri birlikte kullanılmıştır. Zaman geçişi görsel bir efekttir. Kaynak evreleri arasında yıllık kıyı verisi yoktur. Erken kayıt olmayan yerlerde güncel altlık kalır.

Roma yolları MÖ 27–MS 395, Selçuklu ticaret yolları 1201–1300 aralığında gösterilir. Yolları aynı anda işaretleseniz de yalnızca döneme uyan ağ, durakları ve tıklanabilir bilgileri görünür. Kısayollar ilgili döneme geçer. Tarihler her bir yolun inşa ve terk tarihi değildir. [Yöntem](METHODS.md#v9).

## V10 · Akarsu ağızları ve limanlar

[Efes · MS 200](https://sicilyali.github.io/anadolu-zaman-atlasi/?lab=1&layers=000000001&y=200&x=27.331&v=37.965&z=0.248&tilt=0.16) · [Milet · MS 395](https://sicilyali.github.io/anadolu-zaman-atlasi/?lab=1&layers=000000001&y=395&x=27.33&v=37.605&z=0.72&tilt=0.16)

Analiz panelinde Efes veya Milet’i seçin. Yılı değiştirin. Mavi kesikli çizgi delta ovasındaki olası yatağı, halka suya ulaştığı model noktasını, altın işaret yaklaşık liman yerini gösterir. Ayrıntı ve kaynak için harita etiketine ya da paneldeki ada basın. Mor işaret MS 395 görünümünde Lade çevresinde önerilen alternatif ağız bölgesidir. Bu veriler ölçülmüş tarihsel yataklar değildir. Liman dönemleri seçili örneklerdir. İşaretin olmaması o tarihte liman bulunmadığını kanıtlamaz.

## V11 · Bir liman kenti denizden nasıl uzaklaşır?

[Efes](https://sicilyali.github.io/anadolu-zaman-atlasi/?story=efes&lang=tr) · [Milet](https://sicilyali.github.io/anadolu-zaman-atlasi/?story=milet&lang=tr) · [Yöntem ve veri kapsamı](METHODS.md)

Beşinci adımda önceki kıyı evresine dönülür. Kaydırıcıyla 30 Temmuz 2025 Sentinel-2 görüntüsünün saydamlığını değiştirin. Haritadaki yıl siyasi kesiti, kıyı etiketi yaklaşık model evresini belirtir. Uydu görüntüsü antik kıyının doğruluğunu kanıtlamaz. Roma yollarını güven sınıfına göre süzmek için Analiz panelinde Roma yollarını seçin. Telefonda panel başlığına dokunarak paneli küçültebilirsiniz.

## V13 · Sondajlar ve kıyı belirsizliği

[Efes](https://sicilyali.github.io/anadolu-zaman-atlasi/?lab=1&layers=000000001&cores=1&bands=1&y=200&x=27.33&v=37.95&z=0.21&tilt=0) · [Milet](https://sicilyali.github.io/anadolu-zaman-atlasi/?lab=1&layers=000000001&cores=1&bands=1&y=395&x=27.33&v=37.57&z=0.62&tilt=0) · [Sondajlar](cores.geojson) · [Yöntem](METHODS.md#v13)

Sarı kuşak evreler arasındaki model değişimini gösterir. Mor kuşak yaklaşık MS 300 Milet doğu cephesindeki konum hatası senaryosudur. Beyaz halkalara tıklayarak sondaj bilgilerine ulaşabilirsiniz.

## V14 · Milet

[Yarımada ve sabit noktalar](https://sicilyali.github.io/anadolu-zaman-atlasi/?lab=1&layers=000000001&mil=auto&net=1&cores=1&y=200&x=27.272&v=37.528&z=0.06&tilt=0) · [Delta denemesi](https://sicilyali.github.io/anadolu-zaman-atlasi/?lab=1&layers=000000001&mil=auto&y=395&x=27.33&v=37.56&z=0.27&tilt=0) · [Kaynaklar ve hata analizi](METHODS.md#v14)

Miletgrabung 2022 ve Miletgrabung (DAI–RUB–UHH–BHT) CC BY verilerinden uyarlanmıştır. Pembe ≈ işaretli sondajlar plandan okunan tahmini konumlardır. Kesikli delta çizgisi deneysel bir karşılaştırmadır.

## V15 · Yerel topoğrafya

[Milet 3B](https://sicilyali.github.io/anadolu-zaman-atlasi/?lab=1&layers=000000001&terrain=milet&y=200&x=27.273&v=37.528&z=0.054&tilt=0.65) · [Milet kuzeyi](https://sicilyali.github.io/anadolu-zaman-atlasi/?lab=1&layers=000000001&terrain=milet&y=200&x=27.2803&v=37.53358&z=0.011&tilt=0.53) · [Efes 3B](https://sicilyali.github.io/anadolu-zaman-atlasi/?lab=1&layers=000000001&terrain=efes&y=200&x=27.33&v=37.95&z=0.165&tilt=0.65)

Milet Pléiades türevleri Miletgrabung 2022 CC BY-NC-SA 4.0. Kuzey eğrileri BHT. Efes yüzeyi Copernicus DEM GLO-30. [Kaynak ve kullanım koşulları](terrain/README.md) · [Yöntem](METHODS.md#v15)

## V16 · Efes liman sondajları

[Eph 276 ve Eph 244 kesitlerini aç](https://sicilyali.github.io/anadolu-zaman-atlasi/?lab=1&lang=tr&layers=000000001&logs=1&cores=1&y=395&x=27.329&v=37.9446&z=0.026&tilt=0.18) · [Kaynaklar ve yöntem](METHODS.md#v16)

Örnek noktalarına dokunun veya listeden seçin. Zaman çizelgesindeki yılı içeren kalibre yaş aralıkları sarıdır. CSV düğmesi 10 örneği dışa aktarır. Tabakalar ve jeofizik bölümünde ÖAI bulguları yer alır.
