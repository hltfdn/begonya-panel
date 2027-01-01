// İlaç listesi: barkod ya da adla arama ve SGK ödeme listesi (EK-4/A) kontrolü. Veri: ilac-liste.js
const Ilac = (() => {
  const V = typeof IlacVeri !== 'undefined' ? IlacVeri : typeof require !== 'undefined' ? require('./ilac-liste') : null, RENK = { K: 'Kırmızı', Y: 'Yeşil', T: 'Turuncu', M: 'Mor', D: 'Özel' };
  const duz = s => String(s).replace(/İ/g, 'i').toLocaleLowerCase('tr').replace(/[ıçğöşü]/g, c => ({ ı: 'i', ç: 'c', ğ: 'g', ö: 'o', ş: 's', ü: 'u' })[c]).replace(/[-_]+/g, ' ');
  let L, B; const yukle = () => { if (L || !V) return; B = new Map(); L = V.satir.split('\n').map(s => { const [barkod, ad, e, ic, renk, d, eski] = s.split('|'), i = { barkod, ad, etken: V.etken[e] || '', ic: +ic || null, renk: RENK[renk] || '', durum: (d || '-')[0], gun: (d || '').slice(1), ara: duz(ad + ' ' + (V.etken[e] || '')) }; B.set(barkod, i); for (const q of (eski || '').split(' ')) if (q && !B.has(q)) B.set(q, i); return i; }); };
  const bul = b => { yukle(); return B?.get(String(b || '').replace(/\D/g, '')) || null; };
  const ara = (s, n = 8) => { yukle(); const q = duz(s).trim(); if (!L || q.length < 3) return []; if (/^\d{13}$/.test(q)) return [bul(q)].filter(Boolean); if (/^\d{5,}$/.test(q)) return L.filter(i => i.barkod.startsWith(q) || i.barkod.endsWith(q)).slice(0, n); const k = q.split(/\s+/); return L.filter(i => k.every(x => i.ara.includes(x))).sort((a, b) => duz(b.ad).startsWith(k[0]) - duz(a.ad).startsWith(k[0]) || (a.durum === '-') - (b.durum === '-')).slice(0, n); };
  // Adda tek bir mg yazıyorsa onu verir; birleşim ilaçlarında boş bırakır
  const mg = i => { const l = [...i.ad.matchAll(/(\d+(?:[.,]\d+)?)\s*MG\b/gi)].map(m => +m[1].replace(',', '.')); return l.length === 1 && !i.etken.includes('+') && !/\/\s*\d*\s*ML|\d\s*[/+]\s*\d/i.test(i.ad) ? l[0] : null; };
  // SGK listesinde mi? { d: durum, n: neden, c: ne yapmalı }
  const odeme = (b, tarih) => {
    const i = bul(b); if (!V) return null; const g = x => x.split('-').reverse().join('.'), son = g(V.gun);
    if (!i) return { d: 'elle', n: 'Barkod ilaç listesinde bulunamadı.', c: 'Barkodu kontrol edin.' };
    if ((Date.parse(tarih) - Date.parse(V.gun)) / 864e5 > 60) return { d: 'elle', n: 'İlaç listesi eski: ' + son + '.', c: 'Listeyi yenileyin ya da Medula’ya bakın.' };
    if (tarih < '2026-12-19') return { d: 'elle', n: 'Elimizdeki SGK listesi bu reçeteden yeni.', c: 'O günkü ödeme durumuna bakın.' };
    if (i.durum === '-') return { d: 'hata', n: 'SGK ödeme listesinde yok.', c: 'Liste tarihi ' + son + '. Medula’da doğrulayın.' };
    if (i.durum === 'P') return tarih >= i.gun ? { d: 'hata', n: 'SGK listesinde pasif, ' + g(i.gun) + ' gününden beri.', c: 'Eşdeğerine bakın.' } : { d: 'elle', n: g(i.gun) + ' günü pasife alınmış.', c: 'Reçete günündeki durumuna bakın.' };
    if (i.durum === 'E' && tarih < '2027-01-09') return { d: 'elle', n: 'SGK listesine Ocak başında ekleniyor.', c: 'Ödemenin başladığı günü Medula’da görün.' };
    if (i.gun && tarih < i.gun) return { d: 'elle', n: 'Listede ' + g(i.gun) + ' gününden beri açık.', c: 'Reçete bu tarihten önce.' };
    if (i.renk) return { d: 'elle', n: i.renk + ' reçeteye yazılır.', c: 'Reçetenin türünü kontrol edin.' };
    return { d: 'temiz', n: 'SGK listesinde, ' + son + '.', c: '' };
  };
  return { ara, bul, mg, odeme, get gun() { return V?.gun; }, get sayi() { yukle(); return L?.length || 0; }, get hepsi() { yukle(); return L || []; } };
})();
if (typeof module !== 'undefined') module.exports = Ilac;
