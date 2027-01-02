window.BEGONYA_SURUM="1.25.2";window.BegonyaStore=(()=>{const abs=p=>/^([a-z]:[\\/]|\\\\)/i.test(p);const require=n=>({fs:{},path:{win32:{isAbsolute:abs},isAbsolute:p=>p.startsWith('/')},crypto:self.crypto})[n],module={};
// Ayarların okunması, doğrulanması ve güvenli yazılması. Her bilgisayarın kendi dosyası vardır.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const COLORS = ['#c23f3c', '#d3753f', '#1f7a5c', '#2563a8', '#7a4fa3', '#c2681a', '#4b5563', '#b03a72'];
const BGS = ['botanik', 'begonya', 'adacayi', 'gece', 'foto'];
const id = () => crypto.randomUUID();
const str = (v, n) => typeof v === 'string' ? v.trim().slice(0, n) : '';

function safeUrl(v) {
  let s = str(v, 4000); if (!s) return null;
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(s)) s = 'https://' + s;
  try { const u = new URL(s); return (u.protocol === 'https:' || u.protocol === 'http:') && u.hostname ? u.href : null; } catch { return null; }
}
function defaults(pc) {
  const g = (name, i) => ({ id: id(), name, color: COLORS[i] });
  const depo = g('Ecza Depoları', 0), kurum = g('Resmî Kurumlar', 3), dosya = g('Excel Dosyaları', 2);
  const s = (name, url, group, note = '') => ({ id: id(), type: 'site', name, target: safeUrl(url), group: group.id, fav: false, note });
  return { version: 1, settings: { pcName: pc, theme: 'light', size: 'normal', start: 'all', bg: 'botanik', photo: '', lock: 0, pubSite: true, pubDuty: true, chrome: false }, groups: [depo, kurum, dosya],
    items: [s('BEK', 'www.bek.org.tr', depo, 'Bursa Eczacılar Kooperatifi'), s('Selçuk Ecza Deposu', 'selcukecza.com.tr', depo),
      s('SGK', 'www.sgk.gov.tr', kurum), s('TİTCK', 'www.titck.gov.tr', kurum), s('Türk Eczacıları Birliği', 'www.teb.org.tr', kurum)] };
}
// Bozuk veya dışarıdan gelen veriyi temizler; geçersizse null döner.
function clean(d, pc) {
  if (!d || typeof d !== 'object' || !Array.isArray(d.groups) || !Array.isArray(d.items)) return null;
  const seen = new Set(), uid = v => { let k = /^[\w-]{1,64}$/.test(v) && !seen.has(v) ? v : id(); seen.add(k); return k; };
  const groups = d.groups.slice(0, 200).filter(g => g && str(g.name, 60)).map(g => ({ id: uid(g.id), name: str(g.name, 60), color: /^#[0-9a-f]{6}$/i.test(g.color) ? g.color : COLORS[0] }));
  const gids = new Set(groups.map(g => g.id));
  const items = d.items.slice(0, 5000).map(x => {
    if (!x || !['site', 'file'].includes(x.type)) return null;
    const target = x.type === 'site' ? safeUrl(x.target) : (typeof x.target === 'string' && (path.win32.isAbsolute(x.target) || path.isAbsolute(x.target)) ? x.target.slice(0, 4000) : null);
    const name = str(x.name, 100); if (!target || !name) return null;
    return { id: uid(x.id), type: x.type, name, target, group: gids.has(x.group) ? x.group : '', fav: !!x.fav, note: str(x.note, 200), gizli: !!x.gizli };
  }).filter(Boolean);
  const s = d.settings || {}, one = (v, a) => a.includes(v) ? v : a[0];
  const start = ['all', 'duty', 'report', 'defter', 'recete', 'arac', 'fav', 'site', 'file'].includes(s.start) || gids.has(s.start) ? s.start : 'all';
  return { version: 1, settings: { pcName: str(s.pcName, 40) || pc, theme: one(s.theme, ['light', 'dark']), size: one(s.size, ['normal', 'small', 'large']), start,
    bg: one(s.bg, BGS), photo: /^arkaplan-\d+\.(jpe?g|png|webp)$/.test(s.photo) ? s.photo : '', lock: one(s.lock, [0, 5, 15, 30, 60]), pubSite: s.pubSite !== false, pubDuty: s.pubDuty !== false, chrome: s.chrome === true }, groups, items };
}
// Giriş yapılmadan görülebilecek kısım: yalnızca misafire açılan türler; gizli işaretlenen siteler hiç verilmez.
// Cihaz kilidi: true iken uygulama yalnızca yöneticinin bir kez giriş yaptığı cihazlarda açılır. Herkese açmak için false yapıp yayınlamak yeter.
const KILIT = true, KAPALI = 'Uygulama şu an kapalı.', KAPALIYKEN = ['status', 'login', 'logout', 'upCheck', 'upInstall', 'upRestart', 'pathOf'];
const acikVar = s => [s.pubDuty && 'duty', ...(s.pubSite ? ['site', 'fav'] : [])].filter(Boolean);
// Misafire açılan bölümün çalışması için gereken çağrılar. Listede olmayan hiçbir çağrı giriş yapmadan çalışmaz.
const df = ['defter', 'sayim', 'a-mesaj'], MISAFIR_API = { defterGet: df, defterYaz: df, defterSil: df, defterGeri: ['defter'], defterAc: ['d-site'], normUrl: ['defter'], sayimAl: ['sayim'], sayimVer: ['sayim'], sayimSil: ['sayim'], reportGet: ['report'], reportPage: ['report'], wa: df, kopyala: ['defter', 'sayim', 'arac', 'report'], resimKopyala: ['arac'], dosya: ['sayim', 'arac', 'defter'], tabloOku: ['sayim', 'd-oneri'] };
const misafirApi = (n, acik) => Object.hasOwn(MISAFIR_API, n) && MISAFIR_API[n].some(k => acik.includes(k));
const misafirKisi = acik => acik.length ? { id: 'misafir', name: 'Misafir', full: 'Misafir', admin: false, misafir: true, acik } : null;
function guest(d, acik = acikVar(d.settings)) {
  const items = d.items.filter(x => acik.includes(x.type) && !x.gizli), g = new Set(items.map(x => x.group)), { theme, size, bg } = d.settings;
  return { version: 1, settings: { pcName: '', start: 'all', theme, size, bg }, groups: d.groups.filter(x => g.has(x.id)), items };
}
function read(file, pc) {
  for (const f of [file, file + '.yedek']) {
    try { const d = clean(JSON.parse(fs.readFileSync(f, 'utf8')), pc); if (d) return d; } catch {}
  }
  return null;
}
function write(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = file + '.tmp'; fs.writeFileSync(tmp, JSON.stringify(data, null, 2));
  try { JSON.parse(fs.readFileSync(file, 'utf8')); fs.copyFileSync(file, file + '.yedek'); } catch {}
  fs.renameSync(tmp, file);
}
function waAdres(tel, metin) { let t = String(tel || '').replace(/[^\d+]/g, ''); if (t) { t = t.replace(/^(\+|00)/, ''); if (/^0?5\d{9}$/.test(t)) t = '90' + t.replace(/^0/, ''); if (!/^\d{11,15}$/.test(t)) throw new Error('Telefon numarası eksik görünüyor.'); } return 'https://wa.me/' + t + '?text=' + encodeURIComponent(String(metin || '').slice(0, 700)); }
// Yedek dosyası: site ve dosya listesi, defterler ve sayımlar. Eski yedeklerde yalnızca liste vardır.
const yedekYap = (state, defter, sayim) => JSON.stringify({ tur: 'begonya-yedek', surum: 1, zaman: Date.now(), ayar: state, defter, sayim: sayim || null });
function yedekOku(metin, pc) {
  let y; try { y = JSON.parse(metin); } catch { return null; } if (!y || typeof y !== 'object') return null;
  if (y.tur !== 'begonya-yedek') { const ayar = clean(y, pc); return ayar && { ayar, defter: [], sayim: null, zaman: 0 }; }
  return { ayar: clean(y.ayar, pc), defter: Array.isArray(y.defter) ? y.defter : [], sayim: y.sayim && Array.isArray(y.sayim.sayim) ? y.sayim : null, zaman: Number.isFinite(y.zaman) ? y.zaman : 0 };
}
module.exports = { yedekYap, yedekOku, waAdres, guest, KILIT, KAPALI, KAPALIYKEN, acikVar, misafirApi, misafirKisi, defaults, clean, read, write, safeUrl, COLORS };

return module.exports})();
