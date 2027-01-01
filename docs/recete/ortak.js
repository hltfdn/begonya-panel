if (window.parent === window) { location.replace('../'); throw new Error('Panelden açın.'); }
// Panel köprüsü: kesinti, eczane kuralı, rapor takibi, kural onayı ve mesajlar panelin şifreli ortak defterinde durur.
// Panelin dışında açılırsa hiçbir şey göndermez, kayıtlar yalnız bu cihazda kalır.
const PANEL = window.parent !== window && /[?&]panel=1/.test(location.search);
const Ortak = (() => {
  let hazir = false, bagli = false, ben = '', n = 0, bilinen = new Map();
  const ozet = s => { let a = 5381, b = 52711; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a, 33) ^ c; b = Math.imul(b, 31) ^ c; } return (a >>> 0).toString(36).padStart(7, '0') + (b >>> 0).toString(36).padStart(7, '0'); };
  // Onay kuralın o günkü şartlarına bağlıdır: kural değişirse onay kendiliğinden düşer.
  let imzalar; const imza = () => imzalar ||= new Map(Kurallar.GRUP.map(g => ['rcto-' + ozet(g.ad + JSON.stringify(Kurallar.ozet(g))), g.ad]));
  const yol = (d, t) => parent.postMessage({ begonya: 1, t, ...d }, '*');
  // Ekrandaki durumun ortak kayıt karşılığı
  function kayitlar() {
    const m = new Map(), k = (id, tur, ad, v) => m.set(id, { id, tur, ad: String(ad).slice(0, 150) || tur, veri: JSON.stringify(v) });
    for (const x of S.kesinti) k('rctk-' + x.id, 'Kesinti', x.ilac, x); for (const x of S.ekkural) k('rctu-' + x.id, 'Kural', x.ilac, x);
    for (const x of S.takip) k('rctt-' + x.id, 'Takip', x.ilac, { ...x, haber: S.arandi.includes(x.id) ? 1 : 0 });
    for (const [id, ad] of imza()) if (S.onay[ad]) k(id, 'Onay', ad, { kim: S.onay[ad] });
    for (const { okuyan, kimden, benim, ...x } of S.mesaj) k('rctm-' + x.id, 'Mesaj', 'Ekip mesajı', x);
    return m;
  }
  function gonder() {
    if (!PANEL || !hazir) return; const y = kayitlar();
    for (const [id, x] of y) if (bilinen.get(id)?.veri !== x.veri) yol({ n: ++n, kayit: x }, 'yaz');
    for (const id of bilinen.keys()) if (!y.has(id)) yol({ n: ++n, id }, 'sil');
    bilinen = y;
  }
  function al(l) {
    const g = { Kesinti: [], Kural: [], Takip: [], Mesaj: [] }, onay = {}, arandi = [], okudu = new Set(S.mesaj.filter(m => m.okuyan.includes(S.kim)).map(m => m.id));
    for (const r of [...l].sort((a, b) => a.ilk - b.ilk)) { let v; try { v = JSON.parse(r.veri); } catch { continue; } if (!v || typeof v !== 'object') continue;
      if (r.tur === 'Onay') { const ad = imza().get(r.id); if (ad) onay[ad] = String(v.kim || 'Onaylı'); continue; }
      if (!g[r.tur] || typeof v.id !== 'string' || !/^[\w-]{4,50}$/.test(v.id)) continue;
      if (r.tur === 'Kesinti' && !Number.isFinite(v.tutar)) continue;
      if (r.tur === 'Takip') { const { haber, ...x } = v; if (haber) arandi.push(x.id); g.Takip.push(x); continue; }
      if (r.tur === 'Mesaj') { const b = !!ben && v.uid === ben; g.Mesaj.push({ ...v, kimden: b ? S.kim : r.kim || 'Ekip', benim: b, okuyan: b || okudu.has(v.id) ? [S.kim] : [] }); continue; }
      g[r.tur].push(v); }
    Object.assign(S, { kesinti: g.Kesinti, ekkural: g.Kural, takip: g.Takip, mesaj: g.Mesaj, onay, arandi }); bilinen = kayitlar();
  }
  let son = '', bekler = false;
  // Yazı yazılırken ekran yenilenmez, kutudan çıkınca tazelenir.
  const yazili = () => { const a = document.activeElement; return !!a && a.matches('input:not([type=checkbox]),textarea,select') || !!$('#pencere').open; };
  const tazele = () => { if (yazili()) { bekler = true; menu(); return; } bekler = false; ciz(); };
  addEventListener('focusout', () => { if (bekler) setTimeout(() => { if (bekler && !yazili()) tazele(); }, 400); });
  addEventListener('message', e => {
    const d = e.data; if (!PANEL || e.source !== parent || !d || d.begonya !== 1) return;
    if (d.t === 'bilgi') de(String(d.yazi)); if (d.t !== 'durum') return;
    document.documentElement.dataset.theme = d.tema === 'dark' ? 'dark' : 'light'; if (d.n < n) return; // arada kaydedilen var, sonraki durum beklenir
    const z = JSON.stringify([d.kayit, d.bagli, d.kim, d.uid]); if (z === son) return; son = z; bagli = d.bagli; ben = d.uid; S.kim = d.kim || 'Eczane'; al(d.kayit); hazir = true; tazele();
  });
  const canli = () => { const t = Date.now(); if (t - canli.t > 5000) { canli.t = t; yol({}, 'canli'); } }; canli.t = 0;
  if (PANEL) for (const k of ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart']) addEventListener(k, canli, { passive: true });
  return { gonder, uid: () => ben, basla: () => { if (PANEL) yol({}, 'hazir'); }, kopyala: m => yol({ metin: m }, 'kopyala'),
    yer: a => a + (PANEL && bagli ? ' panele bağlı bütün cihazlarda ortaktır.' : ' yalnız bu cihazda durur.') };
})();
