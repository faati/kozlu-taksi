#!/usr/bin/env python3
"""src/ + data.json -> index.html (tek dosya).

python3 derle.py            derler ve denetler
python3 derle.py --kontrol  dosya yazmaz; index.html kaynakla aynı mı diye bakar
"""
import re, shutil, subprocess, sys, tempfile
from pathlib import Path

KOK = Path(__file__).resolve().parent
# Sıra önemli: dosyalar tek <script> içinde bu sırayla birleşir. Yeni modülü buraya ekle.
SIRA = ['1world.js', '1style.js', '1sahil.js', '1city.js', '1carsi.js', '1yali.js', '1liman.js', '1duzen.js',
        '2gl.js', '2model.js', '3game.js', '4job.js', '5main.js']
IZINLI = {'https://www.openstreetmap.org/copyright'}


def oku(p):
    return p.read_text(encoding='utf-8')


def main():
    dosyalar = [KOK / 'src' / f for f in SIRA if (KOK / 'src' / f).exists()]
    fazla = {p.name for p in (KOK / 'src').glob('*.js')} - set(SIRA)
    if fazla:
        sys.exit(f'HATA: SIRA listesinde olmayan modül: {sorted(fazla)}')
    veri = oku(KOK / 'data.json').replace('</', '<\\/')
    js = ''.join(oku(p) for p in dosyalar)
    html = oku(KOK / 'src' / 'head.html').replace('/*DATA*/', veri) + js

    dis = set(re.findall(r'https?://[^"\'<> )]*', html)) - IZINLI
    if dis:
        sys.exit(f'HATA: oyun çevrimdışı tek dosya olmalı, dış adres bulundu: {sorted(dis)}')
    if shutil.which('node'):
        with tempfile.TemporaryDirectory() as t:
            f = Path(t) / 'chk.js'
            f.write_text(re.sub(r'</script>.*', '', js, flags=re.S), encoding='utf-8')
            r = subprocess.run(['node', '--check', str(f)], capture_output=True, text=True)
        if r.returncode:
            sys.exit('HATA: JavaScript sözdizimi\n' + r.stderr[:1500])
    else:
        print('uyarı: node yok, sözdizimi denetlenmedi')

    cikti = KOK / 'index.html'
    if '--kontrol' in sys.argv:
        if oku(cikti) != html:
            sys.exit('HATA: index.html kaynakla aynı değil; python3 derle.py çalıştırıp commit et')
        print('index.html kaynakla aynı')
    else:
        with open(cikti, 'w', encoding='utf-8', newline='\n') as f:
            f.write(html)
    print(len(html) // 1024, 'KB')


if __name__ == '__main__':
    main()
