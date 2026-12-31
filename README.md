# Anadolu Zaman Atlası · Anatolia Through Time

[Atlası aç](https://sicilyali.github.io/anadolu-zaman-atlasi/?lab=1&lang=tr) · [English](https://sicilyali.github.io/anadolu-zaman-atlasi/?lab=1&lang=en) · [Kıyı zaman makinesi](https://sicilyali.github.io/anadolu-zaman-atlasi/v20-preview/atlas-20.11.html?lab=1&lang=tr&space=explore) · [Bilimsel yöntem](METHODS.md#coast-history)

![1453 siyasi haritasından bir kesit](kapak.webp)

[Ders föyü](docs/iki-liman.pdf) · [Basın kiti](docs/basin.md) · [Tanıtım videosu](web/press/Anadolu-Zaman-Atlasi.mp4) · [Test ölçümleri](docs/validation.md)

## Liman kenti Efes bugün neden denizden uzakta?

Bir haritada bir kıyı çizgisini görmek kolay. O çizginin hangi yıla, hangi araştırmaya ve hangi belirsizliklere dayandığını anlamak daha zor. Atlas, siyasi sınırları ve fiziki çevredeki değişimleri aynı üç boyutlu haritada incelemeye yarar. Öğrenciler bir noktadan başlayabilir. Araştırmacılar aynı görünümü paylaşabilir ve model sonuçlarını kaynaklarıyla indirebilir.

[Efes'te MS 395 ve 900'ü karşılaştır](https://sicilyali.github.io/anadolu-zaman-atlasi/v20-preview/atlas-20.11.html?lab=1&lang=tr&space=explore&y=395&then=900&p=27.3248256,37.9466097&x=27.3248&v=37.923&z=0.24&tilt=0.12&layers=000000001&shoreDiff=1) · [Milet'te 1025 ve 1500'ü karşılaştır](https://sicilyali.github.io/anadolu-zaman-atlasi/v20-preview/atlas-20.11.html?lab=1&lang=tr&space=explore&y=1025&then=1500&p=27.271475,37.5281361&x=27.2715&v=37.505&z=0.24&tilt=0.12&layers=000000001&shoreDiff=1)

<img src="mobile.png" alt="Efes'te su ve kara hücrelerinin iki evrede karşılaştırılması" width="260" align="right">

### Deneyin

1. **Keşfet** bölümünde Eph 244 veya MIL 233 örneğini seçin. Haritayı sürükleyin. Sağ tuşla döndürün. İki parmağınızla yakınlaşın.
2. **A** ve **B** yıllarını seçin. Alt satırdaki yaklaşık model tarihlerini okuyun. Turuncu hücreler ilk modelde su, ikincisinde karadır. Mor hücrelerde sıralama terstir.
3. **Evreler CSV** ile bütün model dilimlerini indirin. **Paylaş** ile konumu ve iki tarihi saklayın. Yön tuşları zaman kesitini, Shift + S açık kıyı kartındaki A ve B yıllarını değiştirir.
4. **Hikâyeler** bölümünde aşamaları izleyin. **Araştır** bölümünde sondajları, iki farklı siyasi rekonstrüksiyonu ve delta alanlarını inceleyin.

### Kapsam

1299–1922 arasında her yıl seçilebilir. Daha eski dönemler seçili tarih kesitleriyle gösterilir. Cumhuriyet kesitleri 1923, 1938, 1939 ve modern referanstır. Yıl seçilebilmesi her sınırın o yıl bağımsız olarak gözlendiği anlamına gelmez. Efes'te altı, Milet'te yedi tarihsel evre vardır. Her seride ayrıca bir modern referans bulunur. MS 395 haritası Efes'te yaklaşık MS 200, Milet'te yaklaşık MS 300 modelini kullanır. Sondajdaki bir örnek kıyının tam değişim yılını vermez.

<br clear="right">

## Yerel kurulum

Node.js 24 ve Python 3.12 ile kaynak dalında çalışın. Bir API anahtarı gerekmez.

```sh
git clone --branch v20-next https://github.com/Sicilyali/anadolu-zaman-atlasi.git
cd anadolu-zaman-atlasi/web
python -m pip install turbojpeg==0.0.2 pillow numpy playwright
npm ci
npm run build
python -m http.server 8000 --directory out
```

[Tarayıcıda aç](http://localhost:8000/) · [İngilizce sürüm](http://localhost:8000/en/) · [Testler ve sürüm notları](web/README.md) · [Eski sürümler](docs/history.md)

## Kaynaklar ve atıf

Siyasi geometri [Cliopatria](https://doi.org/10.1038/s41597-025-04516-9) ve [Padişahlar Atlası](https://doi.org/10.5281/zenodo.24258905) kaynaklarından yararlanır. [Kıyı yöntemleri](METHODS.md#coast-history), [sondaj envanteri](cores.geojson) ve [arazi kaynakları](terrain/README.md) ayrı belgelenmiştir.

Sicilyali. (2026). *Anadolu Zaman Atlası* (V20.11) [Bilgisayar yazılımı]. GitHub. https://github.com/Sicilyali/anadolu-zaman-atlasi

Makine tarafından okunabilen atıf [CITATION.cff](CITATION.cff) dosyasındadır. Bir görseli yayımlarken kullanılan katmanları, atlas yılını, model evresini ve ilgili veri sağlayıcılarını da belirtin.

## Lisans ve katkı

[MIT](LICENSE) özgün uygulama kodunu kapsar. [Veri ve üçüncü taraf bileşenleri](THIRD_PARTY_NOTICES.md) ayrı koşullara tabidir. Özellikle Milet'in Pléiades türevlerinde ticari kullanım kısıtı vardır.

[Katkı rehberi](CONTRIBUTING.md) · [Sorun bildir veya kaynak öner](https://github.com/Sicilyali/anadolu-zaman-atlasi/issues/new/choose) · [English research note](docs/data-note.md)
