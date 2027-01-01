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
console.log('Tamam');
