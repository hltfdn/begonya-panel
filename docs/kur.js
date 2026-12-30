window.BegonyaKur=(()=>{const module={};
// Döviz ve altın kurları. Altın: Trunçgil Finans (açık servis, dövizin de yedeği). Döviz: Dünya Katılım. Resmî kur: Merkez Bankası.
// Banka ve Merkez Bankası telefona doğrudan veri vermez; telefon GitHub'daki kopyayı okur (kur-guncelle.js).
const PIYASA = 'https://finans.truncgil.com/today.json', TCMB = 'https://www.tcmb.gov.tr/kurlar/today.xml', BANKA = 'https://dunyakatilim.com.tr/RemoteWidget/currencies-subpage?pageId=2921&parentPageId=2921', VERI = 'https://raw.githubusercontent.com/hltfdn/begonya-panel/kur/kur.json';
const ALTIN = ['gram-altin', 'gram-has-altin', 'ceyrek-altin', 'yarim-altin', 'tam-altin', 'cumhuriyet-altini', 'ata-altin', '22-ayar-bilezik', '18-ayar-altin', '14-ayar-altin', 'gumus', 'ons'], DOVIZ = ['USD', 'EUR', 'GBP', 'CHF', 'SAR', 'AED', 'CAD', 'AUD', 'CNY', 'DKK', 'SEK', 'NOK', 'JPY', 'KWD', 'RUB', 'BGN'];
const sayi = v => { const s = String(v ?? '').replace(/[^\d.,-]/g, ''); return s ? Number(s.replace(/\./g, '').replace(',', '.')) : NaN; };
const uygun = n => Number.isFinite(n) && n > 0 && n < 1e8;
// Eksik, sıfır ya da alışı satışından yüksek gelen kur gösterilmez.
function piyasa(x) {
  const z = /^(\d{4}-\d\d-\d\d) (\d\d:\d\d):\d\d$/.exec(x?.Update_Date || ''); if (!z) throw new Error('Kur listesi beklenen biçimde değil.'); const k = {};
  for (const a of [...ALTIN, ...DOVIZ]) { const v = x[a], al = sayi(v?.['Alış']), sa = sayi(v?.['Satış']), f = sayi(v?.['Değişim']); if (uygun(al) && uygun(sa) && al <= sa) k[a] = [al, sa, Number.isFinite(f) && Math.abs(f) < 100 ? f : null]; }
  if (!k.USD || !k['gram-altin']) throw new Error('Kur listesi eksik geldi.'); return { zaman: Date.parse(z[1] + 'T' + z[2] + ':00+03:00'), k };
}
function banka(html) {
  const g = /(\d\d)\.(\d\d)\.(\d{4}) (\d\d:\d\d):\d\d/.exec(html); if (!g) throw new Error('Banka sayfası beklenen biçimde değil.'); const k = {}, en = s => /^[\d.,]+$/.test(s) ? Number(s.replace(/,/g, '')) : NaN;
  for (const [, ic] of html.matchAll(/<tr>([\s\S]*?)<\/tr>/g)) { const h = [...ic.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map(m => m[1].replace(/<[^>]*>/g, ' ').trim()), kod = (/\(([A-Z]{3})\)/.exec(h[0] || '') || [])[1], al = en(h[1] || ''), sa = en(h[2] || ''), f = /^%\s*(-?\d+(?:\.\d+)?)$/.exec(h[3] || ''); if (DOVIZ.includes(kod) && uygun(al) && uygun(sa) && al <= sa) k[kod] = [al, sa, f ? Number(f[1]) : null]; }
  if (!k.USD || !k.EUR) throw new Error('Banka kuru okunamadı.'); return { zaman: Date.parse(`${g[3]}-${g[2]}-${g[1]}T${g[4]}:00+03:00`), k };
}
function tcmb(xml) {
  const g = /<Tarih_Date Tarih="(\d\d)\.(\d\d)\.(\d{4})"/.exec(xml); if (!g) throw new Error('Merkez Bankası sayfası beklenen biçimde değil.'); const k = {};
  for (const [, kod, ic] of xml.matchAll(/<Currency [^>]*CurrencyCode="([A-Z]{3})">([\s\S]*?)<\/Currency>/g)) { const al = a => Number((new RegExp('<' + a + '>([\\d.]+)</' + a + '>').exec(ic) || [])[1]), b = al('Unit') || 1, r = [al('ForexBuying') / b, al('ForexSelling') / b]; if (DOVIZ.includes(kod) && r.every(uygun)) k[kod] = r; }
  if (!k.USD) throw new Error('Merkez Bankası kuru okunamadı.'); return { gun: g[3] + '-' + g[2] + '-' + g[1], k };
}
// Diskten ya da GitHub'dan gelen veriyi doğrular.
const temizK = (o, l, n) => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([a, v]) => l.includes(a) && Array.isArray(v) && v.length === n && uygun(v[0]) && uygun(v[1])).map(([a, v]) => [a, n === 3 ? [v[0], v[1], Number.isFinite(v[2]) ? v[2] : null] : v]));
const tP = p => p && Number.isFinite(p.zaman) ? { zaman: p.zaman, k: temizK(p.k, [...ALTIN, ...DOVIZ], 3) } : null, tT = t => t && /^\d{4}-\d\d-\d\d$/.test(t.gun) ? { gun: t.gun, k: temizK(t.k, DOVIZ, 2) } : null;
function create({ read, write, fetcher, direct }) {
  let p = null, t = null, b = null, pz = 0, tz = 0, bz = 0, hata = '', is = null; try { const x = read(); p = tP(x.p); t = tT(x.t); b = tP(x.b); } catch {}
  const al = async u => { const r = await fetcher(u, { cache: 'no-store', signal: AbortSignal.timeout(15000) }); if (!r.ok) throw new Error('Kur servisi yanıt vermedi.'); return r; };
  const cek = async zorla => {
    const s = Date.now(), l = [];
    if (s - pz > (zorla ? 5e3 : 55e3)) { pz = s; l.push(al(PIYASA).then(r => r.json()).then(x => { p = piyasa(x); hata = ''; }).catch(() => { hata = 'Kurlar yenilenemedi. İnternet bağlantısını kontrol edin.'; })); }
    if (direct) {
      if (s - bz > (zorla ? 5e3 : 115e3)) { bz = s; l.push(al(BANKA).then(r => r.text()).then(x => { b = banka(x); }).catch(() => {})); }
      if (s - tz > (t ? 1800e3 : 60e3)) { tz = s; l.push(al(TCMB).then(r => r.text()).then(x => { t = tcmb(x); }).catch(() => {})); }
    } else if (s - bz > (zorla ? 5e3 : 115e3)) { bz = s; l.push(al(VERI + '?t=' + Math.floor(s / 12e4)).then(r => r.json()).then(x => { b = tP(x.b) || b; t = tT(x.t) || t; }).catch(() => {})); }
    await Promise.all(l); if (l.length) try { write({ p, t, b }); } catch {}
  };
  return async zorla => { await (is ||= cek(zorla).finally(() => { is = null; })); return { p, t, b, hata }; };
}
module.exports = { create, piyasa, tcmb, banka, ALTIN, DOVIZ, TCMB, BANKA, VERI };

return module.exports})();
