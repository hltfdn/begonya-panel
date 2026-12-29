// Telefon sürümü: masaüstündeki "api"nin tarayıcı karşılığı. Liste yalnızca bu telefonda saklanır.
(() => {
  const K = 'begonya-ayarlar', F = 'begonya-foto', PC = 'Telefonum', store = window.BegonyaStore;
  const get = k => { try { return localStorage.getItem(k); } catch { return null; } };
  let state = null; try { state = store.clean(JSON.parse(get(K)), PC); } catch {}
  const write = d => { try { localStorage.setItem(K, JSON.stringify(d)); state = d; return true; } catch { return false; } };
  if (!state) { const d = store.defaults(PC); write(d); state = d; }
  const pick = accept => new Promise(res => { const i = document.createElement('input'); i.type = 'file'; i.accept = accept; i.style.display = 'none'; i.onchange = () => { res(i.files[0] || null); i.remove(); }; i.oncancel = () => { res(null); i.remove(); }; document.body.append(i); i.click(); });
  const photo = () => state.settings.photo ? get(F) || '' : '';
  const HK = 'begonya-hesap', au = window.BegonyaAuth.create({ read: () => JSON.parse(get(HK)), write: d => localStorage.setItem(HK, JSON.stringify(d)) });
  const duty = window.BegonyaNobet.create({ read: () => JSON.parse(get('begonya-nobet')), write: d => localStorage.setItem('begonya-nobet', JSON.stringify(d)), fetcher: (u, o) => fetch(u, o), direct: false });
  // iPhone'da Chrome kendi adres önekiyle açılır.
  const go = u => { if (state.settings.chrome && /iPhone|iPad|iPod/.test(navigator.userAgent)) location.href = u.replace(/^http/i, 'googlechrome'); else window.open(u, '_blank', 'noopener'); };
  // Rapor dosyası yalnızca bu telefonda durur, hiçbir yere gönderilmez.
  const RK = 'begonya-rapor', idb = f => new Promise((ok, no) => { const o = indexedDB.open(RK, 1); o.onupgradeneeded = () => o.result.createObjectStore('d'); o.onerror = () => no(new Error('Telefonda dosya saklanamadı.')); o.onsuccess = () => { const t = o.result.transaction('d', 'readwrite'), q = f(t.objectStore('d')); t.oncomplete = () => { o.result.close(); ok(q.result); }; t.onerror = t.onabort = () => { o.result.close(); no(new Error('Telefonda yer yok.')); }; }; });
  const inflate = async d => { if (!window.DecompressionStream) throw new Error('Bu özellik için iPhone’unuzu güncelleyin (iOS 16.4 veya üstü).'); return new Uint8Array(await new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()); };
  let yeni = null, eldeki = null;
  const rep = window.BegonyaRaporlar.create({ disk: { read: () => JSON.parse(get(RK)), write: c => localStorage.setItem(RK, JSON.stringify(c)) }, user: () => au.view(),
    source: async p => { const f = yeni || (eldeki ||= await idb(s => s.get('dosya'))); if (!f) throw new Error('Excel dosyasını yeniden seçin.'); return { key: p + f.at + f.bytes.byteLength, at: f.at, read: () => window.BegonyaExcel.load(new Uint8Array(f.bytes), inflate) }; } });
  const raw = {
    reportGet: () => rep.get(), reportList: () => rep.list(), reportChoose: v => rep.choose(v), reportPage: (a, b) => rep.page(a, b),
    reportPick: async () => {
      if (!au.view()?.admin) throw new Error('Bu işlem için yetkiniz yok.');
      const f = await pick(''); if (!f) return { canceled: true }; if (!/\.xls[xm]$/i.test(f.name)) return { error: 'xlsx veya xlsm uzantılı Excel dosyasını seçin.' }; if (f.size > 60e6) return { error: 'Dosya çok büyük.' };
      yeni = { at: f.lastModified || Date.now(), bytes: await f.arrayBuffer() }; try { const r = await rep.setFile(f.name); await idb(s => s.put(yeni, 'dosya')); eldeki = yeni; return r; } finally { yeni = null; }
    },
    status: async () => ({ user: au.view(), last: au.last(), theme: state.settings.theme, bg: state.settings.bg, photo: photo(), version: window.BEGONYA_SURUM }),
    login: async (n, p) => ({ user: await au.login(n, p) }), logout: async () => { au.logout(); return {}; }, passwd: async (o, n) => ({ user: await au.change(o, n) }),
    setFull: async v => ({ user: au.setFull(v) }),
    users: async () => ({ users: au.users() }), userAdd: async (n, p, f) => { await au.add(n, p, f); return {}; }, userReset: async (i, p) => { await au.reset(i, p); return {}; }, userDel: async i => { au.remove(i); return {}; },
    load: async () => ({ report: rep.can(), state, photo: photo(), pc: PC, version: window.BEGONYA_SURUM, autostart: false, colors: store.COLORS, user: au.view(), mobile: true }),
    save: async d => { const c = store.clean(d, PC); if (!c) return { error: 'Ayarlar geçersiz.' }; return write(c) ? { state, photo: photo() } : { error: 'Telefonda yer yok ya da gizli sekme açık.' }; },
    normUrl: async v => store.safeUrl(v),
    open: async id => { const x = (au.active() ? state : store.guest(state)).items.find(i => i.id === id); if (!x) return { error: 'Kayıt bulunamadı.' }; if (x.type === 'file') return { error: 'Bu dosya eczane bilgisayarında, telefondan açılmaz.' }; go(x.target); return {}; },
    guest: async () => ({ state: store.guest(state), photo: photo(), colors: store.COLORS, version: window.BEGONYA_SURUM, mobile: true }),
    duty: async () => { if (!au.active() && !state.settings.pubDuty) throw new Error('Önce giriş yapın.'); return duty(); }, upRestart: async () => ({}), map: async u => { go(u); return {}; },
    reveal: async () => ({}), missing: async () => [], pick: async () => [], autostart: async () => false, upCheck: async () => ({ update: null }), upInstall: async () => ({}), pathOf: () => '',
    photo: async () => {
      const f = await pick('image/*'); if (!f) return { canceled: true };
      try {
        const u = URL.createObjectURL(f), im = new Image(); im.src = u; await im.decode(); const k = Math.min(1, 1500 / Math.max(im.width, im.height)), c = document.createElement('canvas');
        c.width = im.width * k; c.height = im.height * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
        const d = c.toDataURL('image/jpeg', .8); localStorage.setItem(F, d); return { name: 'arkaplan-' + Date.now() + '.jpg', url: d };
      } catch { return { error: 'Fotoğraf eklenemedi. Başka bir fotoğraf deneyin.' }; }
    },
    export: async () => {
      const f = new File([JSON.stringify(state, null, 2)], 'begonya-ayarlar.json', { type: 'application/json' });
      if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); return {}; } catch (e) { return e.name === 'AbortError' ? { canceled: true } : { error: 'Yedek paylaşılamadı.' }; } }
      const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); return {};
    },
    import: async () => {
      const f = await pick('.json,application/json'); if (!f) return { canceled: true };
      let c = null; try { c = store.clean(JSON.parse(await f.text()), PC); } catch {}
      if (!c) return { error: 'Bu dosya geçerli bir ayar yedeği değil.' };
      Object.assign(c.settings, { pcName: state.settings.pcName, bg: state.settings.bg, photo: state.settings.photo }); return write(c) ? { state } : { error: 'Kaydedilemedi.' };
    }
  };
  // Giriş yapılmadan yalnızca bu çağrılar çalışır.
  const open = ['status', 'login', 'logout', 'upCheck', 'pathOf', 'guest', 'open', 'duty', 'map']; window.api = {};
  for (const [n, f] of Object.entries(raw)) window.api[n] = n === 'pathOf' ? f : async (...a) => { try { if (!open.includes(n) && !au.active()) throw new Error('Önce giriş yapın.'); return await f(...a); } catch (e) { return { error: e.message }; } };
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
