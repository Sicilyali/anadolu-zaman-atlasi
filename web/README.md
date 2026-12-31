# Anadolu Zaman Atlası V20.11

[Kıyı geçmişi önizlemesi](https://sicilyali.github.io/anadolu-zaman-atlasi/v20-preview/atlas-20.11.html?lang=tr&lab=1&space=explore) · [Canlı V20.10](https://sicilyali.github.io/anadolu-zaman-atlasi/atlas-20.10.html?lang=tr&lab=1&y=1453&style=A) · [Yöntem](../METHODS.md#coast-history)

## V20.11 · Kıyı nasıl değişti?

Keşfet bölümünden Eph 244 veya MIL 233 örneğini açın. Alternatif olarak Efes ya da Milet çevresinde bir noktaya dokunun. A ve B yıllarını seçin. Seçili atlas yılının hemen altında kullanılan kıyı evresi görünür. Farkları haritada göster düğmesi yalnızca iki farklı evre mevcut olduğunda açılır. İki yönlü ok A ve B'yi değiştirir. Her satırdaki kıyı durumu seçili noktanın bulunduğu bölgesel model hücresine aittir. Hareket eden çizgilerin kesin yılını veya limanın işlevini göstermez.

- Evreler CSV düğmesi seçilen noktanın bütün evrelerini ve kaynaklarını indirir. Paylaş ile aynı iki yılı ve fark görünümünü yeniden açabilirsiniz.
- Karşılaştırma kartının JavaScript ve CSS dosyaları yalnızca bölgesel kapsam içinde bir nokta seçildiğinde istenir. Harita ve sondaj verileri V20.10 ile aynıdır.
- Harita kontrolleri için derlemeden sonra Playwright, Chromium ve Pillow bulunan bir ortamda `python check-coast.py` çalıştırın. İsteğe bağlı `CHROME` tarayıcıyı, `EXPORT` statik dizini, `SHOTS` mevcut bir ekran görüntüsü dizinini belirtir. Verileri kök dizinden `python scripts/check_deltas.py`, `python scripts/check_channels.py` ve `node scripts/check_v18.mjs /tmp/base2010` ile doğrulayın.
- Bu deneme mevcut V20.10 çıktısına beş dosya ekler. `node stage-coast.mjs /tmp/base2010 /tmp/new211` derlemenin ortak bağımlılıklarını doğrular ve ayrı bir HTML ile dört modül/stil dosyası üretir. V20.10 kopyasının üzerine bu beş yeni dosya eklenerek test edilir. Mevcut önizleme giriş sayfası, servis çalışanı, ölçüm sayfası, V19.3 arşivi ve canlı kök dizin korunur.

Bu dal uygulamanın kaynaklarını içerir. GitHub Pages için derlenen haritalar main dalında bulunur. Önceki sürümlerin ölçümleri aşağıda tarih sırasıyla korunmuştur.

V20, Next.js Pages Router ve TypeScript ile statik olarak derlenir. Harita ekranı derleme sırasında kök dizindeki index.html içinden iki stil bloğunu ve arayüzü alır. Harita üzerindeki etkileşimler mevcut Three.js modüllerinde kalır. Harita rotasında Next.js istemci çalışma zamanı kapalıdır. Karşılaştırma sayfası React kullanır.

## Derleme

Node 24 ve Python 3.12 ile web dizininde çalıştırın. Python ortamında turbojpeg, JPEG verisini yeniden kodlamadan karo sınırlarında keser. python3 dışında bir yorumlayıcı için PYTHON değişkenini ayarlayın.

```sh
python3 -m pip install turbojpeg==0.0.2
npm ci
ATLAS_PATH=/anadolu-zaman-atlasi/v20-preview npm run build
```

Önizleme için web/out içeriği v20-preview/ altına kopyalanır. v20-preview/v19.3/ altındaki sabit V19.3 karşılaştırma arşivini koruyun. Ana harita için ATLAS_PATH=/anadolu-zaman-atlasi npm run build komutuyla tekrar derleyip web/out içeriğini köke yerleştirin. İki derlemenin Next.js yolları farklıdır. Kök dizindeki .nojekyll korunmalıdır. Tam derlemenin sonunda atlas-20.11.html ve eski bağlantılar için atlas-20.10.html ile atlas-20.9.html, index.html ile aynı içeriğe sahip olur. Önceki önizlemenin servis çalışanı sorgu parametrelerini yok sayarak kayıtlı index.html dosyasını açabildiği için paylaşılan bağlantılar bu sürüme özgü yolu kullanır. Three.js dosyasının ön yükleme ve içe aktarma adreslerinde de aynı sürüm bulunur. Kaynak verilerin, stillerin ve çalışan modüllerin kopyası her derlemede prepare.mjs tarafından yerel public dizinine taşınır. Yeni modül ve katman eklerken kopya listesini kontrol edin. Uygulama statik çıktıyı hedefler. Kök index.html doğrudan açılırsa önceki sürüm çalışır.

## Test

Karşılaştırma ekranı aynı alan adında /anadolu-zaman-atlasi/v20-preview/v19.3/ arşiviyle derleme sırasında belirlenen harita yolunu kullanır. Tarayıcı iki sürümü tam ekran boyutundaki görünmez çerçevede sırayla üçer kez açar. Başlangıç anı çerçevenin yüklenmeye başlamasıdır. Bitiş, sayfa yüklenip #state kaybolduktan iki animasyon karesi sonrasıdır. Bu yaklaşık süre ekran donanımında piksel gösterim zamanını ölçmez. Sekme değişimi ve pencere boyutu değişimi testi durdurur. Sonuçlar gönderilmez. Bağlantı ve önbellek paylaşımı, cihazdaki yük ve arka plan işlemleri sonuçları etkileyebilir. Karşılaştırma sayfası soğuk başlangıç testi değildir. V19.3 modül adresi veya V20.10 sürüm etiketi bulunmazsa ölçüm durur. Fark V19.3 ortancasına göre hesaplanır. İlk tur ve iki tekrar ayrı görünür. Tam 800 ms hedefe dahil edilmez. En az bir turda WebGL2 doğrulanamazsa yüzdelik 3B karşılaştırma gösterilmez. Test, cihazdaki bağlantıyı kullanır ve 20 Mbps sınırı uygulamaz. Sonuçları kopyala ile yalnızca ekran boyutu, senaryo, süreler ve çizim durumu kopyalanır.

V19.3 kökünü ve derlenmiş önizlemeyi yerel sunucuda sınamak için web dizininde `python check-compare.py /path/to/v19.3-root out` komutunu kullanın. Test iki boyutta altı turu, sürüm sırasını, ortancayı, eşik sayacını, kopyalama için metin seçeneğini ve durdurmayı denetler. Beş genişlikte taşmayı kontrol eder.

V19.3 ve V20 farklı kapsamlarla çalışan ayrı servis çalışanları kullanır. V20 önbelleğini yenilemek için prepare.mjs içindeki önizleme sürümünü artırın. Next yükseltildiğinde harita rotasındaki unstable_runtimeJS ayarının hâlâ geçerli olduğunu ve çıktıda yalnızca iki atlas modülünün yüklendiğini kontrol edin.

## V20.1 geliştirme dalında açılış ölçümü

Karşılaştırma için 308b785 sürümündeki web/out klasörünü ayrı bir dizine kopyalayın ve yeni sürümü aynı Node 24 ortamında derleyin. Python Playwright ile Chromium gereklidir. CHROME ortam değişkeni özel bir Chromium çalıştırılabilir dosyası gösterebilir.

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

## V20.3 açılış denemesi

Varsayılan 1453 görünümünde veri yükleyici, 1453 geometrisi ile araştırma panelinin başlangıçta okuduğu MÖ 1650, 1923, 1938 ve 1939 kayıtlarını korur. Diğer dönemlerin açıklamaları ve zaman çizelgesi başta hazırdır. Ertelenen geometriler ilk dönem geçişinde veya tam tarihçe sorgusunda dünya veri setiyle paralel gelir. Bu işlem ilk geçişte 267.206 baytlık ek istek gerektirir. Başka bir yıla doğrudan girişte bütün dönemler baştan yüklenir. Aynı koordinat dizileri pakette tek kez saklanır ve açılırken ayrı dizilere dönüşür.

İlk istekte HTML hariç 3.199.767 bayt yerine 2.852.133 bayt taşınır. Bu değer yerel sunucuda sıkıştırılmamış JavaScript dosyalarını da içerir. 20 Mbps bağlantıda yalnızca bu miktarın aktarımı yaklaşık 1,14 saniye sürer. GitHub Pages farklı HTTP sıkıştırması kullanabilir. Birim zamanda aktarılan veri miktarı ile çizim maliyetini ayrı değerlendirin.

Node 24 ve Chromium ile web dizininden çalıştırın. Önceki derleme 8e95821 sürümünden alınmalıdır.

```sh
node check-data.mjs out
python check-startup.py /tmp/old202 out
python benchmark.py /tmp/old202 out --software --runs 4
python benchmark.py /tmp/old202 out --software --network --runs 2
```

İlk test kaynak paketini açılış ve tam yükleme sonrası karşılaştırır, başarısız dönem isteğinin tekrarını dener. İkinci test iki genişlikte 1453, Bugün, MÖ 1650 ve doğrudan 1878 girişinde yalnızca harita ile etiketlerin ekran görüntülerini karşılaştırır. Yazılımsal çizimde ölçülen süreler fiziksel cihazları temsil etmez. Son yanıt zamanı kaydedilmiş kaynakların en geç biteninin zamanıdır. İlk çizim çağrısı ile iki animasyon karesi sonrası arasındaki fark GPU, tarayıcı zamanlaması ve kalan ana iş parçacığı işlerini birlikte içerir.

### Yerel test sonuçları

Aynı yazılımsal Chromium ortamında iki ayrı dörder turluk çalışmanın birleşik ortancaları aşağıda. Her turda yeni bağlam kullanıldı. İkinci çalışmada ek olarak kaynak zamanlaması kaydedildi. Ağ sınırlı satırlarda iki tur var ve mobil ekranın piksel oranı 2. Bu küçük örneklemlerden kesin bir hız sıralaması çıkarılamaz.

| Profil | V20.2 (ms) | V20.3 (ms) |
| --- | ---: | ---: |
| 390 × 844 | 847 | 853,5 |
| 1366 × 768 | 1212 | 1234,5 |
| 390 × 844, 20 Mbps ve 60 ms | 2508,5 | 2569,5 |
| 1366 × 768, 20 Mbps ve 60 ms | 2641,5 | 2488,5 |

Ağ sınırlı testte son kaynak yanıtı mobilde 104,5 ms, masaüstünde 137 ms erkene geldi. İlk WebGL çiziminden sonraki iki kareye kadar geçen süredeki değişkenlik toplam süreyi etkiliyor. 800 ms ortanca hedefi sağlanmadı. Sekiz harita çıktısı piksel düzeyinde eşleşti. Kaynak verisi ile eşitlik ve kesilen dönem isteğinin tekrar yüklenmesi doğrulandı. Fiziksel cihaz, üretim CDN'i ve eski servis çalışanından geçiş denenmedi.

Ayrı bir 1366 piksel kontrolünde V19.3 ile V20.2 dörder kez açıldı. V19.3 ve V20.2 için sırasıyla son kaynak yanıtı 337 ve 229,5 ms, ilk çizim 1099,5 ve 1367 ms, iki kare sonrası 1532,5 ve 1821 ms ölçüldü. V20.2 dört eşleşmenin birinde daha hızlıydı. Olası gecikme ilk çizimden önceki hazırlıkta görülüyor. Tek bir fonksiyonun veya Next.js'in sorumlu olduğu doğrulanmadı.

## V20.4 deneysel çizim ve geometri optimizasyonu

- İki yükselti PNG dosyasının tarayıcıda çözülmesi erken başlar. Yükselti okuması için ayrılan geçici canvas, sık piksel okuma seçeneğini kullanır. Harita dokusunun çözünürlüğü, 3B ağ sıklığı, filtreleri ve arazi verileri korunur.
- Gerçek shader programı arazi yüklemesi sırasında derlemeye gönderilir. Geçici düzlem çizilmeden gerçek geometriyle değiştirilir. İlk WebGL çizim ölçümünde geçici görüntü yoktur.
- Küçük 1453 kesiti doğrudan açılır. Tüm dönemler gerektiğinde sıkıştırması açılan dünya paketi Web Worker'a aktarılır. Worker JSON verisini ayrıştırır, ortak sınır halkalarını Int32Array biçiminde kurar ve tamponları ana iş parçacığına devreder. Worker kullanılamazsa önceki okuyucu çalışır. 1453 ilk açılışına worker maliyeti eklenmez.
- Geçişsiz çizimde boyut ve mipmap düzeni uyuyorsa aynı grafik belleği kullanılır. İçerik tekrar yüklenir. Aynı boyutta üç yenileme denemesinde her iki genişlikte yeni doku tahsis sayısı 3'ten 0'a düştü. Üç yükleme çağrısı da korundu.
- Profil çağrıları JavaScript tarafında geçen süreyi kaydeder. GPU'nun kendi yürütme zamanı ayrıştırılmadı. Özellikle texSubImage2D süresine önceki canvas işlemlerinin tamamlanması da girebilir.

V20.3 karşılaştırması için 5aea8d2 sürümünü aynı Node 24 ortamında derleyin. CHROME ortam değişkeni kullanılabilir.

```sh
node check-data.mjs out
python check-startup.py /tmp/atlas203/web/out out
python check-repaint.py /tmp/atlas203/web/out out
python benchmark.py /tmp/atlas203/web/out out --software --runs 4 --profile
python benchmark.py /tmp/atlas203/web/out out --software --runs 2 --network
```

Yerel Chromium, her ölçümde yeni tarayıcı bağlamı. Süreler ilk WebGL çizim çağrısından iki animasyon karesi sonrasına kadar geçen toplam sürenin ortancasıdır. Otomatik testlerde fiziksel cihaz ve GitHub Pages kullanılmadı.

| Profil | Tur | V20.3 ms | V20.4 ms |
| --- | ---: | ---: | ---: |
| 390 × 844, profil açık | 4 | 1307,5 | 1172,5 |
| 1366 × 768, profil açık | 4 | 1187 | 1224 |
| 390 × 844, DPR 2, 20 Mbps, 60 ms | 2 | 2172 | 2209,5 |
| 1366 × 768, 20 Mbps, 60 ms | 2 | 2052 | 2299,5 |

V20.4 için texSubImage2D çağrısının ortancası mobilde 301 ms, masaüstünde 306 ms civarındadır. Derleme ve bağlama çağrıları JavaScript tarafında 1 ms altında kalır. Sekiz ekran görüntüsü karşılaştırması eşleşti. Tam dünya geometrisinin worker üzerinden geldiği ve başlangıçta küçük kesitle yetinildiği doğrulandı. 800 ms hedefi karşılanmadı. Örneklem küçük ve koşullar değişken. Masaüstü ve sınırlı ağ sonuçları nedeniyle bu deney yayına önerilmiyor.

## V20.5 bölgesel açılış

Geniş bölgenin 1840 × 1180 hücreli yükselti ve gölgelendirme rasterları aynı ızgarada 35 karo çiftine ayrılır. İlk çerçeve hesabı ile gerçek 3B ağ aynı sınır fonksiyonunu kullanır. Örnekleme sınırında kesinti oluşmaması için üç kaynak hücresi tampon bırakılır. Yükselti değerleri kayıpsız WebP, gölgelendirme JPEG katsayılarını koruyan blok kesimleri olarak taşınır. Derleme sırasında her karonun açılmış pikselleri kaynak dilimiyle sınanır. Anadolu içindeki yerel raster çiftinin tamamı ilk girişte korunur. Yüksek çözünürlüklü Efes ve Milet katmanlarının önceki seçim mekanizması devam eder.

IndexedDB içinde geniş bölge için hücre başına iki bayt saklanır. Anahtar, karo içeriği ve sınırlarının özetini taşır. Depoya erişim engellenirse ağdan okuma kullanılabilir. Kaydırma veya ölçek değişiminde yalnızca yeni çerçevede eksik olan karolar istenir. Geç gelen isteklerin eski kameraya göre çizim başlatması sıra numarasıyla önlenir.

İlk bölgenin dışındaki vektörler için ayrı bir paket vardır. 12–58° D ve 7–71° K içindeki çerçevelerde kullanılan bölgesel dosyada yalnızca koruma alanının tamamen dışında kalan yollar kısaltılır. Bu kapsam aşıldığında tam kıyı ve fizikî coğrafya dizileri yüklenir. Zaman çizelgesi için ilk siyasi kayıt 1453'tür. Diğer yıllar, geçmiş sorgusu, iki tarih karşılaştırması ve değişim yoğunluğu için eksik veri gerektiğinde tamamlanır. Başka bir dönem veya özel kamera bağlantısı farklı boyutta veri isteyebilir.

```sh
node check-data.mjs out
python check-startup.py /tmp/base204 out
python check-tiles.py /tmp/base204 out
python benchmark.py /tmp/base204 out --software --gzip --runs 4
python benchmark.py /tmp/base204 out --software --gzip --network --runs 2
```

V20.4 karşılaştırması 187dace sürümüne dayanır. Gzip testinde yerel sunucu HTML, JS ve CSS dosyalarını gzip seviye 9 ile gönderir. Chromium ölçümüne HTML ve ilk çizimden iki animasyon karesi sonrasına kadar biten kaynak gövdeleri dahildir. HTTP başlıkları, bağlantı kurulumu baytları ve daha sonraki istekler dahil değildir. GitHub Pages sıkıştırması veya fiziksel cihaz performansı ölçülmedi.

| Profil | V20.4 bayt | V20.5 bayt | V20.4 ortanca ms | V20.5 ortanca ms |
| --- | ---: | ---: | ---: | ---: |
| 390 × 844 | 2277973 | 993497 | 1094 | 1011 |
| 1366 × 768 | 2277973 | 937856 | 1573 | 1133 |
| 390 × 844, DPR 2 ve 20 Mbps | 2277973 | 993497 | 2088,5 | 1629,5 |
| 1366 × 768, 20 Mbps | 2277973 | 937856 | 2298 | 1649 |

İlk iki satır dörder, ağ profili 60 ms gecikmeyle ikişer turdur. Her açılış yeni bir tarayıcı bağlamında yapılır. 800 ms altına iki genişlikte de yalnızca birer turda inildi. İstek sayısı HTML dahil 13'ten 17'ye çıktı. Yerel paket denetimi için `node check-budget.mjs out` çalıştırılır. Node ve Python gzip çıktılarının boyutları az da olsa değişebilir. Sıkıştırmasız dosya toplamı mobilde 1.635.000 ve masaüstünde 1.579.359 bayttır.

Önbellek bekleme düzeltmesinden önce 1453, günümüz, MÖ 1650 ve 1878 için sekiz ekran görüntüsü V20.4 ile eşleşti. Düzeltmeden sonra iki genişlikte başlangıç ve uzaklaştırılmış haritalar yeniden karşılaştırıldı ve aynı sonuç alındı. İlk açılışta altı karo dosyası, yenilemede sıfır, ilk uzaklaştırmada mobilde 34 ve masaüstünde 24 yeni dosya istendi. Yerel depoda yalnızca son başarılı karo yazımının sürüm bilgisi, IndexedDB'de hücreler tutulur. İki dönem karşılaştırmasına geçişte tam sınır paketinin istendiği kontrol edildi.

## V20.6 çizim denemesi

Geniş bölge karoları için ilk açılıştaki yol korunur. Gezinme başladıktan sonra yeni gölgelendirme karoları ayrı bir Worker içindeki OffscreenCanvas üzerinde hazırlanır. Ana üç boyutlu sahne ve arayüz ana iş parçacığında kalır. Destek yoksa önceki hücre çizimi kullanılır. Son istek tamamlandıktan üç saniye sonra çalışan kapatılır.

Standart 1453 açılışının tek bir dokusu, ilk çizimden sonra boş zamanda kayıpsız PNG olarak IndexedDB'ye yazılır. Arama, konum, özel kamera ve diğer tarihler kapsam dışıdır. Boyut, piksel oranı, dil, stil, kamera ve veri sürümü uymazsa yeniden çizilir. Eşleşen kayıt işareti varken doku okuması en fazla 200 ms beklenir. Yazma, erişim veya çözme başarısızlığında normal çizim yolu kullanılır. İlk açılışta yeni karoları hazırlamak ve belleğe doku göndermek yine gereklidir.

Karşılaştırma için 70e952f sürümünü ayrı bir dizinde derleyin. Aşağıdaki komutlar web dizininden çalıştırılır.

```sh
node check-data.mjs out
node check-budget.mjs out
python check-tiles.py /tmp/old/web/out out
python check-repaint.py /tmp/old/web/out out
(cd out && python ../check-fallback.py)
python benchmark.py /tmp/old/web/out out --software --gzip --runs 3 --repeat
```

390 × 844 ve 1366 × 768 boyutlarında tekrar yükleme sırasında doku isabeti ve sıfır karo isteği doğrulandı. Başlangıç ve uzaklaştırma sonrası görüntüler V20.5 ile eşleşti. Aynı ekran boyutundaki üç resize olayında texSubImage2D çağrıları 3'ten 0'a indi. IndexedDB, localStorage, Worker ve OffscreenCanvas kapatılarak ilk çizim ve uzaklaştırma kontrol edildi.

Üçer turda yazılımsal Chromium, yerel gzip sunucusu ve 1453 A tasarımı kullanıldı. Her tur yeni tarayıcı bağlamıyla başladı. İlk çizim ölçümünden 1,8 saniye sonra aynı sekmede yeniden yükleme yapıldı. Süreler ilk WebGL çiziminden iki animasyon karesi sonrasına kadar geçen toplam sürenin ortancasıdır.

| Görünüm | V20.5 ilk ms | V20.6 ilk ms | V20.5 yenileme ms | V20.6 yenileme ms | V20.6 doku isabeti |
| --- | ---: | ---: | ---: | ---: | ---: |
| 390 × 844 | 665 | 647 | 525 | 468 | 3/3 |
| 1366 × 768 | 919 | 958 | 1095 | 1004 | 2/3 |

Masaüstünde bir turda doku kaydedilmiş olmasına rağmen yeniden kullanım gerçekleşmedi. Yenileme süreleri bu turu da içerir. İlk açılış gövdeleri HTML dahil sırasıyla 994.555 ve 938.914 bayt. Sıkıştırılmamış statik dosya toplamı 1 MB üzerinde. Masaüstü ilk yükleme için iyileşme doğrulanmadı. Fiziksel cihazlar, servis çalışanı geçişi ve GitHub Pages performansı test edilmedi.

20 Mbps ve 60 ms ağ profiliyle ikişer turda V20.5 ve V20.6 ilk açılışları mobilde 1211,5 ve 1238,5 ms, masaüstünde 1135 ve 1297 ms ölçüldü. Bu profilde mobil piksel oranı 2 idi. Küçük örneklemde sınırlı ağ için hız artışı gösterilemedi.

## V20.7 · İlk 3B kare

Three.js ve erken veri modülü HTML içinde önce başlatılır. Harita verileri çözülürken sahne, kamera, WebGL bağlamı ve gerçek malzemenin shader programı hazırlanır. Yerel gölgelendirme ve yükselti dosyaları aynı adreslerden erken çözülür. Yükselti dizisi hazırsa ilk ağ oluşturulurken tekrar okunmaz. Çözme hatasında önceki görüntü yükleyicisi kullanılır. Zemini tamamen boyanan harita dokusu opak bir canvas kullanır. Ekrana aktarılan WebGL yüzeyinin alfa kanalı, piksel oranı, üçgen ağı, filtreler ve mipmap ayarları korunur.

Karşılaştırma için 3ebf9e6 sürümünü /tmp/base206 dizinine statik olarak dışa aktarın. web dizininden iki ölçümü sırayla çalıştırın.

```sh
python benchmark.py /tmp/base206 out --network --software --gzip --runs 4
python benchmark.py /tmp/base206 out --network --software --gzip --runs 4 --profile
python check-startup.py /tmp/base206 out
python check-tiles.py /tmp/base206 out
node check-data.mjs out
node check-budget.mjs out
```

Her sürüm ve ekran için 4 soğuk açılışın ortancaları. Yerel Chromium, yazılımsal çizim, 20 Mbps indirme, 60 ms gecikme. 1453 yılı, A tasarımı, mobil piksel oranı 2, masaüstü 1. Her tur yeni tarayıcı bağlamında çalıştı. Servis çalışanları kapalıydı. Sürüm sırası dönüşümlüydü.

| Ekran | Sürüm | HTML dahil gövde baytı | İlk WebGL çizimi ms | İki kare sonrası ms |
| --- | --- | ---: | ---: | ---: |
| 390 × 844 | V20.6 | 994555 | 1439,5 | 1884 |
| 390 × 844 | V20.7 | 994742 | 1201 | 1501,5 |
| 1366 × 768 | V20.6 | 938914 | 1277,5 | 1590 |
| 1366 × 768 | V20.7 | 939101 | 1092,5 | 1348,5 |

Ayrı profil çalışmasında masaüstünde texSubImage2D çağrısının ortanca süresi 382,1 ms'den 331,9 ms'ye geriledi. Mobilde 287,2 ms'den 302,4 ms'ye çıktı. Bu çağrı bekleyen canvas işlemlerini de içerebilir. Profil çalışmasında iki kare sonrasındaki toplam süre masaüstünde 1712 ve 1605,5 ms, mobilde 1374 ve 1353,5 ms ölçüldü. Bu değişkenlik nedeniyle ölçülen farkı tüm cihazlara genellemek mümkün değil. 800 ms hedefi sağlanmadı. Fiziksel cihaz, GitHub Pages ve donanımsal GPU hızı sınanmadı.

Görüntü kontrollerinde iki genişlikte 1453, günümüz, MÖ 1650 ve 1878 eşleşti. terrain-benchmark.py yazılımsal çizimle çalıştırıldı. Başlangıç, yıl değişimi, bölge, Efes ve Milet için iki genişlikte karşılaştırılan 10 harita görüntüsünün RGB piksellerinde fark bulunmadı. Doku depolama ölçüleri de aynı kaldı. Önbellekten açılış ve uzaklaştırma kontrolleri geçti.

## V20.8 · İlk aktarım ve 3B çizim

Bu sürüm yalnızca geliştirme dalındadır. Ölçümler için karşılaştırılan V20.7 kaynak sürümü [cd6b1f3](https://github.com/Sicilyali/anadolu-zaman-atlasi/commit/cd6b1f309f17e6d80779ab8e538cd24305aed7ef).

1. **Arka planda hazırlık.** Varsayılan görünümde üç karonun altı özgün JPEG ve WebP dosyası ortak bir ikili paketle gelir. Web Worker ilk karede de çalışır. OffscreenCanvas ile iki kanalı çözer ve dokuyu, yükseklikleri ve önbellek baytlarını aktarır. Destek yoksa veya paket açılmazsa tekil karolar ve ana iş parçacığı kullanılabilir. İki küçük stil dosyası HTML içine alındı.
2. **Three.js.** Derleme, depodaki r186 sürümünün kamera, sahne, geometri, ağ, malzeme ve doku sınıflarını korur. Genel amaçlı WebGLRenderer yerine bu uygulamanın tek düzlemine özel WebGL2 çizim kodu çalışır. Aynı shader kaynakları, derinlik sınaması, çözünürlük, mipmap, anizotropik filtre ve iki tarih arasındaki geçişler kullanılır. Sıkıştırılmış modül 131.999 bayttan 42.703 bayta indi. Yeni bir Three.js sürümünde dosya özeti denetimi derlemeyi durdurur. Yeni malzeme veya sahne tipleri için çizim kodunun tekrar incelenmesi gerekir.
3. **Doku kalitesi.** [KTX2 ve Basis Universal](https://threejs.org/docs/pages/KTX2Loader.html) değerlendirildi. Atlasın siyasi sınırları, araştırma katmanları ve renkleri tarayıcıda dinamik olarak aynı dokuda birleştirilir. Yeni bir dönüştürücü ve kayıplı blok kodlaması eklenmedi. Doğrudan GPU bellek tasarrufu iddiası yok. Yerel JPEG'in mevcut DCT katsayıları yeniden nicemlenmeden aşamalı biçimde paketlenir. Derleme, çözülen pikselleri kaynakla karşılaştırır. 204.738 baytlık dosya 184.553 bayta indi.
4. **İlk görünüm verisi.** 1453 dışındaki bölge geometrileri bölge sorgusu veya dönem değişimi sırasında alınır. Yükseklik için ekran modellerine özel önceden çizilmiş görsel kullanılmaz. Görünümün tam boylam genişliğine göre seçilen pakette, o aralıktaki 3B ağların gerektirebileceği özgün raster hücreleri bulunur. Etiket ve yerleşim sorgularının örnekleri ayrıca gelir. Tam yerel raster ilk konum sorgusu, hareket veya diğer dönemler için yüklenir. Seçilen noktadaki hesaplama bu yüklemeyi bekler.

**Maliyet ve kapsam.** Derleme 450 ölçek paketi ve bir ortak etiket paketi üretir. Bunlar statik sunucuda toplam 10.951.374 bayt tutar. Standart açılışta bunlardan iki dosya alınır. İlk etkileşimde 178.002 baytlık yerel yükseklik dosyası ve gerektiğinde 43.896 baytlık bölge paketi ek gecikme yaratabilir. Derin bağlantılar, farklı yıllar, özel katmanlar, bölge dışındaki kamera veya örnekleme aralığı dışındaki ekranlar daha büyük veri isteyebilir. 600–700 KB hedefi varsayılan 1453 görünümünde HTML dahil, gzip uygulanmış gövdeler içindir. HTTP üstbilgileri, bağlantı kurulumu ve sonraki etkileşimlerin aktarımı boyut hesabına girmez. Sıkıştırma kapalıyken boyut yaklaşık 1,0–1,1 MB olur.

### Doğrulama

Aynı derleme adımlarıyla V20.7 çıktısını /tmp/base207 dizinine alın. V20.8 için web dizininde çalıştırın.

```sh
ATLAS_PATH=/anadolu-zaman-atlasi/v20-preview npm run build
node check-data.mjs out
node check-budget.mjs out
node check-bands.mjs out
python check-tiles.py /tmp/base207 out
python check-views.py /tmp/base207 out
python check-startup.py /tmp/base207 out
(cd out && python ../check-fallback.py)
python benchmark.py /tmp/base207 out --network --software --gzip --runs 4 --width 390
python benchmark.py /tmp/base207 out --network --software --gzip --runs 4 --width 1366
```

Statik aktarım denetimi 360 × 800, 390 × 844, 768 × 1024, 1366 × 768 ve 1920 × 1080 için sırasıyla 677.334, 678.258, 692.903, 644.437 ve 652.325 bayt verdi. Node ve Python gzip çıktıları birkaç bayt farklıdır. Aşağıdaki hız deneyi tarayıcının gördüğü gerçek gövde boyutlarını kullanır.

### 20 Mbps sonuçları

Yerel Chromium, SwiftShader, 60 ms ek gecikme, cihaz piksel oranı mobilde 2 ve masaüstünde 1. Her hücrede dört soğuk açılışın ortancası var. Sıra dönüşümlü, her açılış yeni tarayıcı bağlamında ve servis çalışanı kapalı. İlk toplu koşuda masaüstünde ikinci V20.7 açılışı 30 saniyelik gezinti zaman aşımına uğradı. Eksik masaüstü serisi bırakıldı ve her iki sürüm masaüstü için yeni tarayıcıda dört kez yeniden ölçüldü. Mobil serisi tamamlanmıştı.

| Ekran | Sürüm | Gövde, bayt | İstek | Son yanıt, ms | İlk WebGL çizimi, ms | İki kare sonrası, ms |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| 390 × 844 | V20.7 | 994.742 | 17 | 607,5 | 1.603 | 1.953,5 |
| 390 × 844 | V20.8 | 678.235 | 12 | 524,5 | 1.234 | 1.465 |
| 1366 × 768 | V20.7 | 939.101 | 17 | 546,5 | 1.330 | 1.722,5 |
| 1366 × 768 | V20.8 | 644.414 | 12 | 432 | 1.095 | 1.388,5 |

**800 ms hedefine ulaşılamadı.** İlk çizim WebGL drawElements çağrısının dönüşü, ekrana geliş tahmini ise iki requestAnimationFrame sonrası. Her iki ölçü de fiziksel ekran zamanından farklı olabilir. V20.8'de son yanıt ile ilk çizim arasında hâlâ belirgin süre var. Ara denemede 2B çizimler ve doku yüklemesi pahalı kaldı. Canvas için willReadFrequently zorlaması fayda göstermediği için uygulanmadı. Fiziksel telefon, gerçek GPU, Safari, Firefox, genel internet ve GitHub Pages üzerinde bu hızlar doğrulanmadı.

Tekil denemelerde iki kare sonrasına kadar geçen süreler aşağıdadır. Kısa serideki farklar kullanıcının kendi cihazındaki hızı garanti etmez.

| Ekran | V20.7, ms | V20.8, ms |
| --- | --- | --- |
| Mobil | 1.759 / 2.417 / 2.025 / 1.882 | 1.213 / 1.503 / 1.427 / 1.780 |
| Masaüstü | 2.309 / 1.541 / 1.904 / 1.501 | 1.270 / 1.273 / 1.792 / 1.504 |

Her denemede son yanıtı ilk çizimden çıkarıp ortancayı aldığımızda V20.8 için mobilde 672 ms, masaüstünde 658,5 ms kaldı. Bu aralık ana iş parçacığındaki hazırlığı, işçi yanıtlarını ve grafik işlemlerini birlikte içerir.

### Veri ve görüntü denetimleri

- A tasarımı beş boyutta, B ve C tasarımları İngilizce arayüzle iki ek boyutta, karşılaştırma görünümü de 1280 × 720 boyutunda kontrol edildi. V20.7 ile sekiz harita ve etiket görüntüsü birebir eşleşti.
- 390 ve 1366 pikselde 1453, günümüz, MÖ 1650 ve 1878 için sekiz görüntü eşleşti. İlk karolar, önbellekten tekrar açılış ve uzaklaştırma testleri geçti. Tam veri kontrolü 1453 ve 1878 için başarılı oldu.
- 1280 × 750 boyutunda ilk görünüm paketlerine erişim engellendiğinde özgün dosyalarla aynı harita oluştu. Bölge seçimi sonrasında eksik geometriler yüklendi. Ayrıca 947 × 712 boyutunda başlangıç kamerası bölgesel kapsamı aştı ve tam yükseklik dosyası kullanıldı. Bu durum küçük paket hedefinin bütün pencerelere genellenemeyeceğini gösterir.
- 450 ölçek aralığında her iki olası satır sayısı ve üç farklı genişlikle 2.700 düzlem sınandı. Tekrarlı 20.599.888 yerel raster örneği kaynakla aynıydı. Worker, OffscreenCanvas, IndexedDB ve localStorage kapatıldığında yedek yol da çalıştı.
- Başlangıç, dönem değiştirme, bölge, Efes ve Milet görünümlerinde iki genişlikte toplam on harita görüntüsünün RGB pikselleri V20.7 ile eşleşti. Bütün tarayıcılar, ekranlar ve tarih kombinasyonları sınanmadı.

## V20.9 · Harita dokusu ve ilk 3B kare

Karşılaştırma için [V20.8 kaynak sürümü](https://github.com/Sicilyali/anadolu-zaman-atlasi/commit/aa2db00d8cd6679248cd0810c4922938827316d7) kullanıldı. Bu bölümdeki performans ölçümleri V20.9 önizlemesi GitHub Pages’e aktarılmadan önce yerel ortamda yapıldı.

### Çizim sırası

- Varsayılan 1453 görünümünde WebGL2 bağlamı indirmeler sürerken açılır. Uygun kamera ve ölçekte üç bitişik karonun yüksekliği ve gölgelendirmesi iki tam çözünürlüklü görüntüden okunur. Derleme, kayıpsız WebP ve JPEG kesitlerinin çözülen örneklerini kaynak raster ile karşılaştırır. Tekil karolar, birleşik dosya yüklenemezse veya görünüm bunlarla örtüşmezse kullanılabilir.
- Çizim alanı önceden ayrılır. Arazi verileri beklenirken kara ve deniz çizilir. Siyasi coğrafya ve kıyı eklendiğinde doku grafik belleğine aktarılır ve mipmap seviyeleri hazırlanır. Arayüz ve ağ geometrisi hazırlanırken grafik sürücüsü aktarımı işleyebilir. İlk çizimde aynı doku tekrar yüklenmez. Kamera, katman, yerleşim veya stil değişmişse hazırlanan doku bırakılır ve güncel görünüm çizilir.
- Tek haritada yalnızca etkin dokuyu okuyan bir gölgelendirici çalışır. İki tarih, kaynak karşılaştırması ve animasyonlar önceki çok dokulu hesaplamayı kullanır. Ağ yoğunluğu, cihaz piksel oranı, doku çözünürlüğü, filtreleme ve bilimsel veri dosyaları korunur. Gezinme sırasında işçi, çözülmüş pikselleri ek bir ara tuvale kopyalamadan aktarır.
- Piksel eşitliğini bozan deneysel arka plan çizimi kullanılmadı. Görüntü karşılaştırmaları harita ve etiket tuvalleriyle sınırlıdır.

### Aynı koşullarda soğuk açılış

Yerel HTTP sunucusu, Chromium 158, SwiftShader, 20 Mbps indirme, 60 ms ağ gecikmesi, gzip, varsayılan 1453 ve A tasarımı kullanıldı. Mobil görünümde piksel oranı 2, masaüstünde 1. Her tur yeni bir tarayıcı bağlamında açıldı. Sürümlerin sırası her tur ters çevrildi. Service worker kapalıydı. Tarayıcı işlemi her turda yeniden başlatılmadı.

İlk çizim süresi, sayfa başlangıcından ilk WebGL `drawElements` çağrısının dönüşüne kadar geçen süredir. **800 ms için kullanılan gösterge** bundan iki `requestAnimationFrame` sonra alınan ekrana geliş tahminidir. Fiziksel ekranda sunum anı ve tüm araştırma verilerinin yüklenme süresi ayrıca ölçülmedi. Doku sütunu `texSubImage2D` çağrısında ana iş parçacığında geçen süreyi içerir. Bekleyen 2B çizimler de bu çağrıda tamamlanabildiğinden saf GPU süresi çıkarılamaz.

İlk seri, ayrıntılı zaman kaydı açıkken altışar ölçümün ortancalarını gösterir. Boyutlar HTML dahil sıkıştırılmış yanıt gövdeleridir. Her iki sürümde 12 istek ölçüldü.

| Görünüm | Sürüm | Bayt | Son yanıt, ms | Doku, ms | İlk çizim, ms | Ekran tahmini, ms | 800 ms altı |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 390 × 844 | V20.8 | 678.235 | 410,5 | 200,3 | 707,5 | 807 | 1/6 |
| 390 × 844 | V20.9 | 678.937 | 411,5 | 109,2 | 686 | 735,5 | 6/6 |
| 1366 × 768 | V20.8 | 644.414 | 389 | 252,95 | 746 | 854 | 2/6 |
| 1366 × 768 | V20.9 | 644.281 | 387,5 | 146,55 | 669 | 723 | 6/6 |

İlk seride V20.9 ekrana geliş tahminleri mobilde 729, 737, 774, 701, 735 ve 736 ms, masaüstünde 727, 738, 719, 778, 718 ve 706 ms oldu. V20.8 için sırasıyla 932, 781, 802, 839, 812, 800 ms ve 816, 993, 930, 779, 744, 892 ms ölçüldü. Tam 800 ms süren ölçüm hedefin dışında sayıldı. Eski sürümün önceki bölümdeki ölçümleri farklı bir oturumda alındı. Bu karşılaştırmada iki sürüm de yeniden ölçüldü.

İkinci seride ayrıntılı WebGL çağrı kaydı kapatıldı. Ekrana geliş göstergesi ve ağ koşulları aynı tutuldu.

| Görünüm | Sürüm | İlk çizim ortancası, ms | Ekran ortancası, ms | Ekran tahminleri, ms | 800 ms altı |
| --- | --- | ---: | ---: | --- | ---: |
| 390 × 844 | V20.8 | 737,5 | 847,5 | 1065, 925, 802, 866, 829, 817 | 0/6 |
| 390 × 844 | V20.9 | 668,5 | 721 | 707, 724, 743, 680, 718, 795 | 6/6 |
| 1366 × 768 | V20.8 | 745 | 871,5 | 925, 884, 783, 862, 796, 881 | 2/6 |
| 1366 × 768 | V20.9 | 680 | 737,5 | 749, 830, 706, 746, 729, 703 | 5/6 |

**İki serinin tüm ölçümleri birlikte** değerlendirildiğinde ekrana geliş ortancası mobilde 823 ms’den 732 ms’ye, masaüstünde 871,5 ms’den 728 ms’ye indi. V20.9 mobilde 12/12, masaüstünde 11/12 kez 800 ms altında kaldı. Masaüstündeki en uzun açılışta son yanıt 418 ms, ilk 3B çizim 770 ms ve ekrana geliş tahmini 830 ms sürdü. Tek bir örnek bu değişkenliğin nedenini belirlemeye yetmez. Son yanıt süreleri ile aktarılan baytlar iki sürümde birbirine yakın. En belirgin fark doku yükleme çağrısında ve ilk çizimden sonraki beklemede ölçüldü.

**Sınırlar.** Mobil testte ekran boyutu, dokunma ve piksel oranı taklit edildi. Telefonun işlemcisi ve grafik sürücüsü taklit edilmedi. Fiziksel telefon, donanım GPU’su, Safari, Firefox, GitHub Pages, gerçek internet ve TLS bağlantı süresi test edilmedi. Buradaki sayılar belirli bir cihazda açılış garantisi vermez. İlk etkileşimler için isteğe bağlı ek veriler hâlâ indirilebilir.

### Görüntü ve veri kontrolleri

- Harita ve etiketler 360, 390, 768, 1366 ve 1920 piksel genişlikte varsayılan görünümde, ayrıca İngilizce B ve C tasarımları ile bölünmüş karşılaştırmada V20.8 ile birebir eşleşti. Hazırlanan varsayılan doku ilk çizim öncesi bir kez yüklendi.
- Mobil ve masaüstünde açılış, yıl geçişi, bölge, Efes ve Milet için toplam on harita görüntüsü eşleşti. Ayrıca 1453, bugün, MÖ 1650 ve 1878 durumları iki genişlikte kontrol edildi.
- Birleşik karolardan biri engellendiğinde altı tekil dosyadan elde edilen görünüm iki genişlikte de eşleşti. Normal açılışta iki arazi dosyası, aynı bağlamdaki tekrarda sıfır yeni arazi karosu istendi. Uzaklaştırma ile önbellek ve işçi desteği olmayan tarayıcı senaryoları geçti.
- 2.700 ağ geometrisinde yerel yükselti örnekleri ile etiketler için 20.599.888 karşılaştırma kaynak raster ile eşleşti. 1453 ve 1878 tam veri kontrolleri geçti. Bu kontroller mevcut verinin korunmasını sınar. Tarihsel rekonstrüksiyonun doğruluğu için bağımsız bilimsel doğrulama sağlamaz.

### Tekrarlama

V20.8 statik çıktısını aynı derleme ayarlarıyla /tmp/base208 dizinine alın. Aynı Chromium derlemesi ile web dizininde aşağıdaki komutları kullanın. Performans testleri sırasında başka tarayıcı testleri çalıştırmayın.

```sh
ATLAS_PATH=/anadolu-zaman-atlasi/v20-preview npm run build
node check-data.mjs out
node check-budget.mjs out
node check-bands.mjs out
python check-tiles.py /tmp/base208 out
python check-views.py /tmp/base208 out
python check-startup.py /tmp/base208 out
(cd out && python ../check-fallback.py)
python terrain-benchmark.py /tmp/base208 /tmp/img208 --software
python terrain-benchmark.py out /tmp/img209 --software --reference /tmp/img208
for width in 390 1366; do
  python benchmark.py /tmp/base208 out --network --software --gzip --profile --runs 6 --width "$width"
done
for width in 390 1366; do
  python benchmark.py /tmp/base208 out --network --software --gzip --runs 6 --width "$width"
done
```

## Kamera hareketi · V20.9 sonrası geliştirme

Bu aşama V20.10 sürümüne dahil edildi. Karşılaştırma için GitHub Pages önizlemesini üreten [aeee7eb](https://github.com/Sicilyali/anadolu-zaman-atlasi/commit/aeee7eb9e5b0dbf31c50768e50403e2e97cfe59a) yeniden derlendi.

- Harita, açık panelin kaydırdığı kamera merkezini hesaba katarak dört köşenin kapladığı alanı izler. Kullanıcı bir kenara yaklaşınca komşu veriler istenir. Ters yönde bir hareket başladığında geciken istekler güncel konumun üzerine çizim yapamaz.
- Standart keşif görünümünde kaydırma aynı ölçekte sürüyorsa yeni doku, önceki dokunun kapsadığı alanın tam piksellerini kullanabilir. Kenarlardaki üç piksellik pay yeniden çizilir. Kâğıt dokulu tasarımda kopyalama yapılmaz. Katman ve dönem karşılaştırmalarında standart çizim yolu korunur.
- Önceki görünümün dönüş için saklanan tek ek dokusu en fazla beş milyon pikseldir. Bu sınırda RGBA8 için piksel verisi yaklaşık 20 MB, mipmap dahil GPU doku alanı yaklaşık 26,7 MB olabilir. Bunlar tahmini üst sınırlardır. Sürücü ve tarayıcı belleği ölçülmedi. İçerik değişince veya hareket durduktan yaklaşık üç saniye sonra bu doku bırakılır.
- Yer isimlerinin harita sınırlarına sığıp sığmadığı hesaplanırken, aynı dönem ve aynı konumda yapılan geometrik sorguların sonuçları yeniden kullanılır. Nokta sorguları ve bilimsel hesaplamalar özgün geometrilerde çalışmayı sürdürür.

### Hareket testi

Yerel HTTP, Chromium 158, yazılımsal WebGL2 (SwiftShader), 1453 ve A tasarımı. 394 × 734 için DPR 2, 1494 × 738 için DPR 1 kullanıldı. Her sürümde her ekran boyutunu iki kez sınadık ve ikinci turda sürüm sırasını ters çevirdik. Her hareket 24 adım gidiş ve 24 adım dönüşten oluştu. Kaydırmada yatay mesafe ekran genişliğinin %40’ı, düşey mesafe bunun %30’u. İkinci kaydırma aynı konumlar arasında yapıldı.

Aşağıdaki değerler iki turdaki toplam 96 tarayıcı kare aralığından kaçının 50 ms’yi aştığını gösterir. Parantez içi değer iki turda gözlenen en uzun aralıktır (ms). İki ölçüm dizisi cihaz garantisi vermez. Ölçüm, tarayıcının animasyon çağrıları arasındaki süreyi kapsar. Bir çağrıda yeni görüntü çizilmesi zorunlu değildir. Bu nedenle bu sonuçlardan fiziksel ekran yenileme hızı veya girdi gecikmesi çıkarılamaz.

| Hareket | Mobil önce | Mobil sonra | Masaüstü önce | Masaüstü sonra |
| --- | ---: | ---: | ---: | ---: |
| İlk kaydırma | 12 (221) | 7 (184) | 19 (263) | 6 (226) |
| Aynı yolu tekrarlama | 9 (245) | 1 (85) | 15 (232) | 1 (55) |
| Tekerlekle uzaklaşma ve dönüş | 8 (392) | 4 (390) | 14 (269) | 8 (293) |
| Döndürme | 15 (348) | 11 (414) | 17 (439) | 13 (447) |
| Zaman çizelgesi | 27 (121) | 15 (76) | 57 (114) | 10 (127) |

İlk kaydırmada tam doku yüklemeleri her iki ekranda tur başına 4’ten 1’e, aynı güzergâhtaki tekrarda 4’ten 0’a düştü. Döndürme sırasındaki en uzun aralıklar arttı. Görünür alanın dışına hızla çıkıldığında yeni doku çizimi, veri bekleme ve aktarım hâlâ kesintiye yol açabilir. Fiziksel telefon veya donanım hızlandırmalı GPU ile ölçüm yapılmadı.

```sh
python check-motion.py /tmp/aa209/web/out out --runs 2
python check-motion.py /tmp/aa209/web/out out --verify
```

Doğrulama modunda Chromium’un dokunma ve fare girdileriyle yapılan ileri ve geri kaydırmada harita ve etiket pikselleri başlangıç görüntüsüyle eşleşti. Üç saniyelik bekleme sonrasında ve siyasi sınırlar değiştirildiğinde yedek WebGL dokusunun silindiği doğrulandı. Ayrı bir yerel denemede yerel yükselti ve dış bölge istekleri sunucuda 1,1 saniye geciktirildi. Hızlı geri dönüşten sonra geç gelen veriler iki ekran boyutunda da eski konumu yeniden çizmedi.


## V20.10 · Hızlı döndürme ve uzaklaştırma

Kamera dönerken tek bir geniş arazi yüzeyi tüm yatay açıları kapsar. Uzaklaştırmada işaretçinin altındaki dünya koordinatı sabit kalır. Ekranın dört kenarı için mevcut dokunun kapsama sınırı hesaplanır. Ek alan, geçiş anındaki örnekleme yoğunluğu ve 3B ağ aralığı korunarak hazırlanır. Tahmin yalnızca kamera konumuyla ilgilidir. Siyasi sınırlar, sondajlar ve arazi verileri değişmez.

Standart 3B keşif görünümünde tek bir arka plan görevi, kıyı maskesini iç çizimin tamamına bir kez uygular. Kıyıdaki kenar yumuşatma ve hareket sırasında kullanılan örnekleme ızgarası birkaç pikselin rengini değiştirebilir. Ekran çözünürlüğü, kaynak arazi, mipmap ve anizotropik süzme korunur. İşlem bitmeden yön değişirse eski görüntü yeni kamera hedefini değiştiremez. Kapsama alanı dolduğunda kamera kısa süre yavaşlayabilir. WebGL2, Worker ya da OffscreenCanvas kullanılamadığında, özel bilimsel katmanlarda ve bölge seçiliyken standart çizici çalışır.

Eski kaydırma önbelleğinin 5 milyon piksel sınırı normal görünümler için geçerlidir. Dönüş için saklanan geniş yüzeyin üst sınırı küçük ekranda 5,5 milyon, masaüstünde 10 milyon pikseldir. Bir adet dönüş görünümü tutulur. Etkileşim sonrasında 3 saniye içinde bu ek doku serbest bırakılır. Büyük yüzeylerin bellek gereksinimi daha yüksektir. Fiziksel cihazlarda GPU belleği ölçülmedi.

### Karşılaştırma

[Önceki kamera kodu](https://github.com/Sicilyali/anadolu-zaman-atlasi/commit/68099f33a8464f47e2b2b11a165009f5fe74152d) ve bu sürüm Chromium yazılımsal WebGL2 ile yerel sunucuda karşılaştırıldı. 1453 yılı A tasarımı, 394 × 734 DPR 2 ve 1494 × 738 DPR 1. İki turda sürüm sırası ters çevrildi. Her turda aynı oturumda sırasıyla iki uzaklaştırma ve iki dönüş denendi. Hareket başına 24 ileri ve 24 geri girdi kullanıldı. Test kamera matrislerinden 0,7 radyan dönüşe veya yaklaşık 1,77 kat uzaklaştırmaya ve başlangıç konumuna gerçekten ulaşıldığını doğrular.

En uzun adım, iki turdaki en büyük girdi aralığıdır ve gerektiğinde uç konuma ulaşma beklemesini içerir. Son sütun, ileri hareketin 24. girdisinden sonraki ilk kareden itibaren ölçülen ek beklemedir. 50 ms üzerindeki adım ve tam doku yükleme sayıları iki turun toplamıdır. Bunlar donanım FPS ölçümü veya GitHub Pages açılış süresi değildir.

| Genişlik | Hareket | Önce en uzun ms | Sonra en uzun ms | Önce >50 ms | Sonra >50 ms | Önce yükleme | Sonra yükleme | Sonra ek bekleme ms |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| 394 | Uzaklaştırma ilk | 377 | 179 | 7 | 7 | 4 | 2 | 139 |
| 394 | Uzaklaştırma tekrar | 308 | 94 | 4 | 1 | 6 | 0 | 0 |
| 394 | Döndürme ilk | 377 | 170 | 10 | 7 | 6 | 2 | 107 |
| 394 | Döndürme tekrar | 64 | 109 | 1 | 2 | 0 | 0 | 0 |
| 1494 | Uzaklaştırma ilk | 262 | 215 | 14 | 11 | 4 | 2 | 124 |
| 1494 | Uzaklaştırma tekrar | 290 | 58 | 9 | 1 | 6 | 0 | 0 |
| 1494 | Döndürme ilk | 354 | 302 | 14 | 8 | 6 | 2 | 158 |
| 1494 | Döndürme tekrar | 350 | 68 | 12 | 3 | 6 | 0 | 0 |

50 ms üzerindeki adımlar 71'den 40'a düştü. Küçük ekranda tekrarlanan dönüşte iki sürüm de dokuyu yeniden yüklemedi, ancak en uzun adım 64 ms'den 109 ms'ye çıktı. İki tur bu farkı tüm telefonlara genellemek için yetersizdir. İlk hareket hâlâ yeni veri, çizim ve GPU aktarımını bekleyebilir. Sayfadaki hız karşılaştırması V19.3 ve V20.10 açılışını ölçer. Kamera testini tekrarlamak için önceki dal çıktısını birinci parametre olarak kullanın.

```sh
python check-motion.py /path/to/previous/out out --target --modes wheel wheel turn turn --runs 2
python check-motion.py /path/to/previous/out out --verify
python check-navigation.py /path/to/previous/out out
python check-compare.py /path/to/v19.3-root out --root
```

Son komut ana harita derlemesi içindir. Önizleme derlemesinde --root seçeneğini kaldırın. Harita testleri Playwright, check-navigation.py ayrıca Pillow gerektirir.

## Publication candidate · V20.11

The production source lives on v20-next until the Pages source is switched to GitHub Actions. The static export remains the live copy until a tested migration. The frozen [archive](https://github.com/Sicilyali/anadolu-zaman-atlasi/tree/archive) holds v19-preview/ and v20-preview/v19.3/. The deployment job copies them from a pinned revision. Removing these directories from the current source tree does not remove the objects from previous Git history.

- Build with `npm ci` and `npm run build`. The prebuild step already runs prepare.mjs. Configure the Pages prefix with ATLAS_PATH and the comparison archive with ATLAS_ARCHIVE. No private keys are required.
- Run `node check-budget.mjs out`, `node check-data.mjs out`, `python check-publish.py` and `python check-coast.py` from web. Install Playwright Chromium first. If needed set CHROME to the browser executable. The cold opening model budgets the selected AVIF shading, three map tiles and a possible navigation worker, with a 670,000-byte gzip limit. It excludes protocol overhead and post-load cache work. WebP and JPEG remain fallback formats. Use `?quality=original` to request the previous JPEG. Height, water and band samples are lossless.
- The default 1453 opening needs the 1453 political record in startpa20.bin. It already avoids opening20.bin, base.bin and world.bin in the browser. Other dates, full political comparisons and movement outside the initial area can trigger additional downloads.
- Published pages use separate canonical routes for Turkish and English. The Pages project can serve its own sitemap.xml. Only an origin-level robots.txt controls requests for the entire host.
- The worker keys caches by scope and release digest. It installs the two entry pages and critical JS. Optional assets are cached on demand. Stored documents use separate TR and EN keys. Arbitrary map coordinates are omitted. The browser can evict stored assets. Offline coverage is limited to previously visited areas.
- The software and rendered site are different artifacts. The CI job builds the source and publishes a Pages artifact only from main after the checks pass. Performance limits are monitored as warnings because emulated graphics vary between runners. SEO, data, packaging and browser assertions are blocking. After checks, a push to release/v20.11 can publish the versioned map ZIP and the press kit if the release does not exist.
- Run `python press.py` after building to regenerate the cover, social card, phone capture and two desktop views. Rebuild to include them in the export. GitHub's repository social preview is a separate repository setting. The PNG, WebP and JPEG here are rendered from atlas data.
