// Ortak defterler: kayıtlar cihazda durur; bağlantı kurulduysa şifreli olarak bütün cihazlarda eşitlenir.
const bulut = require('./bulut');
// Her defterin alanları: [ad, en çok uzunluk] ya da izin verilen değerler.
const TUR = {
  eksik: { ad: 100, barkod: 20, adet: 10, depo: ['', 'BEK', 'Selçuk'], durum: ['', 'verildi', 'yolda', 'geldi'], not: 200 },
  miat: { ad: 100, barkod: 20, adet: 10, tarih: 'ay', not: 200 },
  not: { ad: 1000 },
  gorev: { ad: 200, kisi: 60, tarih: 'gun', durum: ['', 'tamam'] },
  izin: { ad: 60, tur: ['İzin', 'Nöbet', 'Rapor'], tarih: 'gun', bitis: 'gun', not: 200 },
  emanet: { ad: 100, adet: 10, tur: ['Verdik', 'Aldık', 'Depoya iade'], kisi: 100, tarih: 'gun', durum: ['', 'tamam'], not: 200 },
  rehber: { ad: 100, tel: 30, not: 200 },
  site: { ad: 100, adres: 1000 },
  kasa: { ad: 40, tarih: 'gun', acilis: 20, nakit: 20, pos: 20, beklenen: 20, not: 200 },
  isi: { ad: 40, tarih: 'gun', vakit: ['Sabah', 'Akşam'], derece: 8, not: 200 },
  vardiya: { ad: 60, tarih: 'gun', g1: 24, g2: 24, g3: 24, g4: 24, g5: 24, g6: 24, g7: 24 },
  hazir: { ad: 120, tarih: 'gun', durum: ['', 'tamam'] },
  mesaj: { ad: 60, metin: 700 },
  veresiye: { ad: 100, tel: 30, tur: ['Borç', 'Ödeme'], tutar: 20, tarih: 'gun', not: 200 },
  iade: { ad: 100, barkod: 20, adet: 10, depo: ['', 'BEK', 'Selçuk'], neden: ['Miat', 'Hasarlı', 'Fazla ürün', 'Geri çekme', 'Yanlış ürün'], tarih: 'ay', gon: 'gun', durum: ['', 'gonderildi', 'kabul', 'red'], not: 200 },
  belge: { ad: 100, kurum: 100, tarih: 'gun', not: 200 },
  cihaz: { ad: 100, son: 'gun', ay: 4, firma: 100, not: 200 },
  kilavuz: { ad: 100, konu: ['Diğer', 'Depo ve ürün', 'Reçete', 'Kasa', 'Nöbet', 'Programlar'], adim: 4000, gizli: ['', '1'] },
  musteri: { ad: 100, barkod: 20, adet: 10, kisi: 60, tel: 30, tarih: 'gun', haber: 'gun', durum: ['', 'verildi', 'geldi', 'haber', 'teslim'], not: 200 },
  recete: { ad: 160, tur: ['Kesinti', 'Kural', 'Takip', 'Onay', 'Mesaj'], veri: 6000 },
  osayim: { ad: 60, tarih: 'gun' },
  duzen: { ad: 40, metin: 400 },
  iz: { ad: 160, defter: 12, tur: ['Ekledi', 'Değiştirdi', 'Sildi', 'Geri aldı'] }
};
// Silinen kayıt 30 gün çöp kutusunda bekler (s: silinme zamanı, sk: silen). Bunlar beklemeden silinir.
const COPGUN = 30 * 864e5, KALICI = ['iz', 'hazir', 'duzen', 'osayim'], receteSessiz = r => r.k === 'recete' && ['Onay', 'Mesaj'].includes(r.tur), mezar = (r, u) => ({ id: r.id, k: r.k, u, ilk: r.ilk, kim: r.kim, x: 1 });
const SAKLA = 180 * 864e5, metin = (v, n) => typeof v === 'string' ? v.replace(/[\u0000-\u0009\u000b-\u001f]/g, ' ').trim().slice(0, n) : '';
function temiz(r) {
  if (!r || typeof r !== 'object' || !/^[\w-]{8,64}$/.test(r.id) || !Object.hasOwn(TUR, r.k) || !Number.isFinite(r.u)) return null;
  const o = { id: r.id, k: r.k, u: r.u, kim: metin(r.kim, 80), ilk: Number.isFinite(r.ilk) ? r.ilk : r.u }; if (r.x) return { ...o, x: 1 };
  for (const [a, t] of Object.entries(TUR[r.k])) { const v = r[a];
    o[a] = Array.isArray(t) ? (t.includes(v) ? v : t[0]) : t === 'gun' ? (/^\d{4}-\d\d-\d\d$/.test(v) ? v : '') : t === 'ay' ? (/^\d{4}-\d\d$/.test(v) ? v : '') : metin(v, t); }
  if (Number.isFinite(r.s) && r.s > 0 && !KALICI.includes(r.k)) { o.s = r.s; o.sk = metin(r.sk, 80); }
  return o;
}
const IZ = 400, IZGUN = 120 * 864e5, bugun = (k = 0) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(Date.now() + k * 864e5);
const imza = l => JSON.stringify([...l].sort((a, b) => a.id < b.id ? -1 : 1));
// Aynı kaydın son değiştirileni kalır.
function birlestir(a, b) {
  const m = new Map(), eski = Date.now() - SAKLA;
  for (const h of [...a, ...b]) { let r = temiz(h); if (r?.s && r.s < Date.now() - COPGUN) r = mezar(r, r.u + 1); if (!r || r.x && r.u < eski) continue; const v = m.get(r.id); if (!v || r.u > v.u || r.u === v.u && JSON.stringify(r) > JSON.stringify(v)) m.set(r.id, r); }
  // İşlem geçmişinin yalnızca son bölümü tutulur.
  const hep = [...m.values()], iz = hep.filter(r => r.k === 'iz' && r.u > Date.now() - IZGUN).sort((a, b) => b.u - a.u || (a.id < b.id ? 1 : -1)).slice(0, IZ);
  const kal = hep.filter(r => r.k !== 'iz'), sil = kal.filter(r => r.x || r.s).sort((a, b) => b.u - a.u || (a.id < b.id ? 1 : -1)).slice(0, 4000);
  return [...kal.filter(r => !r.x && !r.s).slice(0, 5000 - IZ), ...sil, ...iz];
}
// disk: {read, write}  kod: {get, set}  f: ağ çağrısı
// hesap: { aktar, al } verilirse kullanıcı hesapları da aynı şifreli pakette taşınır.
function create({ disk, kod, f, user, hesap }) {
  let d = { kayit: [], v: 0 }, kirli = true, n = 0, son = 0, hata = '', is = null;
  try { const x = disk.read(); if (x && Array.isArray(x.kayit)) d = { kayit: birlestir(x.kayit, []), v: Number.isInteger(x.v) ? x.v : 0 }; } catch {}
  const yazDisk = () => disk.write(d), degis = () => { n++; kirli = true; yazDisk(); esitle(); };
  async function tur() {
    for (let i = 0; i < 5; i++) {
      const k = kod.get(); if (!k) return; const v = await bulut.surum(f, k); if (kod.get() !== k) return;
      if (v === null && d.v) { kod.set(''); d.v = 0; kirli = true; yazDisk(); throw new Error('Ortak bağlantı kesilmiş. Kayıtlar bu cihazda duruyor.'); }
      if (v !== null && v !== d.v) { const p = await bulut.indir(f, k); if (!p) continue; const pk = await bulut.coz(k, p), uzak = birlestir(pk.kayit || [], []); if (kod.get() !== k) return; d = { kayit: birlestir(d.kayit, uzak), v: p.v }; const hf = !!hesap && hesap.al(pk.hesap); kirli = hf || imza(d.kayit) !== imza(uzak); yazDisk(); }
      if (!kirli) { son = Date.now(); hata = ''; return; }
      const s = n, y = d.v + 1;
      // Başka bir cihaz araya girdiyse veritabanı kuralı yazmayı reddeder; yeniden okunup birleştirilir.
      try { await bulut.gonder(f, k, { kayit: d.kayit, hesap: hesap?.aktar() }, y); } catch (e) { if (e.izin && i < 4 && await bulut.surum(f, k) !== (d.v || null)) continue; throw e; }
      if (kod.get() !== k) return; d.v = y; kirli = n !== s; yazDisk(); if (!kirli) { son = Date.now(); hata = ''; return; }
    }
  }
  function esitle() { return is ||= tur().catch(e => { hata = e.message; }).finally(() => { is = null; }); }
  const sk = id => { giris(); const k = kod.get(); if (!k) throw new Error('Cihazlar henüz bağlanmamış.'); if (!/^[\w-]{8,60}$/.test(id)) throw new Error('Sayım bulunamadı.'); return bulut.sayimKod(k, id); };
  const giris = () => { const u = user(); if (!u) throw new Error('Önce giriş yapın.'); return u; }, yon = () => { if (!giris().admin) throw new Error('Bu işlem için yetkiniz yok.'); };
  // Görünürlük: kişi için gizlenen bölümler, misafir için açılanlar. Kayıt yoksa kişi her şeyi görür, misafir varsayılanı.
  const gorunum = id => { const x = d.kayit.find(r => r.id === 'gorunum-' + id && !r.x); return x ? x.metin.split(',').filter(Boolean) : null; }, gizli = () => { const u = user(); return u && !u.admin && !u.misafir && gorunum(u.id) || []; };
  const misafir = v => { const l = gorunum('misafir') || v; return l.some(k => k.startsWith('a-')) && !l.includes('arac') ? [...l, 'arac'] : l; };
  const saklimi = r => { const g = gizli(), m = user(); if (m?.misafir) { const a = m.acik; return r.k === 'recete' || !(r.k === 'osayim' ? a.includes('sayim') : r.k === 'mesaj' ? a.includes('a-mesaj') : r.id === 'duzen-sablonlar' || !KALICI.includes(r.k) && a.includes('defter') && a.includes('d-' + r.k)); } return r.id.startsWith('gorunum-') || (r.k === 'recete' ? g.includes('recete') : !KALICI.includes(r.k) && r.k !== 'mesaj' && (g.includes('defter') || g.includes('d-' + r.k))); };
  // İşlem geçmişini ve geçmiş kasa kayıtlarını yalnızca yetkili kişi görür.
  const gizle = r => r.k === 'iz' || r.k === 'kasa' && r.tarih < bugun(-1), gor = cop => { const l = d.kayit.filter(r => !r.x && !!r.s === !!cop), u = user(); return u?.admin ? l : l.filter(r => !gizle(r) && !saklimi(r)).map(r => r.kim === 'Yönetici' || r.sk === 'Yönetici' ? { ...r, kim: r.kim === 'Yönetici' ? 'Eczane' : r.kim, ...(r.s ? { sk: r.sk === 'Yönetici' ? 'Eczane' : r.sk } : {}) } : r); };
  const adi = u => u.full || (u.admin ? 'Yönetici' : u.name), izle = (u, tur, r) => { if (!['iz', 'hazir', 'duzen'].includes(r.k) && !receteSessiz(r)) d.kayit = birlestir(d.kayit, [{ id: globalThis.crypto.randomUUID(), k: 'iz', u: Date.now(), kim: adi(u), ad: r.ad || r.barkod || '', defter: r.k, tur }]); };
  const canli = () => d.kayit.filter(r => !r.x && !r.s && r.k !== 'iz').length;
  const durum = () => ({ kayit: gor(), cop: gor(true), bagli: !!kod.get(), son, hata, gizli: gizli() });
  async function bagla(k) {
    await is; const eski = [kod.get(), d.v]; kod.set(k); d.v = 0; kirli = true; hata = ''; await esitle(); if (hata) { const h = hata; kod.set(eski[0]); d.v = eski[1]; hata = ''; throw new Error(h); } yazDisk();
  }
  // Hesap değişikliğini hemen gönderir: '' bağlantı yok, 'tamam' gitti, 'bekliyor' internet gelince gidecek.
  async function hesapGonder() { if (!kod.get()) return ''; n++; kirli = true; const is2 = (async () => { for (let i = 0; i < 3 && kirli; i++) { await esitle(); if (hata) return; } })(); await Promise.race([is2, new Promise(r => setTimeout(r, 10000))]); return !kod.get() ? '' : kirli || hata ? 'bekliyor' : 'tamam'; }
  // Girişten önce kısa süre beklenir; başka cihazda değişen şifre burada da geçerli olsun.
  const tazele = () => kod.get() ? Promise.race([(async () => { await is; await esitle(); })(), new Promise(r => setTimeout(r, 6000))]) : null;
  return {
    // Ortak sayımlar: v, cihazın bildiği son sürümdür. Araya başka cihaz girdiyse yazma reddedilir.
    async sayimAl(id, v) { const k = await sk(id), s = await bulut.surum(f, k); if (s === null) return { v: 0 }; if (s === v) return { v, ayni: true }; const p = await bulut.indir(f, k); return p ? { v: p.v, d: await bulut.coz(k, p) } : { v: 0 }; },
    async sayimVer(id, nesne, v) { const k = await sk(id); try { await bulut.gonder(f, k, nesne, v + 1); return { v: v + 1 }; } catch (e) { if (e.izin && await bulut.surum(f, k) !== (v || null)) return { cakisma: true }; throw e; } },
    async sayimSil(id) { await bulut.sil(f, await sk(id)); return {}; },
    gizli, misafir, esitle, hesapGonder, tazele, bagla, get: () => { giris(); return durum(); }, bul: id => d.kayit.find(r => r.id === id && !r.x && !r.s),
    yaz(r) { const u = giris(), z = d.kayit.find(x => x.id === r?.id), e = z?.s ? mezar(z, z.u) : z, t = temiz({ ...r, k: e ? e.k : r?.k, u: Math.max(Date.now(), (e?.u || 0) + 1), ilk: e?.ilk || Date.now(), kim: e && !e.x && e.kim || adi(u), x: 0, s: 0 }); if (t?.k === 'iz') throw new Error('Geçmiş değiştirilemez.'); if (t?.k === 'duzen' && !u.admin) throw new Error('Bu işlem için yetkiniz yok.'); if (!t || !(t.ad || t.barkod)) throw new Error('Kayıt boş olamaz.');
      if (!u.admin && (gizle(t) || e && !e.x && gizle(e))) throw new Error('Yalnızca bugünün ve dünün kasası yazılabilir.');
      if (u.misafir && (saklimi(t) || e && !e.x && saklimi(e))) throw new Error('Bu bölüm giriş yapmadan açık değil.');
      if ((!e || e.x) && canli() >= 5000 - IZ) throw new Error('Defter dolu. Eski kayıtları silin.'); d.kayit = [...d.kayit.filter(x => x.id !== t.id), t]; izle(u, e && !e.x ? 'Değiştirdi' : 'Ekledi', t); degis(); return durum(); },
    // Çöp kutusundaki kaydı yalnızca yetkili kişi bekletmeden silebilir. tasi: aynı kayıt başka güne yazıldı, eskisi çöpe düşmez.
    geriAl(id) { const u = giris(), e = d.kayit.find(x => x.id === id && !x.x && x.s); if (!e || !u.admin && (gizle(e) || saklimi(e))) throw new Error('Bu kayıt artık çöp kutusunda değil.'); if (canli() >= 5000 - IZ) throw new Error('Defter dolu. Eski kayıtları silin.'); const { s, sk, ...r } = e; d.kayit = [...d.kayit.filter(x => x !== e), { ...r, u: Math.max(Date.now(), e.u + 1) }]; izle(u, 'Geri aldı', e); degis(); return durum(); },
    copSil(id) { yon(); const e = d.kayit.find(x => x.id === id && !x.x && x.s); if (e) { d.kayit = [...d.kayit.filter(x => x !== e), mezar(e, Math.max(Date.now(), e.u + 1))]; degis(); } return durum(); },
    // Yedek: yalnızca kişinin görebildiği kayıtlar. Geri yüklerken duran kayıtlara dokunulmaz, eksik olanlar eklenir.
    yedek: () => { giris(); return gor().filter(r => !KALICI.includes(r.k)); },
    yukle(l) { const u = giris(); let n = 0; const m = new Map(d.kayit.map(r => [r.id, r])); let c = canli(); for (const h of Array.isArray(l) ? l : []) { const r = temiz(h); if (!r || r.x || r.s || KALICI.includes(r.k) || !u.admin && gizle(r)) continue; const e = m.get(r.id); if (e && !e.x && !e.s) continue; if (c >= 5000 - IZ) break; m.set(r.id, { ...r, u: Math.max(Date.now(), (e?.u || 0) + 1) }); n++; c++; }
      if (n) { d.kayit = [...m.values()]; izle(u, 'Ekledi', { k: 'yedek', ad: n + ' kayıt yedekten yüklendi' }); degis(); } return { ...durum(), n }; },
    sil(id, tasi) { const s = giris(), e = d.kayit.find(x => x.id === id && !x.x && !x.s); if (e && !s.admin && (gizle(e) || saklimi(e))) throw new Error('Kayıt bulunamadı.'); if (e?.k === 'iz') throw new Error('Geçmiş silinemez.'); if (e?.k === 'duzen' && !s.admin) throw new Error('Bu işlem için yetkiniz yok.'); if (e) { d.kayit = [...d.kayit.filter(x => x !== e), KALICI.includes(e.k) || receteSessiz(e) || tasi && ['kasa', 'isi'].includes(e.k) ? mezar(e, Math.max(Date.now(), e.u + 1)) : { ...e, u: Math.max(Date.now(), e.u + 1), s: Date.now(), sk: adi(s) }]; izle(s, 'Sildi', e); degis(); } return durum(); },
    async katil(k) { yon(); k = String(k || '').trim(); bulut.kodOku(k, 'BEGONYA2'); if (await bulut.surum(f, k) === null) throw new Error('Bu kodla kurulmuş bir bağlantı bulunamadı.'); await bagla(k); return durum(); },
    kodu() { yon(); return kod.get(); },
    async birak(sil) { await is; const k = kod.get(); if (sil && k) await bulut.sil(f, k); kod.set(''); d.v = 0; kirli = true; hata = ''; yazDisk(); return durum(); }
  };
}
module.exports = { create, birlestir, temiz, TUR };
