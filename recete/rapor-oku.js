// PDF'den çıkan rapor yazısını form alanlarına çevirir. Bulamadığını boş bırakır, tahmin etmez.
const RaporOku = (() => {
  const K = typeof Kurallar !== 'undefined' ? Kurallar : require('./kurallar'), tr = K.tr;
  const KIMLIK = /t\.?\s?c\.?\s*(kimlik|no)|kimlik no|ad[iı]\s*(ve\s*)?soyad|hasta ad|doktor ad|hekim ad|diploma|tescil|telefon|adres|baba ad|anne ad|dogum|doğum|^\s*(prof|doç|uzm|dr)\b/;
  const ETIKET = /^(tani|teshis|teşhis|etkin madde|etken madde|ilaç|ilac|rapor|hekim|doktor|hasta|tesis|brans|branş|onay|imza|düzenleyen|baslangiç|başlangiç|bitis|bitiş|t\.?c)[^:]{0,40}:/;
  const gun = s => { const m = s && s.match(/(\d{1,2})[./-](\d{1,2})[./-](\d{4})/); if (!m) return ''; const [, g, a, y] = m, d = new Date(Date.UTC(+y, a - 1, +g)); return d.getUTCMonth() === a - 1 && d.getUTCDate() === +g ? d.toISOString().slice(0, 10) : ''; };
  // Etiketin satırında, yoksa bir alt satırda tarih arar.
  const tarih = (l, re) => { for (let i = 0; i < l.length; i++) { const m = tr(l[i]).match(re); if (!m) continue; const v = gun(l[i].slice(m.index + m[0].length)) || (/\d{4}/.test(l[i].slice(m.index)) ? '' : gun(l[i + 1])); if (v) return v; } return ''; };
  function oku(yazi, ILAC, BRANS = []) {
    const ham = String(yazi).split(/\r?\n/).map(s => s.replace(/\s+/g, ' ').trim()).filter(Boolean);
    const l = ham.filter(s => !KIMLIK.test(tr(s))).map(s => s.replace(/\b\d{11}\b/g, '[silindi]')), t = tr(l.join('\n')), a = {};
    a.bas = tarih(ham, /(rapor\s*)?(başlangiç|baslangiç|düzenleme)\s*tarihi|rapor tarihi/); a.bit = tarih(ham, /(rapor\s*)?(bitiş|bitis|geçerlilik)\s*(tarihi)?/);
    if (a.bas && !a.bit) { const m = t.match(/rapor\s*süresi\s*:?\s*(\d{1,2})\s*(ay|yil)/); if (m) a.bit = K.ekle(ayEkle(a.bas, +m[1] * (m[2] === 'yil' ? 12 : 1)), -1); }
    const u = /uzman hekim rapor/.test(t), k = /sağlik kurulu rapor|heyet rapor/.test(t); a.kurul = k === u ? '' : k ? '1' : '0';
    const i = /\bilk rapor/.test(t), d = /devam rapor|rapor yenileme|yenilenen rapor/.test(t); a.ilk = i === d ? '' : i ? '1' : '0';
    const tani = l.filter((s, n) => /tani|teşhis|icd/.test(tr(s)) || n && /tani|teşhis|icd/.test(tr(l[n - 1]))), kod = s => [...s.matchAll(/(?:^|[^A-Za-z0-9])([A-TV-Z]\d{2}(?:\.\d{1,2})?)(?![A-Za-z0-9])/g)].map(m => m[1]).filter(x => x !== 'B12');
    a.tani = [...new Set(tani.flatMap(kod))].join(', ');
    const bulunan = Object.entries(ILAC).filter(([, x]) => x.raporlu && t.includes(tr(x.etken))); a.ilaclar = bulunan.map(x => x[0]); a.ilac = bulunan.length === 1 ? bulunan[0][0] : '';
    const doz = k => { const n = l.findIndex(s => tr(s).includes(tr(ILAC[k].etken)) && /\d\s*[x×*]\s*\d|günde \d/.test(tr(s) + ' ' + tr(l[l.indexOf(s) + 1] || ''))); if (n < 0) return ''; for (const s of [l[n], l[n + 1] || '']) { const m = tr(s).match(/(\d+)\s*[x×*]\s*(\d+(?:[.,]\d+)?)(?!\s*(?:mg|ml|mcg|\d))/); if (m) { const v = +m[1] * +m[2].replace(',', '.'); return v > 0 && v <= 24 ? String(v) : ''; } const g = tr(s).match(/günde (\d+)(?! kez)/); if (g) return g[1]; } return ''; };
    a.dozlar = Object.fromEntries(a.ilaclar.map(k => [k, doz(k)])); a.doz = a.ilac ? a.dozlar[a.ilac] : '';
    a.rbrans = BRANS.filter(b => ham.some(s => /brans|branş|uzmanlik|uzmani|klinik|hekim|doktor|dr\.|tabip/.test(tr(s)) && tr(s).includes(tr(b)))).join(', ');
    const n = l.findIndex(s => /^(rapor\s*)?açiklama/.test(tr(s)));
    if (n >= 0) { const c = [l[n].replace(/^[^:]*:?\s*/, (m) => m.includes(':') ? '' : '')]; if (!l[n].includes(':')) c[0] = ''; for (let j = n + 1; j < l.length && !ETIKET.test(tr(l[j])); j++) c.push(l[j]); a.metin = c.filter(Boolean).join(' '); }
    a.metinTam = !!a.metin; a.metin = (a.metin || l.join(' ')).slice(0, 3000);
    return a;
  }
  const ayEkle = (s, n) => { const [y, a, g] = s.split('-').map(Number), son = new Date(Date.UTC(y, a - 1 + n + 1, 0)).getUTCDate(); return new Date(Date.UTC(y, a - 1 + n, Math.min(g, son))).toISOString().slice(0, 10); };

  // pdf.js yalnız gerekince yüklenir. Yayında yanındadır, depoda panelin kopyası kullanılır.
  let yuk; const betik = s => new Promise((r, x) => { const e = document.createElement('script'); e.src = s; e.onload = () => r(s); e.onerror = () => { e.remove(); x(); }; document.head.append(e); });
  const hazir = () => yuk ||= betik('pdf.min.js').catch(() => betik('../app/pdf.min.js')).then(s => { pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(s.replace('pdf.min', 'pdf.worker.min'), document.baseURI).href; }).catch(() => { yuk = null; throw Error('okuyucu'); });
  async function pdf(dosya) {
    if (dosya.size > 15e6) throw Error('buyuk'); await hazir();
    const g = pdfjsLib.getDocument({ data: new Uint8Array(await dosya.arrayBuffer()), isEvalSupported: false }); // dosya içindeki kod çalışmasın
    try { const d = await g.promise, c = []; if (d.numPages > 20) throw Error('uzun');
      for (let p = 1; p <= d.numPages; p++) { const s = [], { items } = await (await d.getPage(p)).getTextContent();
        for (const i of items) { if (!i.str.trim()) continue; const y = i.transform[5], r = s.find(q => Math.abs(q.y - y) < 3.5); (r || (s.push({ y, p: [] }), s.at(-1))).p.push(i); }
        for (const r of s.sort((a, b) => b.y - a.y)) { let o = '', son = null; for (const i of r.p.sort((a, b) => a.transform[4] - b.transform[4])) { o += (son !== null && i.transform[4] - son > 1 ? ' ' : '') + i.str; son = i.transform[4] + i.width; } c.push(o); } }
      const m = c.join('\n'); if (m.replace(/\s/g, '').length < 30) throw Error('tarama'); return m;
    } finally { g.destroy(); }
  }
  const HATA = { buyuk: 'Dosya 15 MB’tan büyük.', uzun: 'Dosya 20 sayfadan uzun. Yalnız raporu yükleyin.', tarama: 'Bu PDF fotoğraf ya da tarama, içindeki yazı okunamıyor. Bilgileri elle yazın.', okuyucu: 'PDF okuyucu açılamadı. Yeniden deneyin.' };
  const hata = e => HATA[e?.message] || (e?.name === 'PasswordException' ? 'PDF şifreli. Şifresiz halini yükleyin.' : 'Bu dosya okunamadı. PDF olduğundan emin olun.');
  return { oku, pdf, hata };
})();
if (typeof module !== 'undefined') module.exports = RaporOku;
