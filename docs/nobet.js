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
const pazartesi = d => (new Date(d + 'T12:00:00Z').getUTCDay() + 6) % 7;
// Kısa liste: dün (sabaha kadar süren nöbet için) ile sonraki 7 gün. Uzun liste: geçen haftanın pazartesisinden başlayarak 5 hafta.
async function collect(fetcher, uzun) {
  const gunler = {}, ay = {}, ilk = uzun ? -pazartesi(today()) - 7 : -1, son = uzun ? ilk + 34 : 7;
  // Aylık çizelge için bu ayın başından gelecek ayın sonuna kadar olan diğer günler ayrı tutulur (eski sürümler yalnızca "gunler"i okur).
  const [yy, mm, gg] = today().split('-').map(Number), ayIlk = uzun ? 1 - gg : ilk, ayGun = m => new Date(Date.UTC(yy, m, 0)).getUTCDate(), aySon = uzun ? ayGun(mm) - gg + ayGun(mm + 1) : son;
  for (let k = Math.min(ilk, ayIlk); k <= Math.max(son, aySon); k++) try {
    const d = today(k), r = await fetcher(SITE, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ tarih1: d, ilce: '', gnr: 'NÖBET GÖSTER' }).toString(), signal: AbortSignal.timeout(25000) });
    if (!r.ok) throw new Error('Oda sitesi yanıt vermedi (' + r.status + ').'); (k >= ilk && k <= son ? gunler : ay)[d] = parse(await r.text(), d);
  } catch (e) { if (k >= -1 && k <= 7) throw e; }
  return { alindi: new Date().toISOString(), gunler, ...(uzun ? { ay } : {}) };
}
// Dışarıdan veya diskten gelen veriyi doğrular.
function clean(x) {
  if (!x || !x.gunler || isNaN(Date.parse(x.alindi))) return null; const gunler = {};
  for (const [d, l] of Object.entries({ ...(x.ay && typeof x.ay === 'object' ? x.ay : {}), ...x.gunler }).sort((a, b) => a[0] < b[0] ? -1 : 1).slice(-80)) if (/^\d{4}-\d\d-\d\d$/.test(d) && Array.isArray(l)) gunler[d] = l.slice(0, 10).filter(e => e && [e.bas, e.bit].every(t => /^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(t))).map(e => ({
    ad: text(e.ad, 80), ilce: text(e.ilce, 30), adres: text(e.adres), tel: text(e.tel, 60), harita: /^https:\/\/www\.google\.com\/maps\?q=[\d.]+,[\d.]+$/.test(e.harita) ? e.harita : '', bas: e.bas, bit: e.bit }));
  return Object.keys(gunler).length ? { alindi: x.alindi, gunler } : null;
}
// disk: { read, write }; direct: siteden doğrudan okuma (telefonda yok). Önce GitHub'daki 5 haftalık liste, eskiyse ya da yoksa site, o da yoksa son liste kullanılır.
function create({ read, write, fetcher, direct }) {
  let d = null, tried = 0, run = null; try { d = clean(read()); } catch {}
  const yeni = () => d && d.gunler[today(6)] && Date.now() - Date.parse(d.alindi) < 7 * 3600e3;
  // Listenin bu haftanın pazartesisini ve sonraki haftaları da içermesi gerekir; eksikse yeniden alınır.
  const fresh = () => yeni() && d.gunler[today(-pazartesi(today()))] && d.gunler[today(13)];
  // Daha yeni alınan gün eskisinin yerine geçer, diğerinde olmayan günler korunur.
  const kat = n => { const [e, y] = !d ? [n, n] : n.alindi >= d.alindi ? [d, n] : [n, d], ilk = [today(-15), today().slice(0, 8) + '00'].sort()[0]; d = clean({ alindi: y.alindi, gunler: Object.fromEntries(Object.entries({ ...e.gunler, ...y.gunler }).filter(([g]) => g > ilk).sort((a, b) => a[0] < b[0] ? -1 : 1)) }) || d; try { write(d); } catch {} };
  const pull = async () => {
    for (const f of [async () => { const r = await fetcher(VERI + '?t=' + Math.floor(Date.now() / 6e5), { cache: 'no-store', signal: AbortSignal.timeout(20000) }); if (!r.ok) throw new Error('Veri yok'); return r.json(); }, direct && (() => yeni() ? null : collect(fetcher))]) {
      if (!f) continue; try { const n = clean(await f()); if (n) kat(n); if (n && Date.now() - Date.parse(n.alindi) < 13 * 3600e3) return; } catch (e) { console.warn('nöbet:', e.message); }
    }
  };
  return async () => { if (!fresh() && Date.now() - tried > 10 * 60e3) { tried = Date.now(); run = pull().finally(() => { run = null; }); } if (run) await run; return { duty: d }; };
}
// Bizim nöbetimize 7, 3 ve 1 gün kala ve nöbet günü gösterilecek hatırlatma.
function hatirlat(d, bugun = today()) {
  for (const k of [0, 1, 3, 7]) { const g = new Date(Date.parse(bugun + 'T12:00:00Z') + k * 864e5).toISOString().slice(0, 10); if (d?.gunler?.[g]?.some(e => /^BEGONYA\b/.test(e.ad))) return { g, k, yazi: k === 0 ? 'Bugün nöbetçisiniz.' : k === 1 ? 'Yarın nöbetçisiniz.' : k + ' gün sonra nöbetçisiniz.' }; }
  return null;
}
module.exports = { hatirlat, create, collect, clean, parse, today };

return module.exports})();
