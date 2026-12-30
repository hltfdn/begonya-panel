// Kurlar sayfası ve ana sayfadaki kısa kur şeridi.
const Kurlar = (() => {
  const AD = { 'gram-altin': 'Gram altın', 'gram-has-altin': 'Has altın (gram)', 'ceyrek-altin': 'Çeyrek altın', 'yarim-altin': 'Yarım altın', 'tam-altin': 'Tam altın', 'cumhuriyet-altini': 'Cumhuriyet altını', 'ata-altin': 'Ata altın', '22-ayar-bilezik': '22 ayar bilezik (gram)', '18-ayar-altin': '18 ayar altın (gram)', '14-ayar-altin': '14 ayar altın (gram)', gumus: 'Gümüş (gram)', ons: 'Ons altın ($)',
    USD: 'Dolar', EUR: 'Euro', GBP: 'Sterlin', CHF: 'İsviçre frangı', SAR: 'Suudi riyali', AED: 'BAE dirhemi', CAD: 'Kanada doları', AUD: 'Avustralya doları', CNY: 'Çin yuanı', DKK: 'Danimarka kronu', SEK: 'İsveç kronu', NOK: 'Norveç kronu', JPY: 'Japon yeni', KWD: 'Kuveyt dinarı', RUB: 'Ruble', BGN: 'Bulgar levası' };
  const ALTIN = Object.keys(AD).slice(0, 12), DOVIZ = Object.keys(AD).slice(12), SITE = [['Harem Altın', 'https://www.haremaltin.com/'], ['YGC Kıymetli Madenler', 'http://ygckiymetlimadenler.com/']];
  let r = null, hepsi = false, tutar = '100', birim = 'USD', yon = 'tl', donuyor = false;
  const say = (v, n) => v.toLocaleString('tr-TR', { minimumFractionDigits: n, maximumFractionDigits: n }), kur = v => say(v, v < 10 ? 4 : 2), taze = x => !!x && Date.now() - x.zaman < 3 * 3600e3;
  // Döviz bankadan; banka kuru yoksa ya da eskiyse ve serbest piyasa daha yeniyse oradan. İki kaynak aynı tabloda karışmaz.
  const bankaMi = () => !!r?.b?.k.USD && (taze(r.b) || !r.p?.k.USD || r.p.zaman <= r.b.zaman), dv = () => bankaMi() ? r.b : r?.p, kay = a => a.length === 3 && a !== 'ons' ? dv() : r?.p, al = a => kay(a)?.k[a], eski = a => !taze(kay(a));
  const degisim = f => f === null ? null : el('em', { className: f > 0 ? 'art' : f < 0 ? 'azl' : '' }, (f > 0 ? '▲ ' : f < 0 ? '▼ ' : '') + '%' + say(Math.abs(f), 2));
  const saat = x => { const d = new Date(x.zaman), g = d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }), s = d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }); return g === new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }) ? 'bugün ' + s : g + ' ' + s; };
  async function yukle(zorla) { if (!D || D.guest || donuyor) return; donuyor = true; try { const x = await api.kur(!!zorla); if (!D || D.guest) return; if (!x.error) r = x; else if (!r) r = { hata: x.error }; } finally { donuyor = false; } serit(); if (cur === 'kur') yenile(); if (zorla) toast(r?.hata || 'Kurlar yenilendi'); }
  const ac = () => { cur = 'kur'; $('#q').value = ''; render(); Kapi.basa(); };
  function serit() { const b = $('#kurs'); if (!b) return; b.hidden = !al('USD') && !al('gram-altin'); if (b.hidden) return; b.replaceChildren(...['USD', 'EUR', 'gram-altin', 'ceyrek-altin'].filter(al).map(a => el('button', { type: 'button', onclick: ac, title: 'Kurlar sayfasını aç' }, el('span', {}, AD[a]), el('b', {}, say(al(a)[1], a.length > 3 ? 0 : 2) + ' ₺'), eski(a) ? null : degisim(al(a)[2])))); }
  const satir = (a, resmi) => { const [ali, sa, f] = al(a), t = r.t?.k[a]; return el('tr', {}, el('th', { scope: 'row' }, AD[a], DOVIZ.includes(a) ? el('small', {}, a) : null), el('td', {}, kur(ali)), el('td', {}, el('b', {}, kur(sa))), resmi ? el('td', { className: 'rsm' }, t ? kur(t[1]) : '–') : null, el('td', {}, degisim(f))); };
  const tablo = (ad, kn, x, l, resmi) => el('div', { className: 'krt' }, el('h3', {}, ad), el('p', { className: taze(x) ? 'hint' : 'err' }, kn + ', ' + saat(x) + (taze(x) ? '' : '. Dikkat, bu kurlar eski.')), el('table', {}, el('thead', {}, el('tr', {}, ...['', 'Alış', 'Satış', ...(resmi ? ['Merkez B.'] : []), 'Günlük'].map(x => el('th', { scope: 'col' }, x)))), el('tbody', {}, ...l.map(a => satir(a, resmi)))));
  // Çevirici: yazılan tutarın tablodaki satış kuruyla karşılığı.
  function hesap() { const s = $('#ksn'); if (!s || !al(birim)) return; const n = Arac.oku(tutar), k = al(birim)[1]; s.textContent = !tutar.trim() ? '' : Number.isNaN(n) ? 'Tutarı rakamla yazın.' : yon === 'tl' ? say(n * k, 2) + ' ₺' : say(n / k, 4) + ' ' + (birim.length === 3 ? birim : 'adet/gram'); }
  function cevir() {
    const t = el('input', { id: 'ktt', value: tutar, inputMode: 'decimal', maxLength: 16, oninput: () => { tutar = t.value; hesap(); } }), b = options(birim, [...DOVIZ, ...ALTIN].filter(a => al(a) && a !== 'ons').map(a => [a, AD[a]])), y = options(yon, [['tl', 'TL karşılığı'], ['kur', 'TL ile ne kadar alınır?']]);
    b.onchange = () => { birim = b.value; hesap(); }; y.onchange = () => { yon = y.value; hesap(); };
    return el('div', { className: 'krt kcv' }, el('h3', {}, 'Çevirici'), el('div', { className: 'row' }, field('Tutar', t), field('Birim', b), field('İşlem', y)), el('strong', { id: 'ksn', role: 'status' }), el('p', { className: 'hint' }, 'Tablodaki satış kuruyla hesaplanır.'));
  }
  // Çeviriciye yazı yazılırken yalnızca sonuç yenilenir, alan kaybolmaz.
  function yenile() { if (document.activeElement?.closest?.('.kcv')) return hesap(); ciz(); }
  function ciz() {
    const box = $('#kur'); if (!box) return; if (D.mobile) Kapi.ust({ k: 'kur', renk: 3, ad: 'Kurlar', alt: 'Döviz ve altın', nereye: 'Ana sayfaya dön', geri: () => { cur = 'all'; render(); Kapi.basa(); } });
    const on = ['USD', 'EUR', 'gram-altin', 'ceyrek-altin'].filter(al), au = ALTIN.filter(al), dl = DOVIZ.filter(al);
    if (!on.length) { box.replaceChildren(el('div', { className: 'empty' }, r?.hata || 'Kurlar alınıyor…')); return; } if (!al(birim)) birim = on[0];
    box.replaceChildren(el('section', { className: 'syp kru' }, ...on.map(a => el('div', {}, el('span', {}, AD[a]), el('strong', {}, say(al(a)[1], a.length > 3 ? 0 : 2) + ' ₺'), eski(a) ? null : degisim(al(a)[2])))),
      el('div', { className: 'row kra' }, el('span', { className: r.hata ? 'err' : 'hint' }, r.hata || 'Satış fiyatları. Sayfa açıkken kendiliğinden yenilenir.'), el('span', { className: 'sp' }), el('button', { type: 'button', className: 'btn', onclick: () => yukle(true) }, 'Yenile')),
      el('div', { className: 'krg' }, el('div', {}, au.length ? tablo('Altın', 'Trunçgil Finans', r.p, au) : '', el('div', { className: 'krt' }, el('h3', {}, 'Kuyumcu sitelerinde bak'), el('div', { className: 'row krs' }, ...SITE.map(([a, u]) => el('button', { type: 'button', className: 'btn', onclick: () => api.map(u) }, icon('site'), a))))),
        el('div', {}, dl.length ? tablo('Döviz', bankaMi() ? 'Dünya Katılım' : 'Serbest piyasa (Trunçgil Finans)', dv(), hepsi ? dl : dl.slice(0, 6), true) : '', dl.length > 6 ? el('button', { type: 'button', className: 'lnk', onclick: () => { hepsi = !hepsi; ciz(); } }, hepsi ? 'Daha az göster' : 'Diğer dövizleri göster (' + (dl.length - 6) + ')') : '', cevir())),
      el('p', { className: 'hint' }, (r.t ? 'Merkez Bankası sütunu ' + dayName(r.t.gun, { day: 'numeric', month: 'long' }) + ' tarihli döviz satış kurudur. ' : '') + 'Bilgi içindir; alım satımdan önce kuyumcunuzun veya bankanızın fiyatına bakın.')); hesap();
  }
  return { ciz, yukle, serit, temizle() { r = null; hepsi = false; } };
})();
