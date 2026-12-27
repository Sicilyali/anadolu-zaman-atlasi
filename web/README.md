# Anadolu Zaman Atlası V20

[Harita](https://sicilyali.github.io/anadolu-zaman-atlasi/v20-preview/?lang=tr&lab=1&y=1453&style=A) · [Hız karşılaştırması](https://sicilyali.github.io/anadolu-zaman-atlasi/v20-preview/compare/)

V20, Next.js Pages Router ve TypeScript ile statik olarak derlenir. Harita ekranı derleme sırasında kök dizindeki index.html içinden iki stil bloğunu ve arayüzü alır. Harita üzerindeki etkileşimler mevcut Three.js modüllerinde kalır. Harita rotasında Next.js istemci çalışma zamanı kapalıdır. Karşılaştırma sayfası React kullanır.

## Derleme

Node 24 ile web dizininde çalıştırın.

```sh
npm ci
ATLAS_PATH=/anadolu-zaman-atlasi/v20-preview npm run build
```

Derlenen web/out içeriğinin tamamı yalnızca v20-preview/ altına yerleştirilir. Kök dizindeki .nojekyll korunmalıdır. Kaynak verilerin, stillerin ve çalışan modüllerin kopyası her derlemede prepare.mjs tarafından yerel public dizinine taşınır. Yeni modül ve katman eklerken kopya listesini kontrol edin. Uygulama statik çıktıyı hedefler. Kök index.html doğrudan açılırsa önceki sürüm çalışır.

## Test

Karşılaştırma ekranı aynı kök alan adında /anadolu-zaman-atlasi/ ile derleme sırasında belirlenen önizleme yolunu kullanır. Tarayıcı iki sürümü tam ekran boyutundaki görünmez çerçevede sırayla üçer kez açar. Başlangıç anı çerçevenin yüklenmeye başlamasıdır. Bitiş, sayfa yüklenip #state kaybolduktan iki animasyon karesi sonrasıdır. Bu yaklaşık süre ekran donanımında piksel gösterim zamanını ölçmez. Sekme değişimi ve pencere boyutu değişimi testi durdurur. Sonuçlar gönderilmez. Bağlantı ve önbellek paylaşımı, cihazdaki yük ve arka plan işlemleri sonuçları etkileyebilir. Karşılaştırma sayfası soğuk başlangıç testi değildir.

V19.3 ve V20 farklı kapsamlarla çalışan ayrı servis çalışanları kullanır. V20 önbelleğini yenilemek için prepare.mjs içindeki önizleme sürümünü artırın. Next yükseltildiğinde harita rotasındaki unstable_runtimeJS ayarının hâlâ geçerli olduğunu ve çıktıda yalnızca iki atlas modülünün yüklendiğini kontrol edin.
