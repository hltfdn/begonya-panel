// Telefon sürümü: masaüstündeki "api"nin tarayıcı karşılığı. Liste yalnızca bu telefonda saklanır.
(() => {
  const K = 'begonya-ayarlar', F = 'begonya-foto', PC = 'Telefonum', store = window.BegonyaStore;
  const get = k => { try { return localStorage.getItem(k); } catch { return null; } };
  let state = null; try { state = store.clean(JSON.parse(get(K)), PC); } catch {}
  const write = d => { try { localStorage.setItem(K, JSON.stringify(d)); state = d; return true; } catch { return false; } };
  if (!state) { const d = store.defaults(PC); write(d); state = d; }
  const pick = accept => new Promise(res => { const i = document.createElement('input'); i.type = 'file'; i.accept = accept; i.style.display = 'none'; i.onchange = () => { res(i.files[0] || null); i.remove(); }; i.oncancel = () => { res(null); i.remove(); }; document.body.append(i); i.click(); });
  const photo = () => state.settings.photo ? get(F) || '' : '';
  window.api = {
    load: async () => ({ state, photo: photo(), pc: PC, version: window.BEGONYA_SURUM, autostart: false, colors: store.COLORS, mobile: true }),
    save: async d => { const c = store.clean(d, PC); if (!c) return { error: 'Ayarlar geçersiz.' }; return write(c) ? { state, photo: photo() } : { error: 'Telefonda yer yok ya da gizli sekme açık.' }; },
    normUrl: async v => store.safeUrl(v),
    open: async id => { const x = state.items.find(i => i.id === id); if (!x) return { error: 'Kayıt bulunamadı.' }; if (x.type === 'file') return { error: 'Bu dosya eczane bilgisayarında, telefondan açılmaz.' }; window.open(x.target, '_blank', 'noopener'); return {}; },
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
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  // Safari'de ana ekran uygulamasının listesi ayrıdır; önce ana ekrana eklenmeli.
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent), alone = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  if (ios && !alone) { const t = document.getElementById('kur'); t.hidden = false; t.querySelector('button').onclick = () => { t.hidden = true; }; }
})();
