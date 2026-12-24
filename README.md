# Kozlu Taksi

Zonguldak'ın Kozlu ilçesinde geçen taksi oyunu. Sarı Şahin'le çağrı al, müşteriyi yokuşun başından alıp gideceği yere bırak. Sokaklar, binalar ve eğimler gerçek harita verisinden; geri kalan her şey (modeller, dokular, sesler, ışık) kodla üretiliyor.

**Oynamak için:** [`index.html`](index.html) dosyasını indirip tarayıcıda aç. İnternet gerekmez, WebGL2 destekleyen güncel bir masaüstü tarayıcı yeter.

| Tuş | İş | Tuş | İş |
|---|---|---|---|
| W A S D / ok | sür | C | kamera |
| Boşluk | el freni | V | arkaya bak |
| Shift | patinaj | M | harita |
| E / X | çağrıyı al / reddet | R | yola dön |
| H | korna | T | saati ilerlet |
| P | duraklat | Y / N | yağmur / ses |

## Geliştirme

Python 3 yeterli; Node varsa sözdizimi de denetlenir.

```bash
python3 derle.py
```

`src/` ve `data.json` dosyalarını tek `index.html` yapar. Yerelde açmak için `python3 -m http.server 8767`, ardından <http://localhost:8767>.

Kodun yapısı, kurallar, testler ve yapılacaklar [`AGENTS.md`](AGENTS.md) içinde. Eski sürümler git etiketlerinde: `v3`, `v4.1`, `v4.2`, `v4.3`.

## Lisans

Kod [MIT](LICENSE). Harita verisi ayrı: © OpenStreetMap katkıcıları (ODbL), Microsoft, Overture Maps, Copernicus. Ayrıntılar: [`VERI-LISANSI.md`](VERI-LISANSI.md).
