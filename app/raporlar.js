// Raporlar: dosyayı ve sayfaları yalnızca yönetici seçer; diğerleri yalnızca izin verilen sayfaları görür.
const excel = require('./excel'), sayfa = require('./sayfa'), bulut = require('./bulut');
// izin: { kullanıcı kimliği: [sayfa adları] }; '' grafik özetidir, '*' kaydı olmayan herkes içindir.
// disk: {read, write}  user: () => giriş yapan kişi  source(path): {key, at, read() -> Excel içeriği}
function create({ disk, user, source, gizli = () => false }) {
  const cfg = () => { let c = {}; try { c = disk.read() || {}; } catch {} const izin = {}, temiz = a => [...new Set(a.filter(x => typeof x === 'string'))].slice(0, 100);
    if (c.izin && typeof c.izin === 'object') { for (const [k, a] of Object.entries(c.izin)) if (Array.isArray(a)) izin[k] = temiz(a); } else if (c.all === true) izin['*'] = [''];
    return { path: typeof c.path === 'string' ? c.path : '', izin, duzenli: (Array.isArray(c.duzenli) ? c.duzenli : []).filter(x => x && typeof x.ad === 'string' && x.ad.trim() && x.gun >= 1 && x.gun <= 31).slice(0, 100).map(x => ({ ad: x.ad.trim().slice(0, 80), gun: Math.round(x.gun), v: Number.isFinite(x.v) && x.v > 0 ? x.v : 0 })), sahip: typeof c.sahip === 'string' ? c.sahip : '' }; };
  const admin = () => !!user()?.admin, need = ok => { if (!ok) throw new Error('Bu işlem için yetkiniz yok.'); };
  // Yöneticinin kendi listesi yoksa yalnızca grafikler açılır.
  const seen = c => { const u = user(); if (u && !u.admin && gizli()) return []; const l = u ? c.izin[u.id] || (u.admin ? [''] : !u.misafir && c.izin['*'] || []) : []; return u?.admin && !l.includes('#is') ? ['#is', ...l] : l; }, can = () => { const c = cfg(); return admin() || (!!c.path && seen(c).length > 0); };
  let last = null;
  async function scan(path) {
    const s = await source(path); if (last?.key === s.key) return;
    const get = await s.read(), n = { key: s.key, path, at: s.at, get, data: null, err: '' }; if (get.rapor !== undefined) n.data = get.rapor; else try { n.data = excel.report(get); } catch (e) { n.err = e.message; } n.is = get.isler !== undefined ? get.isler : { ...excel.isler(get) }; last = n;
  }
  async function fresh(c) {
    let e = null; try { await scan(c.path); } catch (x) { e = x; if (x.kesik) last = null; } const l = last?.path === c.path ? last : null; if (!e) return [l, ''];
    return [l, (e.code === 'ENOENT' ? 'Excel dosyası yerinde bulunamadı. Taşındıysa ya da adı değiştiyse yeniden seçilmesi gerekir.' : e.code ? 'Excel dosyasına şu an ulaşılamıyor, yeniden denenecek.' : e.message) + (l ? ' Gösterilen rakamlar son okunanlardır.' : '')];
  }
  async function get() {
    need(can()); const c = cfg(), graf = seen(c).includes(''), out = { admin: admin(), graf, name: c.path ? c.path.split(/[\\/]/).pop() : '', at: 0, data: null, warn: '', sheets: seen(c).filter(x => x && x !== '#is'), is: null, isv: seen(c).includes('#is') }; if (!c.path) return out;
    // Excel o an kaydediyorsa ya da dosyaya ulaşılamıyorsa son okunan rakamlar ekranda kalır.
    const [l, w] = await fresh(c); out.warn = w; if (l) { out.at = l.at; if (out.isv && l.is) out.is = { duzenli: c.duzenli, ...l.is }; if (graf) { out.data = l.data; if (!w && !l.data) out.warn = l.err; } } return out;
  }
  return {
    can, get,
    async setFile(path) { need(admin()); await scan(path); disk.write({ ...cfg(), path, sahip: user().id }); return get(); },
    // Telefona gidecek içerik: yöneticinin kendisi için seçtiği sayfalar.
    async paket() { const c = cfg(), [l, w] = await fresh(c); if (!l || w) return null; const adlar = c.izin[c.sahip] || ['']; return { key: l.key + JSON.stringify([adlar, c.duzenli]), yap: () => bulut.paketle(l.get, adlar, l.data, l.at, { ...l.is, duzenli: c.duzenli }) }; },
    // Kira, vergi gibi her ay aynı gün yinelenen ödemeler.
    async duzen(l) { need(admin()); disk.write({ ...cfg(), duzenli: l }); disk.write(cfg()); return get(); },
    birak() { need(admin()); last = null; disk.write({ ...cfg(), path: '' }); },
    async list() { need(admin()); const c = cfg(), [l, w] = await fresh(c); if (!l) throw new Error(w || 'Önce Raporlar sekmesinden Excel dosyasını seçin.'); return { izin: c.izin, ben: user().id, sheets: sayfa.list(l.get) }; },
    async choose(izin) { need(admin()); disk.write({ ...cfg(), sahip: user().id, izin: izin && typeof izin === 'object' ? izin : {} }); disk.write(cfg()); return get(); },
    async page(ad, ay) { const c = cfg(); need(ad && ad !== '#is' && can() && seen(c).includes(ad)); const [l, w] = await fresh(c); if (!l) throw new Error(w); return { ...sayfa.page(l.get, ad, ay), at: l.at }; }
  };
}
module.exports = { create };
