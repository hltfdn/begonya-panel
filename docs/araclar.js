// Yazdırılan resimlerde kullanılan logo ve ortak yazdırma.
const logoR = new Image(); logoR.src = 'logo.png';
// Resmi tam sayfa A4 PDF yapar; sayfanın yönü resme uyar.
// c: tuval ya da çok sayfalı belgeler için sırayla tuval üreten işlevler.
async function pdfYap(c) {
  const l = [].concat(c), e = new TextEncoder(), p = [], yer = []; let n = 0; const ek = x => { const u = typeof x === 'string' ? e.encode(x) : x; p.push(u); n += u.length; }, nesne = (...x) => { yer.push(n); ek(yer.length + ' 0 obj\n'); x.forEach(ek); ek('\nendobj\n'); };
  ek('%PDF-1.4\n'); nesne('<</Type/Catalog/Pages 2 0 R>>'); nesne(`<</Type/Pages/Kids[${l.map((_, i) => 3 + i * 3 + ' 0 R').join(' ')}]/Count ${l.length}>>`);
  for (let i = 0; i < l.length; i++) { const k = 3 + i * 3, s = typeof l[i] === 'function' ? l[i]() : l[i], b = await new Promise(q => s.toBlob(q, 'image/jpeg', .93)), jpg = new Uint8Array(await b.arrayBuffer()), [w, h] = s.width > s.height ? [841.89, 595.28] : [595.28, 841.89], cz = `q ${w} 0 0 ${h} 0 0 cm /R Do Q`;
    nesne(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${w} ${h}]/Resources<</XObject<</R ${k + 1} 0 R>>>>/Contents ${k + 2} 0 R>>`); nesne(`<</Type/XObject/Subtype/Image/Width ${s.width}/Height ${s.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpg.length}>>\nstream\n`, jpg, '\nendstream'); nesne(`<</Length ${cz.length}>>\nstream\n${cz}\nendstream`); if (typeof l[i] === 'function') s.width = s.height = 0; }
  const x = n, m = yer.length + 1; ek(`xref\n0 ${m}\n0000000000 65535 f \n` + yer.map(q => String(q).padStart(10, '0') + ' 00000 n \n').join('') + `trailer\n<</Size ${m}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`); return new Uint8Array(await new Blob(p).arrayBuffer());
}
async function pdfAl(c, ad) { const q = await api.pdf(await pdfYap(c), ad); if (q.error) toast(q.error); else if (!q.canceled && !D.mobile) toast('PDF kaydedildi'); }
// Yatay sayfa kâğıda yan çevrilerek basılır; böylece yazıcının yön ayarı ne olursa olsun A4'ü doldurur.
async function yazdir(c) {
  document.getElementById('baski')?.remove(); const yan = c.width > c.height, k = document.createElement('canvas'), g = k.getContext('2d'); k.width = yan ? c.height : c.width; k.height = yan ? c.width : c.height; if (yan) { g.translate(k.width, 0); g.rotate(Math.PI / 2); } g.drawImage(c, 0, 0);
  const b = el('div', { id: 'baski' }, k); document.body.append(b); const q = await api.yazdir(); b.remove(); if (q.error) toast(q.error);
}
const pdfDugme = (al, ad, c) => el('button', { type: 'button', className: c, onclick: () => pdfAl(al(), ad) }, 'PDF kaydet');
const baskiDugme = (al, ad) => [el('button', { type: 'button', className: 'btn pri', onclick: () => onizle(al(), ad) }, D.mobile ? 'Önizle' : 'Önizle ve yazdır'), pdfDugme(al, ad, 'btn')];
// Basılacak sayfanın önizlemesi. Resme basınca büyür.
function onizle(c, ad) {
  const k = document.createElement('canvas'); k.width = c.width; k.height = c.height; k.getContext('2d').drawImage(c, 0, 0); k.setAttribute('role', 'img'); k.setAttribute('aria-label', c.getAttribute('aria-label') || 'Sayfa önizlemesi');
  const kut = el('div', { className: 'onk', title: 'Büyütmek için basın', onclick: () => kut.classList.toggle('bk') }, k), d = el('dialog', { className: 'oni' }, el('h2', { tabIndex: -1, autofocus: true }, 'Önizleme'), el('p', { className: 'hint' }, (c.width > c.height ? 'A4, yatay.' : 'A4, dikey.') + ' Büyütmek için sayfaya basın.'), kut,
    el('div', { className: 'row end' }, el('button', { type: 'button', className: 'btn', onclick: () => d.close() }, 'Kapat'), pdfDugme(() => k, ad, D.mobile ? 'btn pri' : 'btn'), D.mobile ? null : el('button', { type: 'button', className: 'btn pri', onclick: () => yazdir(k) }, 'Yazdır')));
  d.onclose = () => d.remove(); document.body.append(d); d.showModal();
}
// Boş tuval ve ortak yazı yardımcıları.
function tuval(en, boyu) {
  const c = el('canvas', { className: 'czg', role: 'img' }), W = c.width = en, H = c.height = boyu, x = c.getContext('2d'), SANS = '"Segoe UI",system-ui,sans-serif', SERIF = '"Palatino Linotype",Palatino,"Book Antiqua",Georgia,serif';
  const oval = (r, a, b, w, h, k) => { x.fillStyle = r; x.beginPath(); x.roundRect(a, b, w, h, k); x.fill(); };
  // Metni alana sığana kadar küçültür. hiza: left, center, right.
  const yaz = (s, a, b, w, h, boy, renk, o = {}) => { s = String(s); x.textAlign = o.hiza || 'center'; x.textBaseline = 'middle'; for (let q = boy; q >= 14; q -= 2) { x.font = (o.kalin || 700) + ' ' + q + 'px ' + (o.serif ? SERIF : SANS); const l = []; let z = ''; for (const k of s.split(/\s+/)) { const t = z ? z + ' ' + k : k; if (z && x.measureText(t).width > w) { l.push(z); z = k; } else z = t; } l.push(z); if (q > 14 && (l.length * q * 1.2 > h || l.some(t => x.measureText(t).width > w))) continue; x.fillStyle = renk; l.forEach((t, i) => x.fillText(t, a, b + (i - (l.length - 1) / 2) * q * 1.2)); return; } };
  return { c, x, W, H, yaz, oval };
}
// Vitrin görünümünde yatay A4 sayfa: bordo zemin, logo, başlık ve eczane rafı. İçerik çağıran tarafından çizilir.
function vitrinSayfa(baslik, alt) {
  const { c, x, W, H, yaz, oval } = tuval(2480, 1754), B = '#82252e', YE = '#3d5a4d', AL = '#d9a35b', KR = '#fffaf2'; c.setAttribute('aria-label', baslik + ', ' + alt);
  const z = x.createLinearGradient(0, 0, W, H); z.addColorStop(0, '#5c1420'); z.addColorStop(.55, '#8a2331'); z.addColorStop(1, '#6a1825'); x.fillStyle = z; x.fillRect(0, 0, W, H);
  [['kavanoz', 1846, 1.42], ['damla', 1990, 1.3], ['havan', 2164, 1.35], ['sise', 2340, 1.4]].forEach(([n, a, k]) => { const [g, i] = RAF[n]; x.save(); x.translate(a, 336); x.scale(k, k); x.lineCap = x.lineJoin = 'round'; x.fillStyle = 'rgba(255,243,226,.1)'; x.strokeStyle = '#f3cf9d'; x.lineWidth = 4 / k; const p = new Path2D(g); x.fill(p); x.stroke(p); x.lineWidth = 2.8 / k; x.stroke(new Path2D(i)); x.restore(); }); x.fillStyle = AL; x.fillRect(1740, 337, W - 1800, 5);
  oval(KR, 60, 44, 390, 296, 48); x.strokeStyle = AL; x.lineWidth = 4; x.beginPath(); x.roundRect(73, 57, 364, 270, 37); x.stroke(); if (logoR.complete && logoR.naturalWidth) { const w = 216 * logoR.naturalWidth / logoR.naturalHeight; x.drawImage(logoR, 255 - w / 2, 84, w, 216); }
  yaz(baslik, 520, 148, 1170, 170, 150, KR, { hiza: 'left', serif: 1 }); x.fillStyle = AL; x.fillRect(526, 260, 90, 6); yaz(alt, 644, 264, 1050, 76, 56, '#f3c9b4', { hiza: 'left', kalin: 600 });
  return { c, x, W, H, yaz, oval, B, YE, AL, KR, kart(a, b, w, h, r = KR) { x.save(); x.shadowColor = 'rgba(40,5,12,.45)'; x.shadowBlur = 30; x.shadowOffsetY = 12; oval(r, a, b, w, h, 28); x.restore(); } };
}
// Tablo sayfası. bas: [[başlık, genişlik payı]], satir: [[metin ya da {t, r, k, z}]]. Uzun tablo yan yana iki bölüme ayrılır.
function tabloSayfa(baslik, alt, bas, satir, { bol = 1, not = '' } = {}) {
  const s = vitrinSayfa(baslik, alt), { x, W } = s, ara = 40, y0 = 400, h = 1230, en = (W - 120 - (bol - 1) * ara) / bol, n = Math.ceil(satir.length / bol) || 1, sh = Math.min(n < 6 ? 200 : 150, (h - 90) / n), pay = bas.reduce((t, b) => t + b[1], 0);
  for (let p = 0; p < bol; p++) { const a = 60 + p * (en + ara), l = satir.slice(p * n, (p + 1) * n); if (!l.length) break; s.kart(a, y0, en, 90 + sh * l.length + 14); x.save(); x.beginPath(); x.roundRect(a, y0, en, 90 + sh * l.length + 14, 28); x.clip(); x.fillStyle = s.YE; x.fillRect(a, y0, en, 84);
    l.forEach((r, i) => { const y = y0 + 90 + i * sh; if (i % 2) { x.fillStyle = '#f6ecdf'; x.fillRect(a, y, en, sh); } let q = a; r.forEach((v, j) => { const w = en * bas[j][1] / pay, o = v && typeof v === 'object' ? v : { t: v ?? '' }; if (o.z) { x.fillStyle = o.z; x.fillRect(q, y, w, sh); } s.yaz(o.t, j ? q + w / 2 : q + 26, y + sh / 2, w - (j ? 20 : 40), sh - 4, Math.min(sh > 110 ? 52 : 44, sh * .62), o.r || '#2a1a1a', { hiza: j ? 'center' : 'left', kalin: o.k || !j ? 700 : 500 }); q += w; }); });
    let q = a; bas.forEach(([t, g], j) => { const w = en * g / pay; s.yaz(t, j ? q + w / 2 : q + 26, y0 + 43, w - 20, 70, 34, '#fff', { hiza: j ? 'center' : 'left' }); q += w; }); x.restore(); }
  if (not) s.yaz(not, W / 2, 1693, W - 200, 60, 34, s.KR, { kalin: 600 }); return s.c;
}
// Araçlar sekmesi: hesaplayıcı, afiş ve hazır mesajlar.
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
  // Hazır mesajlar: metin seçilir, düzeltilir ve WhatsApp'ta açılır. Numara ve mesaj hiçbir yere kaydedilmez.
  const MES = { geldi: ['İlacınız geldi', 'Merhaba, siparişiniz eczanemize ulaştı. Uygun olduğunuzda teslim alabilirsiniz.\n\nBegonya Eczanesi'], hazir: ['Reçeteniz hazır', 'Merhaba, reçeteniz hazırlandı. Uygun olduğunuzda teslim alabilirsiniz.\n\nBegonya Eczanesi'], yarin: ['Siparişiniz yarın gelecek', 'Merhaba, siparişinizi verdik. Yarın eczanemizde olmasını bekliyoruz, gelince haber vereceğiz.\n\nBegonya Eczanesi'], yok: ['Ürün şu an yok', 'Merhaba, sorduğunuz ürün şu anda depolarda bulunmuyor. Gelince size haber vermemizi ister misiniz?\n\nBegonya Eczanesi'], nobet: ['Bu gece nöbetçiyiz', 'Merhaba, bu gece nöbetçiyiz. Sabaha kadar açığız.\n\nBegonya Eczanesi'], rapor: ['Raporunuz bitiyor', 'Merhaba, raporunuzun süresi dolmak üzere. Yenilemek için hekiminize başvurmanızı hatırlatmak istedik.\n\nBegonya Eczanesi'] };
  let mk = 'geldi', mm = null, mt = '';
  function mesaj() {
    const oz = Defter.mesajlar(), ozel = oz.find(q => q.id === mk); if (mm === null) mm = ozel ? ozel.metin : (MES[mk] ||= MES.geldi)[1];
    const s = options(mk, [...Object.entries(MES).map(([k, v]) => [k, v[0]]), ...oz.map(q => [q.id, q.ad])]), m = el('textarea', { value: mm, rows: 7, maxLength: 700, oninput: () => { mm = m.value; } }), t = el('input', { type: 'tel', value: mt, maxLength: 20, placeholder: '05xx xxx xx xx', autocomplete: 'off', oninput: () => { mt = t.value; } }); s.onchange = () => { mk = s.value; mm = null; ciz(); };
    return el('div', { className: 'rk mes' }, field('Hazır mesaj', s), field('Mesaj', m), field('Telefon (boş bırakırsanız kişiyi WhatsApp’ta seçersiniz)', t), el('p', { className: 'hint' }, 'Mesaja ilaç veya hastalık adı yazmayın. Numara kaydedilmez.'),
      el('div', { className: 'row' }, el('button', { type: 'button', className: 'btn pri', onclick: async () => { if (!mm.trim()) return toast('Mesajı yazın.'); const q = await api.wa(mt, mm); toast(q.error || 'WhatsApp açılıyor'); if (!q.error) { mt = ''; t.value = ''; } } }, 'WhatsApp’ta aç'), el('button', { type: 'button', className: 'btn', onclick: async () => { const q = await api.kopyala(mm); toast(q.error || 'Mesaj kopyalandı'); } }, 'Metni kopyala')),
      el('div', { className: 'row' }, el('button', { type: 'button', className: 'lnk', onclick: () => { const a = el('input', { maxLength: 60, value: ozel?.ad || '' }); modal('Hazır mesajlara ekle', [field('Mesajın adı', a)], async () => { if (!a.value.trim()) return 'Bir ad yazın.'; const id = ozel?.id || uid(), q = await Defter.mesajYaz({ id, ad: a.value.trim(), metin: mm }); if (q.error) return q.error; mk = id; ciz(); toast('Mesaj kaydedildi'); }); } }, ozel ? 'Değişikliği kaydet' : 'Hazır mesajlara ekle'), ozel ? el('button', { type: 'button', className: 'lnk dan', onclick: async () => { if (!await ask('“' + ozel.ad + '” silinsin mi?', 'Sil')) return; await Defter.mesajSil(ozel.id); mk = 'geldi'; mm = null; ciz(); } }, 'Sil') : null));
  }
  function ciz() {
    const box = $('#arac'); if (!box) return; const s = (k, t) => el('button', { role: 'tab', 'aria-selected': String(k === sec), className: k === sec ? 'on' : '', onclick: () => { sec = k; ciz(); } }, t);
    box.replaceChildren(el('div', { className: 'stb', role: 'tablist' }, s('hesap', 'Hesaplayıcı'), s('mesaj', 'Mesajlar'), s('kamp', 'Kampanya'), s('ims', 'İmsakiye'), s('afis', 'Afiş')), sec === 'kamp' ? Kampanya.ekran(() => { if (sec === 'kamp') ciz(); }) : sec === 'ims' ? Imsakiye.ekran(() => { if (sec === 'ims') ciz(); }) : sec === 'mesaj' ? mesaj() : sec === 'afis' ? afis() : el('div', { className: 'rg hg' },
      kart('mf', 'Mal fazlası', 'Örnek: 10 alana 1 bedava', [['Depo fiyatı (bir kutu)'], ['Alınan adet'], ['Bedava adet']]), kart('kar', 'Kâr', 'Satış fiyatını ya da istediğiniz kâr oranını yazın.', [['Alış fiyatı'], ['Satış fiyatı'], ['ya da kâr oranı (%)']]), kart('kdv', 'KDV', 'Tutarın KDV’li ve KDV’siz hâli', [['Tutar'], ['KDV oranı', [['1', '%1'], ['10', '%10'], ['20', '%20']]], ['Yazdığınız tutar', [['dahil', 'KDV dahil'], ['haric', 'KDV hariç']]]])));
    if (sec === 'afis') boya();
  }
  return { ciz, oku, HES, temizle() { sec = 'hesap'; mk = 'geldi'; mm = null; mt = ''; baslik = null; tur = 'nobet'; for (const [k, v] of Object.entries({ kdv: ['', '10', 'dahil'], kar: ['', '', ''], mf: ['', '', ''] })) h[k] = v; } };
})();
