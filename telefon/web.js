// Telefon sürümü: masaüstündeki "api"nin tarayıcı karşılığı. Liste yalnızca bu telefonda saklanır.
(() => {
  const K = 'begonya-ayarlar', F = 'begonya-foto', PC = 'Telefonum', store = window.BegonyaStore;
  const get = k => { try { return localStorage.getItem(k); } catch { return null; } };
  let state = null; try { state = store.clean(JSON.parse(get(K)), PC); } catch {}
  const write = d => { try { localStorage.setItem(K, JSON.stringify(d)); state = d; return true; } catch { return false; } };
  if (!state) { const d = store.defaults(PC); write(d); state = d; }
  const pick = (accept, kamera) => new Promise(res => { const i = document.createElement('input'); i.type = 'file'; i.accept = accept; if (kamera) i.setAttribute('capture', 'environment'); i.style.display = 'none'; i.onchange = () => { res(i.files[0] || null); i.remove(); }; i.oncancel = () => { res(null); i.remove(); }; document.body.append(i); i.click(); });
  const photo = () => state.settings.photo ? get(F) || '' : '';
  const HK = 'begonya-hesap', au = window.BegonyaAuth.create({ read: () => JSON.parse(get(HK)), write: d => localStorage.setItem(HK, JSON.stringify(d)) });
  const duty = window.BegonyaNobet.create({ read: () => JSON.parse(get('begonya-nobet')), write: d => localStorage.setItem('begonya-nobet', JSON.stringify(d)), fetcher: (u, o) => fetch(u, o), direct: false });
  const kur = window.BegonyaKur.create({ read: () => JSON.parse(get('begonya-kur')), write: d => localStorage.setItem('begonya-kur', JSON.stringify(d)), fetcher: (u, o) => fetch(u, o), direct: false });
  // iPhone'da Chrome kendi adres önekiyle açılır.
  const go = u => { if (state.settings.chrome && /iPhone|iPad|iPod/.test(navigator.userAgent)) location.href = u.replace(/^http/i, 'googlechrome'); else window.open(u, '_blank', 'noopener'); };
  // Elle seçilen rapor dosyası yalnızca bu telefonda durur, hiçbir yere gönderilmez.
  const BK = 'begonya-bulut', bulut = window.BegonyaBulut, RK = 'begonya-rapor', idb = f => new Promise((ok, no) => { const o = indexedDB.open(RK, 1); o.onupgradeneeded = () => o.result.createObjectStore('d'); o.onerror = () => no(new Error('Telefonda dosya saklanamadı.')); o.onsuccess = () => { const t = o.result.transaction('d', 'readwrite'), q = f(t.objectStore('d')); t.oncomplete = () => { o.result.close(); ok(q.result); }; t.onerror = t.onabort = () => { o.result.close(); no(new Error('Telefonda yer yok.')); }; }; });
  const inflate = async d => { if (!window.DecompressionStream) throw new Error('Bu özellik için iPhone’unuzu güncelleyin (iOS 16.4 veya üstü).'); return new Uint8Array(await new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()); };
  let yeni = null, eldeki = null;
  const rep = window.BegonyaRaporlar.create({ disk: { read: () => JSON.parse(get(RK)), write: c => localStorage.setItem(RK, JSON.stringify(c)) }, user: () => kisi(), gizli: () => { const k = kisi(); return !!k && (k.misafir ? !k.acik.includes('report') : df.gizli().includes('report')); },
    source: async p => {
      if (get(BK)) return bulutKaynak();
      const f = yeni || (eldeki ||= await idb(s => s.get('dosya'))); if (!f) throw new Error('Excel dosyasını yeniden seçin.'); return { key: p + f.at + f.bytes.byteLength, at: f.at, read: () => window.BegonyaExcel.load(new Uint8Array(f.bytes), inflate) }; } });
  // Bilgisayara bağlıyken yalnızca şifreli kopya saklanır; internet yoksa son kopya gösterilir.
  const bf = (u, o) => fetch(u, { ...o, signal: AbortSignal.timeout(30000) }); let paket = null, bakis = 0;
  async function bulutKaynak() {
    const kod = get(BK); paket ||= await idb(s => s.get('bulut')) || null;
    if (Date.now() - bakis > 20000 || !paket) try {
      const v = await bulut.surum(bf, kod); if (!v) { paket = null; await idb(s => s.delete('bulut')); throw Object.assign(new Error('Bilgisayar bağlantıyı kesmiş. Telefonu yeniden bağlayın.'), { kesik: true }); }
      if (v !== paket?.v) { const y = await bulut.indir(bf, kod); if (y) { const c = await bulut.coz(kod, y); paket = { v: y.v, d: y.d, at: c.at }; await idb(s => s.put(paket, 'bulut')); } } bakis = Date.now();
    } catch (e) { if (!e.ag || !paket) throw e; bakis = Date.now(); }
    const p = paket; return { key: 'bulut' + p.v, at: p.at, read: async () => bulut.ac(await bulut.coz(kod, p)) };
  }
  const yon = () => { if (!au.view()?.admin) throw new Error('Bu işlem için yetkiniz yok.'); };
  const rget = async p => ({ ...await p, bulut: !!get(BK) });
  async function bagla(kod) { yon(); kod = String(kod).trim(); bulut.kodOku(kod, 'BEGONYA1'); const eski = get(BK); localStorage.setItem(BK, kod); paket = null; bakis = 0; try { await idb(s => s.delete('bulut')); const r = await rep.setFile('Bilgisayar'); await idb(s => s.delete('dosya')); eldeki = null; await df.bagla(await bulut.defterKod(kod)).catch(() => {});
      const l = await rep.list(); return await rget(rep.choose({ ...l.izin, [l.ben]: ['', ...l.sheets.map(s => s.ad)] })); } catch (e) { if (eski) localStorage.setItem(BK, eski); else localStorage.removeItem(BK); paket = null; throw e.kesik ? new Error('Bu kodla gönderilmiş rapor bulunamadı.') : e; } }
  const dkod = { get: () => get('begonya-defter-kod') || '', set: k => k ? localStorage.setItem('begonya-defter-kod', k) : localStorage.removeItem('begonya-defter-kod') };
  const df = window.BegonyaDefter.create({ disk: { read: () => JSON.parse(get('begonya-defter')), write: d => { try { localStorage.setItem('begonya-defter', JSON.stringify(d)); } catch { throw new Error('Telefonda yer yok.'); } } }, kod: dkod, f: bf, user: () => kisi(), hesap: au }), ortak = async r => ({ ...r, ortak: await df.hesapGonder() }); df.esitle();
  setInterval(() => { if (!document.hidden && au.active()) df.esitle(); }, 15000); document.addEventListener('visibilitychange', () => { if (!document.hidden) df.esitle(); });
  const paylas = async (f, m) => { if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return {}; } catch (e) { return e.name === 'AbortError' ? {} : { error: m }; } } const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); return {}; };
  // Açılma işareti. Bütün telefonları yeniden kapatmak için adın sonundaki sayı artırılır.
  const AK = 'begonya-acildi-2', kilitli = () => store.KILIT && !get(AK); try { localStorage.removeItem('begonya-acildi'); } catch {}
  const kisi = () => au.view() || store.misafirKisi(acik());
  const acik = () => df.misafir(store.acikVar(state.settings));
  const raw = {
    sayimAl: (id, v) => df.sayimAl(id, v), sayimVer: (id, d, v) => df.sayimVer(id, d, v), sayimSil: id => df.sayimSil(id),
    defterGet: async () => df.get(), defterYaz: async r => df.yaz(r), defterSil: async (id, tasi) => df.sil(id, tasi), defterGeri: async id => df.geriAl(id), defterCopSil: async id => df.copSil(id), defterKatil: k => df.katil(k), defterKodu: async () => ({ kod: df.kodu() }), defterAyril: async () => { yon(); return df.birak(false); },
    defterAc: async id => { const r = df.bul(id), u = r?.k === 'site' && store.safeUrl(r.adres); if (!u) throw new Error('Kayıt bulunamadı.'); go(u); return {}; }, reportDuzen: l => rget(rep.duzen(l)),
    wa: async (t, m) => { window.open(store.waAdres(t, m), '_blank', 'noopener'); return {}; },
    resimKopyala: async p => { try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': p })]); return {}; } catch { return { error: 'Resim kopyalanamadı. “Paylaş” ile gönderebilirsiniz.' }; } },
    kopyala: async t => { try { await navigator.clipboard.writeText(String(t)); return {}; } catch { return { error: 'Kopyalanamadı.' }; } },
    dosya: async (u, ad) => paylas(new File([u], ad, { type: { xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', txt: 'text/plain' }[ad.split('.').pop()] || 'image/jpeg' }), 'Dosya paylaşılamadı.'),
    tabloOku: async (u, ad, sayfa) => ({ satir: await window.BegonyaExcel.tablo(u, ad, inflate, sayfa) }),
    pdf: async (u, ad) => paylas(new File([u], ad + '.pdf', { type: 'application/pdf' }), 'PDF paylaşılamadı.'),
    reportGet: () => rget(rep.get()), reportList: () => rep.list(), reportChoose: v => rget(rep.choose(v)), reportPage: (a, b) => rep.page(a, b),
    bulutBagla: bagla, bulutBirak: async () => { yon(); localStorage.removeItem(BK); paket = null; await idb(s => s.delete('bulut')); rep.birak(); await df.birak(false); return rget(rep.get()); },
    bulutFoto: async () => {
      yon(); const f = await pick('image/*', true); if (!f) return { canceled: true }; const u = URL.createObjectURL(f), im = new Image(); im.src = u; try { await im.decode(); } catch { return { error: 'Fotoğraf açılamadı.' }; } finally { URL.revokeObjectURL(u); }
      if (!window.jsQR) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'jsqr.js'; s.onload = ok; s.onerror = () => no(new Error('İnternet bağlantısı yok.')); document.head.append(s); });
      for (const en of [1000, 1600, 700]) { const k = Math.min(1, en / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); const g = c.getContext('2d'); g.drawImage(im, 0, 0, c.width, c.height); const q = window.jsQR(g.getImageData(0, 0, c.width, c.height).data, c.width, c.height); if (q?.data) return bagla(q.data); }
      return { error: 'Karekod okunamadı. Ekrana biraz yaklaşıp yeniden çekin.' };
    },
    reportPick: async () => {
      if (!au.view()?.admin) throw new Error('Bu işlem için yetkiniz yok.');
      const f = await pick(''); if (!f) return { canceled: true }; if (!/\.xls[xm]$/i.test(f.name)) return { error: 'xlsx veya xlsm uzantılı Excel dosyasını seçin.' }; if (f.size > 60e6) return { error: 'Dosya çok büyük.' };
      yeni = { at: f.lastModified || Date.now(), bytes: await f.arrayBuffer() }; try { const r = await rep.setFile(f.name); await idb(s => s.put(yeni, 'dosya')); eldeki = yeni; return r; } finally { yeni = null; }
    },
    status: async () => ({ kilitli: kilitli(), user: au.view(), last: kilitli() ? '' : au.last(), users: kilitli() ? [] : au.adlar(), theme: state.settings.theme, bg: state.settings.bg, photo: photo(), version: window.BEGONYA_SURUM }),
    login: async (n, p) => { await df.tazele(); const user = await au.login(n, p); if (kilitli()) { if (!user.admin) { au.logout(); throw new Error(store.KAPALI); } localStorage.setItem(AK, String(Date.now())); } return { user }; }, logout: async () => { au.logout(); return {}; }, passwd: async (o, n) => ortak({ user: await au.change(o, n) }),
    setFull: async v => { const r = { user: au.setFull(v) }; df.hesapGonder(); return r; },
    users: async () => ({ users: au.users() }), userSifre: async i => ({ sifre: await au.sifre(i) }), userAdd: async (n, p, f) => { await au.add(n, p, f); return ortak({}); }, userReset: async (i, p) => { await au.reset(i, p); return ortak({}); }, userDel: async i => { au.remove(i); return ortak({}); },
    load: async () => ({ gizli: df.gizli(), report: rep.can(), state, photo: photo(), pc: PC, version: window.BEGONYA_SURUM, autostart: false, colors: store.COLORS, user: au.view(), mobile: true }),
    save: async d => { const c = store.clean(d, PC); if (!c) return { error: 'Ayarlar geçersiz.' }; return write(c) ? { state, photo: photo() } : { error: 'Telefonda yer yok ya da gizli sekme açık.' }; },
    normUrl: async v => store.safeUrl(v),
    open: async id => { const x = (au.active() ? state : store.guest(state, acik())).items.find(i => i.id === id); if (!x) return { error: 'Kayıt bulunamadı.' }; if (x.type === 'file') return { error: 'Bu dosya eczane bilgisayarında, telefondan açılmaz.' }; go(x.target); return {}; },
    guest: async () => ({ acik: acik(), report: rep.can(), state: store.guest(state, acik()), photo: photo(), colors: store.COLORS, version: window.BEGONYA_SURUM, mobile: true }),
    duty: async () => { if (!au.active() && !acik().includes('duty')) throw new Error('Önce giriş yapın.'); return duty(); }, kur: async z => { if (!au.active() && !acik().includes('kur')) throw new Error('Önce giriş yapın.'); return kur(z); }, upRestart: async () => ({}), map: async u => { go(u); return {}; },
    reveal: async () => ({}), missing: async () => [], pick: async () => [], autostart: async () => false, upCheck: async () => ({ update: null }), upInstall: async () => ({}), pathOf: () => '',
    photo: async () => {
      const f = await pick('image/*'); if (!f) return { canceled: true };
      try {
        const u = URL.createObjectURL(f), im = new Image(); im.src = u; await im.decode(); const k = Math.min(1, 1500 / Math.max(im.width, im.height)), c = document.createElement('canvas');
        c.width = im.width * k; c.height = im.height * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
        const d = c.toDataURL('image/jpeg', .8); localStorage.setItem(F, d); return { name: 'arkaplan-' + Date.now() + '.jpg', url: d };
      } catch { return { error: 'Fotoğraf eklenemedi. Başka bir fotoğraf deneyin.' }; }
    },
    export: async sayim => paylas(new File([store.yedekYap(state, df.yedek(), sayim)], 'begonya-yedek-' + new Date().toLocaleDateString('en-CA') + '.json', { type: 'application/json' }), 'Yedek paylaşılamadı.'),
    import: async () => { const f = await pick('.json,application/json'); if (!f) return { canceled: true }; const yedek = store.yedekOku(await f.text(), PC); return yedek ? { yedek } : { error: 'Bu dosya geçerli bir yedek değil.' }; },
    yedekYukle: async y => {
      let n = 0; if (y.defter) n = df.yukle(y.defter).n;
      if (y.ayar) { const c = store.clean(y.ayar, PC); if (!c) throw new Error('Site listesi okunamadı.'); Object.assign(c.settings, { pcName: state.settings.pcName, bg: state.settings.bg, photo: state.settings.photo }); if (!write(c)) throw new Error('Kaydedilemedi.'); }
      return { state, n };
    }
  };
  // Giriş yapılmadan yalnızca bu çağrılar çalışır.
  const open = ['status', 'login', 'logout', 'upCheck', 'pathOf', 'guest', 'open', 'duty', 'kur', 'map', 'pdf']; window.api = {};
  for (const [n, f] of Object.entries(raw)) window.api[n] = n === 'pathOf' ? f : async (...a) => { try { if (kilitli() && !store.KAPALIYKEN.includes(n)) throw new Error(store.KAPALI); if (!open.includes(n) && !au.active() && !store.misafirApi(n, acik())) throw new Error('Önce giriş yapın.'); return await f(...a); } catch (e) { return { error: e.message }; } };
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  // Uygulamaya geri dönülünce yeni sürüm varsa (ve giriş yapılmamışsa) sayfa yenilenir.
  document.addEventListener('visibilitychange', async () => {
    if (document.hidden || au.active()) return;
    try { const r = await fetch('surum.json', { cache: 'no-store' }), v = r.ok && (await r.json()).version; if (v && v !== window.BEGONYA_SURUM && !au.active() && sessionStorage.getItem('yenilendi') !== v) { sessionStorage.setItem('yenilendi', v); location.reload(); } } catch {}
  });
  // Safari'de ana ekran uygulamasının listesi ayrıdır; önce ana ekrana eklenmeli.
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent), alone = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  if (ios && !alone) { const t = document.getElementById('kur'); t.hidden = false; t.querySelector('button').onclick = () => { t.hidden = true; }; }
})();
