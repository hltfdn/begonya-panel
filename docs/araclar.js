// Yazdırılan resimlerde kullanılan logo ve ortak yazdırma.
const logoR = new Image(); logoR.src = 'logo.png';
// Resmi tam sayfa A4 PDF yapar; sayfanın yönü resme uyar.
async function pdfYap(c) {
  const b = await new Promise(k => c.toBlob(k, 'image/jpeg', .93)), jpg = new Uint8Array(await b.arrayBuffer()), yatay = c.width > c.height, [w, h] = yatay ? [841.89, 595.28] : [595.28, 841.89], e = new TextEncoder(), p = [], yer = []; let n = 0;
  const ek = x => { const u = typeof x === 'string' ? e.encode(x) : x; p.push(u); n += u.length; }, nesne = (...x) => { yer.push(n); ek(yer.length + ' 0 obj\n'); x.forEach(ek); ek('\nendobj\n'); }, cz = `q ${w} 0 0 ${h} 0 0 cm /R Do Q`;
  ek('%PDF-1.4\n'); nesne('<</Type/Catalog/Pages 2 0 R>>'); nesne('<</Type/Pages/Kids[3 0 R]/Count 1>>'); nesne(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${w} ${h}]/Resources<</XObject<</R 4 0 R>>>>/Contents 5 0 R>>`);
  nesne(`<</Type/XObject/Subtype/Image/Width ${c.width}/Height ${c.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpg.length}>>\nstream\n`, jpg, '\nendstream'); nesne(`<</Length ${cz.length}>>\nstream\n${cz}\nendstream`);
  const x = n; ek('xref\n0 6\n0000000000 65535 f \n' + yer.map(q => String(q).padStart(10, '0') + ' 00000 n \n').join('') + `trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`); return new Uint8Array(await new Blob(p).arrayBuffer());
}
async function pdfAl(c, ad) { const q = await api.pdf(await pdfYap(c), ad); if (q.error) toast(q.error); else if (!q.canceled && !D.mobile) toast('PDF kaydedildi'); }
// Yatay sayfa kâğıda yan çevrilerek basılır; böylece yazıcının yön ayarı ne olursa olsun A4'ü doldurur.
async function yazdir(c) {
  document.getElementById('baski')?.remove(); const yan = c.width > c.height, k = document.createElement('canvas'), g = k.getContext('2d'); k.width = yan ? c.height : c.width; k.height = yan ? c.width : c.height; if (yan) { g.translate(k.width, 0); g.rotate(Math.PI / 2); } g.drawImage(c, 0, 0);
  const b = el('div', { id: 'baski' }, k); document.body.append(b); const q = await api.yazdir(); b.remove(); if (q.error) toast(q.error);
}
const pdfDugme = (al, ad, c) => el('button', { type: 'button', className: c, onclick: () => pdfAl(al(), ad) }, D.mobile ? 'Kaydet, paylaş, yazdır' : 'PDF indir');
const baskiDugme = (al, ad) => [el('button', { type: 'button', className: 'btn pri', onclick: () => onizle(al(), ad) }, D.mobile ? 'Önizle' : 'Önizle ve yazdır'), pdfDugme(al, ad, 'btn')];
// Basılacak sayfanın önizlemesi. Resme basınca büyür.
function onizle(c, ad) {
  const k = document.createElement('canvas'); k.width = c.width; k.height = c.height; k.getContext('2d').drawImage(c, 0, 0); k.setAttribute('role', 'img'); k.setAttribute('aria-label', c.getAttribute('aria-label') || 'Sayfa önizlemesi');
  const kut = el('div', { className: 'onk', title: 'Büyütmek için basın', onclick: () => kut.classList.toggle('bk') }, k), d = el('dialog', { className: 'oni' }, el('h2', { tabIndex: -1, autofocus: true }, 'Önizleme'), el('p', { className: 'hint' }, (c.width > c.height ? 'A4, yatay.' : 'A4, dikey.') + ' Büyütmek için sayfaya basın.'), kut,
    el('div', { className: 'row end' }, el('button', { type: 'button', className: 'btn', onclick: () => d.close() }, 'Kapat'), pdfDugme(() => k, ad, D.mobile ? 'btn pri' : 'btn'), D.mobile ? null : el('button', { type: 'button', className: 'btn pri', onclick: () => yazdir(k) }, 'Yazdır')));
  d.onclose = () => d.remove(); document.body.append(d); d.showModal();
}
// Araçlar sekmesi: hesaplayıcı ve yazdırılabilir afiş.
const Arac = (() => {
  let sec = 'hesap', tur = 'nobet', baslik = null, yazi = null; const h = { kdv: ['', '10', 'dahil'], kar: ['', '', ''], mf: ['', '', ''] };
  // "1.250,50", "1250.5" ve "1250,5" biçimlerini okur.
  const oku = s => { s = String(s).replace(/[\s₺]/g, ''); if (!s) return NaN; if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.'); else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, ''); return /^\d*\.?\d+$|^\d+\.$/.test(s) ? Number(s) : NaN; };
  const tl = v => v.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ₺', yz = v => '%' + v.toLocaleString('tr-TR', { maximumFractionDigits: 1 });
  const HES = {
    kdv: ([t, o, d]) => { t = oku(t); if (!(t >= 0)) return []; o = +o / 100; const net = d === 'dahil' ? t / (1 + o) : t; return [['KDV’siz', tl(net)], ['KDV', tl(net * o)], ['KDV’li', tl(net * (1 + o))]]; },
    kar: ([a, s, y]) => { a = oku(a); s = oku(s); y = oku(y); if (!(a > 0)) return []; if (s > 0) return [['Kâr', (s < a ? '−' : '') + tl(Math.abs(s - a))], ['Alışa göre', (s < a ? '−' : '') + yz(Math.abs(s - a) / a * 100)], ['Satışa göre', (s < a ? '−' : '') + yz(Math.abs(s - a) / s * 100)]]; return y >= 0 ? [['Satış fiyatı', tl(a * (1 + y / 100))], ['Kâr', tl(a * y / 100)]] : []; },
    mf: ([f, a, b]) => { f = oku(f); a = oku(a); b = oku(b); if (!(f > 0 && a > 0 && b >= 0)) return []; return [['Bir kutunun gerçek maliyeti', tl(f * a / (a + b))], ['İndirim karşılığı', yz(b / (a + b) * 100)], ['Toplam ödeme', tl(f * a)]]; }
  };
  function kart(k, ad, alt, alanlar) {
    const son = el('div', { className: 'hs', role: 'status' }), yaz = () => { const l = HES[k](h[k]); son.replaceChildren(...(l.length ? l.map(([a, v]) => el('div', {}, el('span', {}, a), el('strong', {}, v))) : [el('span', {}, 'Rakamları yazınca sonuç burada görünür.')])); };
    const f = alanlar.map(([t, s], i) => { const e = s ? options(h[k][i], s) : el('input', { value: h[k][i], inputMode: 'decimal', maxLength: 20 }); e.oninput = () => { h[k][i] = e.value; yaz(); }; return field(t, e); }); yaz();
    return el('section', { className: 'rk' }, el('div', { className: 'rh' }, el('div', {}, el('h3', {}, ad), el('p', {}, alt))), ...f, son);
  }
  const uzun = t => new Date(t + 'T12:00:00Z').toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' });
  const AFIS = {
    nobet: ['Nöbetçi eczaneler', () => { const l = (duty?.gunler || {})[dayKey()] || []; return ['Bugün nöbetçi eczaneler', uzun(dayKey()) + '\n\n' + (l.length ? l.map(e => title(e.ad) + '\n' + title(e.adres) + '\n' + e.tel + (e.ilce ? ' (' + e.ilce + ')' : '')).join('\n\n') : 'Nöbet listesi henüz alınamadı.')]; }],
    bizde: ['Nöbetçiyiz', () => ['Bu gece nöbetçiyiz', uzun(dayKey()) + '\n\nSabaha kadar açığız.\nLütfen zile basın.']],
    tatil: ['Kapalıyız', () => ['Kapalıyız', 'Resmi tatil nedeniyle bugün kapalıyız.\n\nNöbetçi eczaneleri Bursa Eczacı Odası sayfasından öğrenebilirsiniz.\n\nAnlayışınız için teşekkür ederiz.']],
    duyuru: ['Duyuru', () => ['Değerli misafirlerimiz', 'Duyurunuzu buraya yazın.']]
  };
  // Afiş A4 oranında bir resim olarak çizilir; ekrandaki görüntü yazdırılanla aynıdır.
  const im = logoR; im.addEventListener('load', () => { if (document.getElementById('afis')) boya(); });
  function sar(g, metin, en) { const o = []; for (const p of metin.split('\n')) { let s = ''; for (const w of p.split(/\s+/)) { const t = s ? s + ' ' + w : w; if (s && g.measureText(t).width > en) { o.push(s); s = w; } else s = t; } o.push(s); } return o; }
  function boya() {
    const c = $('#afis'); if (!c) return; const g = c.getContext('2d'), W = c.width = 1240, H = c.height = 1754; g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.strokeStyle = '#a4333a'; g.lineWidth = 10; g.strokeRect(45, 45, W - 90, H - 90); g.lineWidth = 2; g.strokeRect(64, 64, W - 128, H - 128);
    const logo = im.complete && im.naturalWidth ? im : null; if (logo) { const w = 460, y = w * logo.height / logo.width; g.drawImage(logo, (W - w) / 2, 120, w, y); } const ust = 120 + (logo ? 460 * logo.height / logo.width : 0) + 70, alt = H - 130; g.textAlign = 'center'; g.textBaseline = 'top';
    // Yazı alana sığana kadar küçültülür.
    for (let b = 100; b >= 30; b -= 5) { const f1 = '700 ' + b + 'px "Segoe UI",system-ui,sans-serif', bs = Math.round(b * .52), f2 = '400 ' + bs + 'px "Segoe UI",system-ui,sans-serif'; g.font = f1; const a = sar(g, baslik, W - 220), ta = Math.max(0, ...a.map(s => g.measureText(s).width)); g.font = f2; const m = sar(g, yazi, W - 240), tm = Math.max(0, ...m.map(s => g.measureText(s).width)), boy = a.length * b * 1.2 + 50 + m.reduce((t, s) => t + (s ? bs * 1.4 : bs * .8), 0);
      if ((ust + boy > alt || Math.max(ta, tm) > W - 200) && b > 30) continue; let y = ust + Math.max(0, (alt - ust - boy) / 3); g.fillStyle = '#a4333a'; g.font = f1; for (const s of a) { g.fillText(s, W / 2, y); y += b * 1.2; } y += 50; g.fillStyle = '#2a2422'; g.font = f2; for (const s of m) { if (s) g.fillText(s, W / 2, y); y += s ? bs * 1.4 : bs * .8; } break; }
  }
  function afis() {
    if (baslik === null) [baslik, yazi] = AFIS[tur][1](); const b = el('input', { value: baslik, maxLength: 80, oninput: () => { baslik = b.value; boya(); } }), y = el('textarea', { value: yazi, rows: 9, maxLength: 900, oninput: () => { yazi = y.value; boya(); } });
    const t = options(tur, Object.entries(AFIS).map(([k, v]) => [k, v[0]])); t.onchange = () => { tur = t.value; baslik = null; ciz(); };
    return el('div', { className: 'af' }, el('div', { className: 'rk' }, field('Hazır yazı', t), field('Başlık', b), field('Yazı', y), el('div', { className: 'row' }, ...baskiDugme(() => $('#afis'), 'begonya-afis'))), el('canvas', { id: 'afis', role: 'img', 'aria-label': 'Afiş önizlemesi' }));
  }
  function ciz() {
    const box = $('#arac'); if (!box) return; const s = (k, t) => el('button', { role: 'tab', 'aria-selected': String(k === sec), className: k === sec ? 'on' : '', onclick: () => { sec = k; ciz(); } }, t);
    box.replaceChildren(el('div', { className: 'stb', role: 'tablist' }, s('hesap', 'Hesaplayıcı'), s('afis', 'Afiş')), sec === 'afis' ? afis() : el('div', { className: 'rg hg' },
      kart('mf', 'Mal fazlası', 'Örnek: 10 alana 1 bedava', [['Depo fiyatı (bir kutu)'], ['Alınan adet'], ['Bedava adet']]), kart('kar', 'Kâr', 'Satış fiyatını ya da istediğiniz kâr oranını yazın.', [['Alış fiyatı'], ['Satış fiyatı'], ['ya da kâr oranı (%)']]), kart('kdv', 'KDV', 'Tutarın KDV’li ve KDV’siz hâli', [['Tutar'], ['KDV oranı', [['1', '%1'], ['10', '%10'], ['20', '%20']]], ['Yazdığınız tutar', [['dahil', 'KDV dahil'], ['haric', 'KDV hariç']]]])));
    if (sec === 'afis') boya();
  }
  return { ciz, oku, HES, temizle() { sec = 'hesap'; baslik = null; tur = 'nobet'; for (const [k, v] of Object.entries({ kdv: ['', '10', 'dahil'], kar: ['', '', ''], mf: ['', '', ''] })) h[k] = v; } };
})();
