"""SGK ve TİTCK Excel'lerini tek ara dosyaya çevirir.
python3 ilac-oku.py ara.json <listenin son günü> ruhsatli.xlsx skrs.xlsx ek4a.xlsx [ek4a-duyuru.xlsx=yürürlük ...]
Sonra: node ilac-yap.js ara.json
Kaynak: titck.gov.tr/dinamikmodul/85 (ruhsatlı), /43 (e-reçete), sgk.gov.tr duyuruları (EK-4/A)."""
import sys, re, json, warnings, datetime, openpyxl
warnings.simplefilter('ignore')
def t(c): return re.sub(r'\s+', ' ', str(c).replace('\xa0', ' ')).strip() if c is not None else ''
def kucuk(s): return s.replace('İ', 'i').replace('I', 'i').replace('ı', 'i').lower()
def son(c):
    if isinstance(c, datetime.datetime): return c.strftime('%Y-%m-%d')
    return max((f'{y}-{int(a):02d}-{int(g):02d}' for g, a, y in re.findall(r'(\d{1,2})\.(\d{1,2})\.(\d{4})', t(c))), default=t(c)[:10] if re.match(r'\d{4}-', t(c)) else '')
def sayfa(f):
    for s in openpyxl.load_workbook(f, read_only=True): yield s.title, list(s.iter_rows(values_only=True))
def tablo(r):
    for n, x in enumerate(r[:6]):
        h = [kucuk(t(c)) for c in x]
        if any('barkod' in c for c in h): return h, r[n + 1:]
    return None, []
def sut(h, *ad): return next(i for a in ad for i, c in enumerate(h) if c.startswith(kucuk(a)))
cikti, gun, ruhsat, skrs, ek, *ekler = sys.argv[1:]
R, S, E = {}, {}, {}
for ad, r in sayfa(ruhsat):
    h, d = tablo(r)
    if h and 'RUHSATLI' in ad:
        b, a, e, k = sut(h, 'barkod'), sut(h, 'ürün adı'), sut(h, 'etkin'), sut(h, 'atc')
        for x in d:
            if re.fullmatch(r'\d{13}', t(x[b])): R[t(x[b])] = [t(x[a]), t(x[e]), t(x[k])]
for ad, r in sayfa(skrs):
    if not ad.startswith(('AKTİF', 'PASİF Ü')): continue
    h, d = tablo(r)
    for x in d:
        if re.fullmatch(r'\d{13}', t(x[1])) and not (ad.startswith('PASİF') and t(x[1]) in S): S[t(x[1])] = [t(x[0]), t(x[2]), t(x[3]), t(x[5]), ad[0]]
def ek4a(f, gun=None):
    for ad, r in sayfa(f):
        h, d = tablo(r)
        if not h or '4H' in ad or 'kamu no' not in h[0]: continue
        b, a, g, ak, ps = sut(h, 'güncel barkod'), sut(h, 'ilaç adı', 'ilacın adı'), sut(h, 'listeye giriş'), sut(h, 'aktiflenme'), sut(h, 'pasiflenme')
        es = [i for i, c in enumerate(h) if c.startswith('eski barkod')]
        for x in d:
            k = t(x[b])
            if not re.fullmatch(r'\d{13}', k): continue
            yeni = gun and 'EKLENEN' in ad
            E[k] = [t(x[a]), gun if yeni else son(x[g]), son(x[ak]), son(x[ps]), [q for i in es for q in re.findall(r'\d{13}', t(x[i]))], 1 if yeni else 0]
ek4a(ek)
for f in ekler: ek4a(*f.split('='))
json.dump({'gun': gun, 'R': R, 'S': S, 'E': E}, open(cikti, 'w'), ensure_ascii=False)
print(len(R), 'ruhsatlı,', len(S), 'e-reçete,', len(E), 'EK-4/A')
