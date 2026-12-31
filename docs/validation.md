# V20.11 · Test kayıtları

[GitHub Actions #1](https://github.com/Sicilyali/anadolu-zaman-atlasi/actions/runs/52786392400) · Kaynak revizyonu 55cc8e21. Testler statik çıktıda yapıldı. Çalışma zamanları gerçek bir telefondaki saha ölçümü değildir.

| Gösterge | V20.10 yerel | V20.11 TR yerel | V20.11 EN yerel |
|---|---:|---:|---:|
| Lighthouse 13.9.1 mobil SEO | 50 | 100 / 100 / 100 | 100 |
| Performans | 75 | 89 / 98 / 99 | 98 |
| TBT (ms) | 1302 | 446 / 152 / 133 | 177 |
| LCP (ms) | 799 | 770 / 766 / 753 | 765 |

Yerel testlerde Chromium 158 ve gzip sunan yerel HTTP sunucusu kullanıldı. CI farklı bir tarayıcı ortamı ile statik dosya sunucusu kullanır. İlk CI çalışmasında LCP ölçümleri Türkçe sayfada 4356, 3159 ve 2860 ms, İngilizce sayfada 3159, 2711 ve 2711 ms idi. Bu değerler 2500 ms hedefini aşıyor. Test geçse de bu uyarı açıktır. LCP, WebGL haritasının etkileşime hazır olduğu anı ölçmez.

| Sıcak yükleme | GitHub Actions (ms) | Yerel (ms) |
|---|---|---|
| 390 × 844 | 261 / 264 / 231 | 313 / 247 / 280 |
| 1366 × 768 | 397 / 398 / 398 | 399 / 331 / 314 |

Yeniden yükleme başlangıcından yükleme göstergesi kalktıktan sonraki iki animasyon karesine kadar ölçüldü. 200 ms hedefi henüz karşılanmadı. Çevrimdışı test yalnızca önbelleğe alınmış 1453 açılışını içerir.

- 360, 390, 768, 1366 ve 1920 px için tahmini ilk aktarım 607310–658493 bayt. Başlıklar ve arka plan önbellek işlemleri hariçtir.
- 1453 ve 1878 verileri karşılaştırıldı. Efes ve Milet için 113 yönlü tarih çifti aynı maskelerde önceki alan hesaplarıyla eşleşti.
- 360, 390, 394, 768, 1366 ve 1920 px kıyı örnekleri, paylaşım, CSV, eksik veri ve kaynak maskeleri sınandı. Safari, Firefox, gerçek mobil GPU ve dış tarihçi incelemesi bu testlere dahil değildir.
