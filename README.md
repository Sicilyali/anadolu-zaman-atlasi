# Anadolu Zaman Atlası

Hitit döneminden günümüze uzanan çevrimdışı 3B tarih atlası. Osmanlı dönemi için 1299–1922 arasındaki her yıl seçilebilir. Aynı görünümde diğer devletler kendi tarih aralıklarına göre çizilir.

## Kullanım

Güncel bir tarayıcıda `index.html` dosyasını açın. İnternet bağlantısı yalnızca dış kaynaklara gitmek için gerekir. GitHub Pages üzerinden yayın için giriş dosyası deponun kökündedir. Harita sunucusu, anahtar veya kullanıcı hesabı gerektirmez.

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

## Dosyalar

`index.html` gömülü verilerle çalışan hazır sürümdür. `src/atlas.js` etkileşim kodu, `src/merkezler.txt` temel merkez tablosudur. Yıla göre ek merkez kuralları JavaScript içinde yer alır. Kaynak dosyalarını değiştirmek tek başına gömülü sürümü değiştirmez.

## v6 · Research preview

[Anatolia Through Time](https://sicilyali.github.io/anadolu-zaman-atlasi/research.html) · [Yöntem ve sürüm notları](METHODS.md)
