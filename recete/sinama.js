// node recete/sinama.js
const K = require('./kurallar'), O = require('./ornek'), assert = require('assert'); let kacan = [], fazla = [];
for (const r of [...O.LISTE, ...O.YENI]) { const s = K.kontrol(r); console.log(r.no, s.durum.padEnd(5), 'doğrusu', r.gercek.padEnd(5), s.ilac.flatMap(x => x.sonuc.filter(y => y.durum !== 'temiz').map(y => y.ad + ': ' + y.neden)).join(' | '));
  if (r.gercek === 'hata' && s.durum === 'temiz') kacan.push(r.no); if (r.gercek === 'temiz' && s.durum === 'hata') fazla.push(r.no); }
assert.deepEqual(kacan, ['3ORN21Z'], 'bilerek kaçırılan tek örnek'); assert.deepEqual(fazla, []);
// Bilgi eksikse asla temiz dememeli
const a = structuredClone(O.LISTE[0]); assert.equal(K.kontrol(a).durum, 'temiz');
for (const boz of [x => x.rapor = null, x => x.ilac[0].onceki = null, x => x.rapor.doz = {}, x => x.ilac[0].grup = 'bilinmeyen', x => x.ilac = [], x => x.rapor.metin = null]) { const b = structuredClone(a); boz(b); assert.notEqual(K.kontrol(b).durum, 'temiz', String(boz)); }
for (const k of K.KONTROL) assert.notEqual(K.kontrol(a, { [k.id]: true }).durum, 'temiz');
const sinir = structuredClone(a); sinir.rapor.bit = sinir.tarih; assert.equal(K.kontrol(sinir).durum, 'temiz'); sinir.rapor.bit = K.ekle(sinir.tarih, -1); assert.equal(K.kontrol(sinir).durum, 'hata');
for (const y of O.YAS) for (const s of O.SIKAYET) { const t = O.takviye(new Set([s, 'Gebelik veya emzirme']), y); assert.equal(t.e.length, 0); }
// PDF yazısından alan okuma
const R = require('./rapor-oku'), y = R.oku(`SAĞLIK KURULU RAPORU
T.C. Kimlik No: 12345678901
Hasta Adı Soyadı: ÖRNEK KİŞİ
Rapor Başlangıç Tarihi: 04.05.2026 Rapor Bitiş Tarihi: 03.05.2027
Tanı: I48.9 Atriyal fibrilasyon
Etkin Madde: APİKSABAN 5 MG Günde 2 x 1,0
Açıklama: Nonvalvüler AF, B12 normal.
INR hedefte değil. 12345678901
Hekim Adı: ÖRNEK HEKİM`, O.ILAC);
assert.deepEqual([y.bas, y.bit, y.kurul, y.ilk, y.tani, y.ilac, y.doz], ['2026-05-04', '2027-05-03', '1', '', 'I48.9', 'apix', '2']);
assert.match(y.metin, /^Nonvalvüler.*INR hedefte/); assert.doesNotMatch(JSON.stringify(y), /12345678901|ÖRNEK/);
const z = R.oku('Rapor tarihi 31.02.2026\nRAMIPRIL 5 mg ve METFORMIN 1000 mg', O.ILAC); assert.equal(z.bas, ''); assert.equal(z.ilac, ''); assert.equal(z.ilaclar.length, 2); assert.equal(z.doz, ''); assert.equal(z.kurul, '');
const s2 = R.oku('Uzman Hekim Raporu\nRapor Tarihi: 10.01.2026\nRapor Süresi: 2 yıl\nRAMIPRIL 1 x 1', O.ILAC); assert.deepEqual([s2.bit, s2.kurul, s2.doz], ['2028-01-09', '0', '1']);
console.log('Tamam');
