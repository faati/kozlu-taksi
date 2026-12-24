# Kozlu Taksi: üzerinde çalışan modeller için rehber

Proje sahibiyle Türkçe konuş. Yorumlar, commit mesajları ve oyun metinleri Türkçe.

## Değişmez kurallar

1. **Tek, çevrimdışı HTML dosyası.** Dış kütüphane, resim, ses, font ya da ağ isteği yok; her şey kodla üretilir. `derle.py` dış adres bulursa durur.
2. **Sürüş dinamiklerine dokunma** (`src/3game.js`, `stepCar` ve çarpışma). Driver tarzı his beğenildi. Değişiklik ancak açıkça istenirse.
3. **Önce gerçekçilik.** Oynayan kendini Kozlu'da hissetmeli. Gerekirse ışıklandırmadan kısılır, bina ve çevreden kısılmaz. Akıcılık bozulmamalı.
4. **Öncelikli yerler:** A. Kutay Sokak, sahil, Kozlu çarşı, Fatih Sitesi.
5. **Menüdeki veri kaynakları satırı kalır** (lisans gereği).
6. Sokak ya da uydu görüntüsü repoya ve oyuna kopyalanmaz.
7. Bilmediğin cephe, renk ya da dükkân adını gerçekmiş gibi sunma; tahmin olduğunu yaz.

## Çalışma düzeni

- `main` korumalı ve her zaman oynanabilir. Her iş ayrı dalda, sonra PR. `derleme` kontrolü geçmeden birleşmez. Birleştirme kararı proje sahibinin; kendi PR'ını onun onayı olmadan birleştirme.
- `main`e giren `index.html` kendiliğinden <https://faati.github.io/kozlu-taksi/> adresinde yayına girer.
- `index.html` ve `data.json` üretilen dosyalardır, elle düzenleme. Çakışırsa önce `src/` birleştirilir, sonra yeniden derlenir.
- İki model aynı `src` dosyasında aynı anda çalışmasın; satırlar uzun olduğu için çakışmalar zor çözülür.
- PR'da neyin değiştiğini, hangi testlerin koştuğunu ve neyin tahmini kaldığını yaz.

## Derleme

```bash
python3 derle.py            # src/ + data.json -> index.html
python3 derle.py --kontrol  # CI'nin yaptığı denetim
```

Çarşı ve sahil binaları `plan/` içinden üretilir:

```bash
pip install -r plan/requirements.txt
python3 plan/carsi.py       # "sorun 0" değilse hiçbir dosyayı değiştirmez
python3 derle.py
```

- Girdi `plan/temel.json`; bina listeleri `plan/carsi_plan.py` ve `plan/sahil_plan.py`.
- `src/1carsi.js` içindeki `//@@LIST` ile `//@@END` arası bu komutla yazılır, elle düzenleme.
- `data.json` da bu adımda yeniden yazılır; veri değişikliğini `plan/` içinde yap.

`harita/` ham harita verisini `plan/temel.json` dosyasına çevirir. Günlük işte gerekmez. `bake2.py` 2-3 dakika sürer ve bugünkü `plan/temel.json` ile birebir aynı sonucu verir:

```bash
pip install -r harita/requirements.txt
cd harita && python3 bake2.py   # çıktı: harita/data.json
```

`roofs.py` ve `roofs2.py` arşivdir; uydu mozaiği repoda olmadığı için çalışmaz, çıktıları `harita/geo/` içinde hazır. `.pkl` dosyalarını yalnızca bu repodan geldiğinden eminsen aç.

## Kod haritası (`src/`, birleşme sırasıyla)

| Dosya | İçerik |
|---|---|
| `head.html` | Sayfa, HUD, menü, veri yeri (`/*DATA*/`) |
| `1world.js` | Arazi, yollar, binalar, çatılar, tabela atlası |
| `1style.js` | Elle tanımlı bina üslupları (`STY`), eklenen (`ADDB`) ve silinen (`DELB`) binalar |
| `1sahil.js` | Yürüyüş yolu, park, dolmuş durakları, köprü anıtı, A. Kutay Sokak |
| `1city.js` | Dere, köprüler, liman, TTK, elektrik telleri; şehir kurulumu |
| `1carsi.js` | Çarşı binaları (üretilen liste) ve ayrıntıları |
| `1yali.js` | Refüj, üst geçit, duvarlar, dere kenarı, trafik parkı |
| `1liman.js` | Liman binası, otogar, Terminal Kafe ve Taksi, D010 göbeğindeki madenci |
| `1duzen.js` | Yolu boşaltan son geçiş (`mkDuzen`: direk, eşya, park, ağaç), kaldırımda yürünebilir yer (`yaka`), müşteri bekleme yeri |
| `2gl.js` | WebGL2 gölgelendiriciler ve çizim |
| `2model.js` | Araç, ağaç ve direk modelleri |
| `3game.js` | Sürüş, trafik, çarpışma, yayalar |
| `4job.js` | Çağrılar, müşteriler, ücret |
| `5main.js` | Döngü, girişler, HUD, ses, `window.KT` test arayüzü |

- Eksenler: x doğu, z güney, y yukarı, metre. Başlangıç noktası enlem 41.4375, boylam 31.7485. 1° boylam = 83461 m, 1° enlem = 111130 m.
- Renkler shader'da 2.2 kuvvetine alınır; kırmızıları soluk ver, yoksa neon görünür.
- Çizim parçaları `chunk(0|1|2,x,z)`: zemin, bina, ayrıntı.
- Tabela atlası 512 etiket alır, **505'i dolu**. Fazlası eskilerin üstüne yazılır. Çok tabela ekleyeceksen önce atlası büyüt.
- `S.nw` tek başına genel pencere dokusunu her cephede kaldırmaz; `1liman.js` içindeki `clad()` cepheyi örter.
- **Yolda hiçbir şey durmaz.** Asfaltın içi `asf(x,z,y)` ile ölçülür (artı: yolda). Yalnızca en yakın yola bakma; komşu yol, yolun kendi virajı ve üstten geçen yol (`ustYol`) da sayılır. Yayalar yola inmez.
- Rastgele dizi (`rnd()`) sırayla tüketilir; araya yeni `rnd()` çağrısı eklemek bütün haritadaki ağaç ve araçları değiştirir.
- Taksi: ölçüler `2model.js` içindeki `SPEC.taxi`, süsler `taxiX`, jant `wheelTaxi`. Öne ya da arkaya bakan yuvarlak parçada `lat(..., 'z', ...)` kullan; dönüşüm fonksiyonu normalleri çevirmez, parça ters ışıklanır.
- Yeni bina ya da duvardan sonra `walls()` ve `scan()` testlerini koş.

## Tarayıcı testi

Repo kökünden sunucuyu aç (`python3 -m http.server 8767`), oyunu <http://localhost:8767/#denet> adresiyle aç, konsolda:

```js
(0,eval)(await (await fetch('/araclar/test.js')).text()); await hepsi()
```

`gecti: true` beklenir. İki "basamak" bilinen bir durumdur. Tek tek yardımcılar:

- `duragan()` ve `await hareketli()`: yoldaki direk, eşya, araç, yaya gibi mantık hatalarını koordinatıyla listeler (`mantik.js`).
- `duragan2()`: havada ya da suda duran nesne, ters şerit, ters yöne rota, önü kapalı tabela, iç içe bina. Sarmaşıklar, refüj ağaçları ve geniş blok üstüne oturan kuleler listede görünür, hata değildir.
- `yayaKacis()`: taksiyi yayaların üstüne sürer; kimsenin içinden geçmemeli, kimse duvara girmemeli.
- `await trafik(sn)`: iç içe geçen, bekleyen ve takılan araçlar ile ortalama hız. Trafiği değiştirince önce ve sonra ölç; iç içe geçmeyi önlemek kolayca kilitlenme yaratır.
- `sheet([[x,z,pusula,eğim,saat], …], sütun)`: birden çok bakışı tek ekranda gösterir; `unsheet()` kapatır.
- `play(x,z,sn)`: gerçek döngüyle hız ölçer. Önce ve sonra sürümünü aynı pencerede art arda ölç, mutlak değere güvenme.
- `drive([yol no])`, `heat(sn)`: yol geçişi ve otomatik sürücü. `heat` önce koşmalı.

Testler geçse de değiştirdiğin yere gündüz ve gece gözle bak.

## Bilinen durum (v4.3)

- Proje sahibi v4.2 ve v4.3'ü henüz değerlendirmedi.
- **Tahmini:** liman binasının cepheleri (yalnızca havadan görüldü), bazı dükkân adları, tek yönden görülen binaların diğer yüzleri, "Çerez - Şekerleme", "Bilet Satış" ve yön levhası yazıları.
- **Hız:** 24 Aralık 2026'da test panelinde v4.2 ve v4.3 her çözünürlükte 30 karede kaldı, oysa bir kare yaklaşık 13 ms sürüyordu. Nedeni bulunamadı; gerçek tarayıcıda ölçülmeli.
- Trafikte iki araç seyrek de olsa bir dakikaya kadar birbirini bekleyebiliyor (`trafik()` çıktısında `enUzunBekleme`).
- Yol 130'da (354, 396) yakınındaki tepe sert.
