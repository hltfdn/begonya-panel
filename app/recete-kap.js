// Reçete kontrol bölümü kendi sayfasında (recete/) çalışır; burası onu panelin içinde gösterir ve ortak kayıtları taşır.
const Recete = (() => {
  let f = null, n = 0, is = 0, sira = Promise.resolve();
  const yol = d => f?.contentWindow?.postMessage({ begonya: 1, ...d }, '*'), ID = /^rct[okutm]-[\w-]{4,55}$/;
  // Sıradaki kayıtlar bitmeden durum gönderilmez, ekrandaki yeni kayıt geri silinmiş gibi görünmez.
  const yolla = () => { if (!f || is || !D || D.guest) return; yol({ t: 'durum', n, kim: D.user.full || D.user.name || '', uid: D.user.id, tema: S().settings.theme, bagli: Defter.bagli(), kayit: Defter.receteler().map(({ id, tur, ad, veri, kim, ilk, u }) => ({ id, tur, ad, veri, kim, ilk, u })) }); };
  function yap(d) {
    const s = f, k = d.kayit, yaz = d.t === 'yaz'; if (!ID.test(yaz ? k?.id : d.id)) return; is++; const m = yaz && { id: k.id, k: 'recete', tur: k.tur, ad: k.ad, veri: k.veri };
    sira = sira.then(async () => { if (s !== f) return; const q = m && String(m.veri).length > 6000 ? { error: 'Yazı çok uzun, kaydedilmedi.' } : await Defter.receteYap(...(m ? ['defterYaz', m] : ['defterSil', d.id])); if (q.error && s === f) toast(q.error); }).catch(() => {}).finally(() => { if (s !== f) return; is--; n = d.n; yolla(); });
  }
  addEventListener('message', async e => {
    const d = e.data; if (!f || e.source !== f.contentWindow || !d || d.begonya !== 1 || !D || D.guest) return;
    if (d.t === 'hazir') { n = 0; yolla(); Defter.yukle(); } else if (d.t === 'canli') seen = Date.now();
    else if (d.t === 'kopyala') { const q = await api.kopyala(String(d.metin)); yol({ t: 'bilgi', yazi: q.error || 'Kopyalandı' }); } else if (d.t === 'yaz' || d.t === 'sil') yap(d);
  });
  function goster(acik) {
    const k = $('#recete'); k.hidden = !acik; if (!acik) return;
    if (!f) { f = el('iframe', { src: 'recete/index.html?panel=1', title: 'Reçete kontrol' }); k.replaceChildren(f); } else yolla();
  }
  // Zilde görünenler: ekipten gelen mesaj ve süresi dolan rapor.
  function uyari() {
    if (!D || D.guest || !gorunur('recete')) return []; const l = [], ac = () => { cur = 'recete'; $('#q').value = ''; render(); }, b = Date.parse(dayKey()), oku = x => { try { return JSON.parse(x.veri); } catch { return {}; } };
    let biten = 0; for (const x of Defter.receteler()) { const v = oku(x); if (x.tur === 'Takip' && !v.haber) { const g = (Date.parse(v.son) - b) / 864e5; if (g <= 7 && g > -60) biten++; } else if (x.tur === 'Mesaj' && v.uid !== D.user.id && Date.now() - x.ilk < 7 * 864e5) l.push({ id: 'rm-' + x.id, t: 'Reçete mesajı, ' + x.kim + ': ' + String(v.yazi || '').slice(0, 80), u: false, k: 'recete', c: 0, f: ac, zil: 1 }); }
    if (biten) l.push({ id: 'rr' + biten + '-' + dayKey(), t: biten + ' ilaç raporunun süresi doluyor ya da doldu', u: false, k: 'recete', c: 0, f: ac });
    return l;
  }
  return { goster, yolla, uyari, temizle() { f = null; is = n = 0; sira = Promise.resolve(); $('#recete').replaceChildren(); $('#recete').hidden = true; } };
})();
