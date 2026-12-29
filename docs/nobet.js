window.BegonyaNobet=(()=>{const module={};
// Bursa Eczacı Odası sayfasından Mudanya ve Güzelyalı nöbetçi eczaneleri. Program ve GitHub Actions aynı kodu kullanır.
const SITE = 'https://www.beo.org.tr/nobetci-eczaneler', VERI = 'https://raw.githubusercontent.com/hltfdn/begonya-panel/veri/nobet.json';
const ILCE = { 'MUDANYA - GÜZELYALI': 'Güzelyalı', 'MUDANYA': 'Mudanya' };
const today = (k = 0, now = Date.now()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(now + k * 864e5);
const ent = { amp: '&', quot: '"', '#39': "'", '#039': "'", lt: '<', gt: '>', nbsp: ' ' };
const text = (s, n = 200) => String(s || '').replace(/<[^>]+>/g, ' ').replace(/&(\w+|#\d+);/g, (m, k) => ent[k] ?? ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const iso = (d, t) => d.split('.').reverse().join('-') + 'T' + t;

function parse(html, date) {
  if (!new RegExp('name="tarih1"[^>]*value="' + date + '"').test(html)) throw new Error('Nöbet sayfası beklenen biçimde değil.');
  const out = [];
  for (const [, ad, ilce, r] of html.matchAll(/<h4 class="red"><strong>(.*?)<\/strong>\s*-\s*(.*?)<\/h4>([\s\S]*?)nöbetçidir/g)) {
    const i = ILCE[text(ilce)], z = r.match(/(\d\d\.\d\d\.\d{4}) (\d\d:\d\d) \/ (\d\d\.\d\d\.\d{4}) (\d\d:\d\d)/); if (!i || !z) continue;
    out.push({ ad: text(ad, 80), ilce: i, adres: text((r.match(/fa-home[^>]*><\/i>([\s\S]*?)<i class='fa fa-phone/) || [])[1]), tel: text((r.match(/href="tel:[^"]*">([\s\S]*?)<\/a>/) || [])[1], 60),
      harita: (r.match(/https:\/\/www\.google\.com\/maps\?q=[\d.]+,[\d.]+/) || [''])[0], bas: iso(z[1], z[2]), bit: iso(z[3], z[4]) });
  }
  if (!out.length && !/<h4 class="red">/.test(html)) throw new Error('Nöbet listesi boş geldi.');
  return out.sort((a, b) => a.ilce.localeCompare(b.ilce, 'tr'));
}
// Dün (sabaha kadar süren nöbet için) ile sonraki 7 gün.
async function collect(fetcher) {
  const gunler = {};
  for (let k = -1; k <= 7; k++) {
    const d = today(k), r = await fetcher(SITE, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ tarih1: d, ilce: '', gnr: 'NÖBET GÖSTER' }).toString(), signal: AbortSignal.timeout(25000) });
    if (!r.ok) throw new Error('Oda sitesi yanıt vermedi (' + r.status + ').'); gunler[d] = parse(await r.text(), d);
  }
  return { alindi: new Date().toISOString(), gunler };
}
// Dışarıdan veya diskten gelen veriyi doğrular.
function clean(x) {
  if (!x || !x.gunler || isNaN(Date.parse(x.alindi))) return null; const gunler = {};
  for (const [d, l] of Object.entries(x.gunler).slice(0, 20)) if (/^\d{4}-\d\d-\d\d$/.test(d) && Array.isArray(l)) gunler[d] = l.slice(0, 10).filter(e => e && [e.bas, e.bit].every(t => /^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(t))).map(e => ({
    ad: text(e.ad, 80), ilce: text(e.ilce, 30), adres: text(e.adres), tel: text(e.tel, 60), harita: /^https:\/\/www\.google\.com\/maps\?q=[\d.]+,[\d.]+$/.test(e.harita) ? e.harita : '', bas: e.bas, bit: e.bit }));
  return Object.keys(gunler).length ? { alindi: x.alindi, gunler } : null;
}
// disk: { read, write }; direct: siteden doğrudan okuma (telefonda yok). Siteye ulaşılamazsa GitHub'daki kopya, o da yoksa son liste kullanılır.
function create({ read, write, fetcher, direct }) {
  let d = null, tried = 0, run = null; try { d = clean(read()); } catch {}
  const fresh = () => d && d.gunler[today(6)] && Date.now() - Date.parse(d.alindi) < 3 * 3600e3;
  const pull = async () => {
    for (const f of [direct && (() => collect(fetcher)), async () => { const r = await fetcher(VERI + '?t=' + Math.floor(Date.now() / 6e5), { cache: 'no-store', signal: AbortSignal.timeout(20000) }); if (!r.ok) throw new Error('Veri yok'); return r.json(); }]) {
      if (!f) continue; try { const n = clean(await f()); if (n && (!d || n.alindi > d.alindi)) { d = n; try { write(d); } catch {} } if (n) return; } catch (e) { console.warn('nöbet:', e.message); }
    }
  };
  return async () => { if (!fresh() && Date.now() - tried > 10 * 60e3) { tried = Date.now(); run = pull().finally(() => { run = null; }); } if (run) await run; return { duty: d }; };
}
module.exports = { create, collect, clean, parse, today };

return module.exports})();
