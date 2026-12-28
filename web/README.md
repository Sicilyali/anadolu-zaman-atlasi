# Anadolu Zaman Atlası V20.2

[Harita](https://sicilyali.github.io/anadolu-zaman-atlasi/v20-preview/?lang=tr&lab=1&y=1453&style=A&v=20.2) · [Hız karşılaştırması](https://sicilyali.github.io/anadolu-zaman-atlasi/v20-preview/compare/?v=20.2)

V20, Next.js Pages Router ve TypeScript ile statik olarak derlenir. Harita ekranı derleme sırasında kök dizindeki index.html içinden iki stil bloğunu ve arayüzü alır. Harita üzerindeki etkileşimler mevcut Three.js modüllerinde kalır. Harita rotasında Next.js istemci çalışma zamanı kapalıdır. Karşılaştırma sayfası React kullanır.

## Derleme

Node 24 ile web dizininde çalıştırın.

```sh
npm ci
ATLAS_PATH=/anadolu-zaman-atlasi/v20-preview npm run build
```

Derlenen web/out içeriğinin tamamı yalnızca v20-preview/ altına yerleştirilir. Kök dizindeki .nojekyll korunmalıdır. Kaynak verilerin, stillerin ve çalışan modüllerin kopyası her derlemede prepare.mjs tarafından yerel public dizinine taşınır. Yeni modül ve katman eklerken kopya listesini kontrol edin. Uygulama statik çıktıyı hedefler. Kök index.html doğrudan açılırsa önceki sürüm çalışır.

## Test

Karşılaştırma ekranı aynı kök alan adında /anadolu-zaman-atlasi/ ile derleme sırasında belirlenen önizleme yolunu kullanır. Tarayıcı iki sürümü tam ekran boyutundaki görünmez çerçevede sırayla üçer kez açar. Başlangıç anı çerçevenin yüklenmeye başlamasıdır. Bitiş, sayfa yüklenip #state kaybolduktan iki animasyon karesi sonrasıdır. Bu yaklaşık süre ekran donanımında piksel gösterim zamanını ölçmez. Sekme değişimi ve pencere boyutu değişimi testi durdurur. Sonuçlar gönderilmez. Bağlantı ve önbellek paylaşımı, cihazdaki yük ve arka plan işlemleri sonuçları etkileyebilir. Karşılaştırma sayfası soğuk başlangıç testi değildir. V20.2 sürüm etiketi bulunmazsa ölçüm durur. Fark V19.3 ortancasına göre hesaplanır.

V19.3 ve V20 farklı kapsamlarla çalışan ayrı servis çalışanları kullanır. V20 önbelleğini yenilemek için prepare.mjs içindeki önizleme sürümünü artırın. Next yükseltildiğinde harita rotasındaki unstable_runtimeJS ayarının hâlâ geçerli olduğunu ve çıktıda yalnızca iki atlas modülünün yüklendiğini kontrol edin.

## V20.1 geliştirme dalında açılış ölçümü

Yukarıdaki Pages bağlantıları yayımlanmış ilk V20 önizlemesine gider. Bu çalışmanın çıktısı yalnızca yerel derlemede mevcuttur. Karşılaştırma için 308b785 sürümündeki web/out klasörünü ayrı bir dizine kopyalayın ve yeni sürümü aynı Node 24 ortamında derleyin. Python Playwright ile Chromium gereklidir. CHROME ortam değişkeni özel bir Chromium çalıştırılabilir dosyası gösterebilir.

```sh
python benchmark.py /tmp/old-v20 out --runs 6
python benchmark.py /tmp/old-v20 out --network --runs 4
```

Her ölçüm ayrı tarayıcı bağlamında çalışır. Servis çalışanları kapalıdır. İlk çalışan sürüm her turda değişir. Ekrana gelişin yaklaşık süresi ilk WebGL çizim çağrısından sonraki ikinci animasyon karesine kadar ölçülür. Ağ profili açıkken Chromium indirmeyi 20 Mbps ile sınırlar ve 60 ms gecikme uygular. Bu profilde 390 piksel görünümde cihaz piksel oranı 2, diğerlerinde 1 kullanılır. Kaynak boyutları yerel sunucunun HTML hariç gönderdiği gövde boyutlarıdır. Bunlar GitHub Pages ağ ölçümleri değildir.

| Yerel medyan | V20 | V20.1 |
| --- | ---: | ---: |
| 390 px | 476,5 ms | 455,5 ms |
| 1366 px | 598,5 ms | 527,5 ms |
| 390 px, ağ profili | 2276 ms | 1892,5 ms |
| 1366 px, ağ profili | 2402 ms | 2038 ms |

V19.3 ve ilk V20 arasındaki ilk altı eşleştirmede 390 pikselde 488 ve 507 ms ölçüldü. İki sürüm de aynı 24 kaynağı ve 4.051.763 baytı kullanıyordu. Denemelerdeki değişkenlik bu küçük farkın kaynağını tek başına belirlemeye izin vermiyor. V20.1 denemesinde 12 kaynak ve 3.198.743 bayt ölçüldü. Sonuçlar cihaza, bağlantıya ve tarayıcı önbelleğine göre değişebilir.

Derleme sırasında pack.mjs özgün base.bin ve pa.bin içeriğindeki uygun dizileri kayıpsız tamsayı farkları olarak saklar. Hassasiyeti tam koruyamayan diziler JSON olarak kalır. unpack.mjs ile geri okunan her değer, negatif sıfır dahil, özgün veriyle karşılaştırılır. Fark varsa derleme durur. Harita, erken veri yükleyicisi ve Three.js ayrı dosyalardır. Önizleme kapsamı için servis çalışanı önbelleği 20.1 olarak sürümlenmiştir.

## V20.2 bölgesel yükleme ve grafik belleği

Arazi paneli iki kentin yüksek çözünürlüklü verilerini birlikte indirmiyor. İmleç, klavye odağı veya dokunma ile seçilen 3B düğmesi ilgili veri hazırlığını başlatıyor. Veri tasarrufu kullanan veya bildirilen belleği 2 GB ve altında olan cihazlarda bu ön hazırlık atlanıyor. Bölgesel altlıklar çizim alanıyla kesiştiğinde yükleniyor. Efes ve Milet bölgesel altlıklarının kuzeyde örtüşmesi nedeniyle bazı Efes görünümlerinde iki altlık da gerekli. Sondaj karşılaştırmalarında kullanılan kıyı maskeleri bağımsız kalıyor.

Eş yükselti çizgileri kapalıyken doğrudan bir 3B konum bağlantısı açılırsa eğri dosyaları istenmiyor. Çizgileri açmak ilgili isteği başlatıyor. Gerekli eş yükselti dosyası yüklenemezse arazi modeli kullanılabiliyor ve gösterge eksik veriyi bildiriyor.

Yerel derlemelerle denetim için Python Playwright, Chromium ve aşağıdaki komutlar kullanılabilir.

```sh
python terrain-benchmark.py /tmp/old-v201 results-before
python terrain-benchmark.py out results-after
```

İlk sütun ekran genişliği, ikincisi görünüm. Köşeli parantez içinde sırasıyla etkin büyük RGBA8 dokularının sayısı, bunların mipmap düzeyleri dahil tahmini toplam baytı ve bölgesel dosyaların birikimli gövde baytı bulunuyor. Sayım WebGL2 texStorage2D ve deleteTexture çağrılarını izler. Ekran tamponu, sürücü ek yükü, diğer grafik kaynakları ve işlemci belleği dahil değildir. Her test ayrı tarayıcı bağlamında ve servis çalışanları kapalı yürütülür.

| Ölçüm | V20.1 | V20.2 |
| --- | ---: | ---: |
| 390 piksel, 1453–1455 geçişi sonrası doku baytı | 13.398.152 | 6.699.076 |
| 1366 piksel, aynı geçiş sonrası doku baytı | 47.144.816 | 23.572.408 |
| Arazi panelinde bölgesel bayt | 1.657.322 | 411.468 |
| Ardından Efes seçildiğinde birikimli bayt | 1.657.322 | 732.390 |
| Ardından Milet de seçildiğinde birikimli bayt | 1.657.322 | 1.657.322 |

Geçiş sırasında iki doku hâlâ gerekli. İkinci doku, geçiş bittiğinde veya yarıda kesildiğinde serbest kalıyor. Panelde ertelenen veriler ilk seçimde ağ gecikmesine neden olabilir. Bu ölçülerden uygulamanın tamamı için bir hızlanma oranı çıkarılamaz.
