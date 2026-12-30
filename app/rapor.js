// Raporlar sekmesi: rakamlar ana süreçten gelir, burada yalnızca çizilir. Metinler textContent ile yazılır.
const Rapor = (() => {
  const AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'], KISA = AY.map(a => a.slice(0, 3)), ET = () => D.mobile ? AY.map(a => a[0]) : KISA;
  const tl = v => Math.round(v).toLocaleString('tr-TR') + ' ₺', sayi = v => Math.round(v).toLocaleString('tr-TR');
  const kisa = v => { const a = Math.abs(v), f = (x, n) => x.toLocaleString('tr-TR', { maximumFractionDigits: n }); return a >= 1e6 ? f(v / 1e6, a >= 1e7 ? 1 : 2) + ' Mn' : a >= 1e3 ? f(v / 1e3, 0) + ' B' : f(v, 0); };
  const yuzde = (a, b) => b ? (a - b) / b : null, top = a => a.reduce((x, y) => x + y, 0);
  let gun0 = '', r = null, sec = null, busy = false, yer = '', sy = null, syAy = ''; const tablo = new Set();
  // Kart: başlık, açıklama, grafik ve aynı rakamların tablosu.
  function kart(k, ad, alt, ciz, bas, satir, wide) {
    const ac = tablo.has(k);
    return el('section', { className: 'rk' + (wide ? ' wide' : '') }, el('div', { className: 'rh' }, el('div', {}, el('h3', {}, ad), alt ? el('p', {}, alt) : null),
      el('button', { className: 'lnk', 'aria-pressed': String(ac), onclick: () => { ac ? tablo.delete(k) : tablo.add(k); ciz1(); } }, ac ? 'Grafik' : 'Tablo')),
      ac ? el('div', { className: 'rt' }, el('table', {}, el('thead', {}, el('tr', {}, ...bas.map(b => el('th', {}, b)))), el('tbody', {}, ...satir.map(s => el('tr', {}, ...s.map((x, i) => el(i ? 'td' : 'th', {}, x))))))) : ciz());
  }
  const adim = m => { const h = m / 4, p = 10 ** Math.floor(Math.log10(h || 1)); return [1, 2, 2.5, 5, 10].map(x => x * p).find(x => x >= h); };
  const ipucu = (e, bas, sat) => {
    const goster = () => { const t = $('#rtip'), b = e.getBoundingClientRect(); t.replaceChildren(el('b', {}, bas), ...sat.map(([a, v, c]) => el('span', {}, c ? el('i', { className: c }) : null, el('em', {}, a), el('strong', {}, v)))); t.hidden = false;
      const w = t.offsetWidth, h = t.offsetHeight; t.style.left = Math.max(8, Math.min(innerWidth - w - 8, b.left + b.width / 2 - w / 2)) + 'px'; t.style.top = Math.max(8, b.top - h - 6) + 'px'; };
    e.onpointerenter = goster; e.onfocus = goster; e.onpointerleave = e.onblur = () => { $('#rtip').hidden = true; }; e.tabIndex = 0; e.setAttribute('aria-label', bas + ': ' + sat.map(s => s[0] + ' ' + s[1]).join(', ')); return e;
  };
  // Sütun grafiği. seri: [{ad, sinif, v:[]}].
  function sutun(etk, seri, o = {}) {
    const mx = Math.max(1, ...seri.flatMap(s => s.v)), st = adim(mx), ust = Math.ceil(mx / st) * st, ciz = [];
    for (let y = 0; y <= ust + 1e-6; y += st) ciz.push(el('div', { className: 'gl', style: 'bottom:' + y / ust * 100 + '%' }, el('span', {}, kisa(y))));
    const g = etk.map((t, i) => {
      const b = el('div', { className: 'gs' + (o.sec === i ? ' sec' : ''), onclick: o.tik ? () => o.tik(i) : null }, ...seri.map(s => el('div', { className: 'gb ' + (o.sinif?.(i) || s.sinif), style: 'height:' + Math.max(0, s.v[i]) / ust * 100 + '%' })));
      if (o.tik) b.style.cursor = 'pointer';
      return ipucu(b, o.bas ? o.bas(i) : t, [...seri.map(s => [s.ad, (o.fmt || tl)(s.v[i]), o.sinif?.(i) || s.sinif]), ...(o.ek?.(i) || [])]);
    });
    return el('div', { className: 'gr' }, o.lej ? el('div', { className: 'lj' }, ...o.lej.map(([c, a]) => el('span', {}, el('i', { className: c }), a))) : null,
      el('div', { className: 'gp' }, ...ciz, el('div', { className: 'gc' }, ...g)), el('div', { className: 'gx' }, ...etk.map((t, i) => el('span', {}, !o.seyrek || i % o.seyrek === 0 ? t : ''))));
  }
  function yatay(l, c) { const mx = Math.max(1, ...l.map(x => x.v)), t = top(l.map(x => x.v)); return el('div', { className: 'yt' }, ...l.map(x => ipucu(el('div', { className: 'ys' }, el('span', {}, x.ad), el('div', {}, el('i', { className: c, style: 'width:' + x.v / mx * 100 + '%' }), el('b', {}, kisa(x.v)))), x.ad, [['Tutar', tl(x.v)], ['Pay', '%' + (t ? x.v / t * 100 : 0).toFixed(1).replace('.', ',')]]))); }
  const kutu = (ad, v, alt, c) => el('div', { className: 'kt' }, el('span', {}, ad), el('strong', {}, v), alt ? el('small', { className: c || '' }, alt) : null);
  const fark = p => p === null ? ['', ''] : [(p >= 0 ? '▲' : '▼') + ' %' + Math.abs(p * 100).toFixed(1).replace('.', ',') + ' geçen aya göre', p >= 0 ? 'iyi' : 'kotu'];
  const ayBas = (d, m) => { const k = d.yil + '-' + String(m + 1).padStart(2, '0'); return d.gunler.filter(g => g.d.startsWith(k)); };
  async function sor(f, ...a) { if (busy) return; busy = true; try { const x = await api[f](...a); if (x.canceled) return; if (x.error) return toast(x.error); r = x; } finally { busy = false; } ciz1(); }
  function ayar() {
    if (D.mobile && r.bulut) return el('div', { className: 'ra' }, el('button', { className: 'btn', onclick: () => sayfaSec() }, 'Sayfalar ve izinler'), el('button', { className: 'btn', onclick: async () => { if (await ask('Telefonun bilgisayarla bağlantısı kesilsin mi?', 'Kes')) sor('bulutBirak'); } }, 'Bağlantıyı kes'), el('p', { className: 'hint' }, 'Rapor bilgisayardan kendiliğinden yenilenir. Bilgisayarda seçtiğiniz sayfalar buraya gelir.'));
    return el('div', { className: 'ra' }, el('button', { className: 'btn', onclick: () => sor('reportPick') }, r.name ? 'Başka dosya seç' : 'Excel dosyasını seç'), r.name ? el('button', { className: 'btn', onclick: () => sayfaSec() }, 'Sayfalar ve izinler') : null,
      D.mobile ? el('button', { className: 'btn pri', onclick: telBagla }, 'Bilgisayara bağla') : r.name ? el('button', { className: 'btn', onclick: () => bulutForm() }, 'Telefon bağlantısı') : null);
  }
  function telBagla() {
    const kod = el('input', { autocomplete: 'off', autocapitalize: 'off', spellcheck: false, placeholder: 'BEGONYA1|…' }), d = $('#dlg');
    modal('Bilgisayara bağla', [el('p', { className: 'hint' }, 'Bilgisayarda Raporlar > Telefon bağlantısı ekranını açın, sonra oradaki karekodun fotoğrafını çekin.'),
      el('button', { type: 'button', className: 'btn pri gen', onclick: async () => { const x = await api.bulutFoto(); if (x.canceled) return; if (x.error) return void (d.querySelector('.err').textContent = x.error); r = x; d.close(); yer = ''; ciz1(); toast('Telefon bağlandı'); } }, 'Karekodun fotoğrafını çek'), field('Ya da bağlantı kodunu yapıştırın', kod)], async () => { const x = await api.bulutBagla(kod.value); if (x.error) return x.error; r = x; yer = ''; ciz1(); toast('Telefon bağlandı'); });
  }
  // Bilgisayarda: ilk kurulum adımları ya da kurulu bağlantının karekodu.
  async function bulutForm(b) {
    b ||= await api.bulut(); if (b.error) return toast(b.error); const d = $('#dlg'), err = el('p', { className: 'err', role: 'alert' }), kapat = el('button', { type: 'button', className: 'btn', onclick: () => d.close() }, 'Kapat');
    if (b.bagli) {
      const n = b.qr.length, c = el('canvas', { className: 'qr', role: 'img', 'aria-label': 'Bağlantı karekodu' }), k = 8; c.width = c.height = (n + 8) * k; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#000'; b.qr.forEach((s, y) => [...s].forEach((v, x) => { if (v === '1') g.fillRect((x + 4) * k, (y + 4) * k, k, k); }));
      d.replaceChildren(el('h2', {}, 'Telefon bağlantısı'), el('p', { className: 'hint' }, 'Telefonda yönetici olarak girin, Raporlar > Bilgisayara bağla deyip bu karekodun fotoğrafını çekin. Karekod raporun anahtarıdır, kimseyle paylaşmayın.'), c, el('p', { className: 'hint' }, 'Kendi sayfalarınız olarak seçtikleriniz telefona gider. ' + (b.son ? 'Son gönderim: ' + new Date(b.son).toLocaleString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) + '.' : '')), err,
        el('div', { className: 'row end' }, el('button', { type: 'button', className: 'btn dan', onclick: async () => { if (!await ask('Bağlantı kesilsin mi? Buluttaki rapor silinir, telefonları yeniden bağlamanız gerekir.', 'Kes')) return; const x = await api.bulutKes(); if (x.error) err.textContent = x.error; else { d.close(); toast('Telefon bağlantısı kesildi'); } } }, 'Bağlantıyı kes'), el('span', { className: 'sp' }), el('button', { type: 'button', className: 'btn', onclick: async () => { await api.kopyala(b.kod); toast('Bağlantı kodu kopyalandı'); } }, 'Kodu kopyala'), kapat));
      err.textContent = b.hata ? 'Son gönderim yapılamadı: ' + b.hata : '';
    } else {
      const u = el('input', { placeholder: 'https://…firebasedatabase.app' }), go = el('button', { className: 'btn pri' }, 'Bağla');
      const f = el('form', {}, el('h2', {}, 'Telefon bağlantısını kur'), el('ol', { className: 'adm' }, el('li', {}, 'Firebase’i açın, Realtime Database oluşturun. ', el('button', { type: 'button', className: 'btn', onclick: () => api.firebase() }, 'Firebase’i aç')), el('li', {}, 'Rules bölümündeki yazının yerine bu kuralları yapıştırıp Publish deyin. ', el('button', { type: 'button', className: 'btn', onclick: async () => { await api.kopyala(b.kural); toast('Kurallar kopyalandı'); } }, 'Kuralları kopyala')), el('li', {}, 'Data bölümündeki https ile başlayan adresi buraya yapıştırın.')), field('Veritabanı adresi', u), err, el('div', { className: 'row end' }, kapat, go));
      f.onsubmit = async e => { e.preventDefault(); go.disabled = true; go.textContent = 'Bağlanıyor…'; const x = await api.bulutKur(u.value); go.disabled = false; go.textContent = 'Bağla'; if (x.error) err.textContent = x.error; else bulutForm(x); }; d.replaceChildren(f);
    }
    if (!d.open) d.showModal();
  }
  // Yapılacaklar: ödemeler, tahsilatlar, hedef ve geçen yılla karşılaştırma. Tutarlar yalnızca bu izni olana gelir.
  let isAy = '';
  const gt = t => new Date(t + 'T12:00:00Z').toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'short' }), duz = (x, ay) => { const [y, m] = ay.split('-').map(Number); return { t: ay + '-' + String(Math.min(x.gun, new Date(Date.UTC(y, m, 0)).getUTCDate())).padStart(2, '0'), ad: x.ad, v: x.v, oto: 1 }; };
  const ayKay = (a, k) => new Date(Date.UTC(+a.slice(0, 4), +a.slice(5, 7) - 1 + k, 15)).toISOString().slice(0, 7);
  function isler() {
    const d = r.is, b = dayKey(), s7 = dayKey(7), ay = b.slice(0, 7), hep = [...d.odeme, ...[ay, ayKay(ay, 1)].flatMap(a => d.duzenli.map(x => duz(x, a)))].sort((x, y) => x.t.localeCompare(y.t));
    const eski = dayKey(-60); return { hep, gec: hep.filter(x => !x.gelir && !x.oto && x.t < b), yakin: hep.filter(x => x.t >= b && x.t <= s7), sgk: d.odeme.filter(x => x.gelir && x.t < b), bos: d.bos.filter(t => t < b && t >= eski) };
  }
  function ozet() { if (!r?.is) return []; const i = isler(), l = [], b = dayKey(), o = i.yakin.filter(x => !x.gelir);
    if (i.gec.length) l.push([i.gec.length + ' ödemenin tarihi geçmiş', 1]); for (const x of o.slice(0, 3)) l.push([(x.t === b ? 'Bugün' : x.t === dayKey(1) ? 'Yarın' : gt(x.t)) + ': ' + x.ad + (x.v ? ', ' + tl(x.v) : ''), x.t <= dayKey(1)]); if (o.length > 3) l.push([o.length - 3 + ' ödeme daha bu hafta', 0]);
    if (i.bos.length) l.push([i.bos.length === 1 ? gt(i.bos[0]) + ' kasası girilmemiş' : i.bos.length + ' günün kasası girilmemiş', 1]); return l; }
  function duzenForm(x, i) {
    const ad = el('input', { value: x?.ad || '', maxLength: 80, placeholder: 'örnek: Kira' }), g = el('input', { type: 'number', min: 1, max: 31, value: x?.gun || '' }), v = el('input', { value: x?.v ? String(x.v).replace('.', ',') : '', inputMode: 'decimal' }), l = r.is.duzenli;
    const yaz = async y => { const q = await api.reportDuzen(y); if (q.error) return q.error; r = q; ciz1(); };
    modal(x ? 'Düzenli ödeme' : 'Düzenli ödeme ekle', [field('Ödeme', ad), field('Ayın kaçında?', g), field('Tutar (isteğe bağlı)', v)], async () => { const n = +g.value, t = v.value.trim() ? Arac.oku(v.value) : 0; if (!ad.value.trim()) return 'Ödemenin adını yazın.'; if (!(n >= 1 && n <= 31)) return '1 ile 31 arasında bir gün yazın.'; if (Number.isNaN(t)) return 'Tutarı rakamla yazın.'; const k = { ad: ad.value.trim(), gun: n, v: t }; return yaz(x ? l.map((q, j) => j === i ? k : q) : [...l, k]); }, x ? async () => { $('#dlg').close(); const e = await yaz(l.filter((q, j) => j !== i)); if (e) toast(e); } : null);
  }
  function isCiz() {
    const d = r.is, i = isler(), b = dayKey(), bu = b.slice(0, 7), sat = (x, c) => el('div', { className: 'ds' }, el('div', { className: 'dm' }, el('b', {}, x.ad), el('span', {}, gt(x.t) + (x.t.slice(0, 4) !== b.slice(0, 4) ? ' ' + x.t.slice(0, 4) : ''))), x.v ? el('strong', { className: x.gelir ? 'iyi' : '' }, (x.gelir ? '+' : '') + tl(x.v)) : null, c ? el('span', { className: 'tag kt1' }, c) : null);
    const bol = (ad, alt, ...k) => el('section', { className: 'rk' }, el('div', { className: 'rh' }, el('div', {}, el('h3', {}, ad), alt ? el('p', {}, alt) : null)), ...k), yok = t => el('p', { className: 'hint' }, t);
    // Hedef: bu ayın cirosu ve kalan açık günlere düşen tutar.
    const kasa = a => top(d.kasa.filter(k => k[0].startsWith(a)).map(k => k[1])), ciro = kasa(bu), h = d.hedef[bu] || 0, kalanGun = d.bos.filter(t => t >= b && t.startsWith(bu)).length, kalan = Math.max(0, h - ciro), or = h ? Math.min(100, ciro / h * 100) : 0;
    const hedef = bol('Aylık hedef', AY[+bu.slice(5) - 1] + ' ' + bu.slice(0, 4), h ? el('div', {}, el('div', { className: 'hc' }, el('i', { className: 'c1', style: 'width:' + or + '%' })), el('div', { className: 'hs' }, el('div', {}, el('span', {}, 'Şu ana kadar'), el('strong', {}, tl(ciro) + ' (%' + Math.round(ciro / h * 100) + ')')), el('div', {}, el('span', {}, 'Hedef'), el('strong', {}, tl(h))), kalan ? el('div', {}, el('span', {}, 'Kalan ' + kalanGun + ' iş gününde günlük'), el('strong', {}, kalanGun ? tl(kalan / kalanGun) : '–')) : el('div', {}, el('span', {}, 'Sonuç'), el('strong', { className: 'iyi' }, 'Hedef tutturuldu')))) : yok('Excel’de AYARLAR sayfasında bu ay için hedef yok.'));
    // Geçen yıl: devam eden ay, geçen yılın aynı günlerine kadar olan kısmıyla karşılaştırılır.
    const yy = [...new Set(d.kasa.map(k => +k[0].slice(0, 4)))].sort(), y = yy.at(-1), son = d.kasa.map(k => k[0]).sort().at(-1) || '', gecen = AY.map((_, m) => { const a = y - 1 + '-' + String(m + 1).padStart(2, '0'); return top(d.kasa.filter(k => k[0].startsWith(a) && (son.slice(5, 7) !== a.slice(5) || son.slice(0, 7) !== bu || k[0].slice(8) <= son.slice(8))).map(k => k[1])); }), simdi = AY.map((_, m) => kasa(y + '-' + String(m + 1).padStart(2, '0'))), ort = AY.map((_, m) => m).filter(m => gecen[m] && simdi[m]);
    const yil = ort.length ? kart('gy', 'Geçen yılla karşılaştırma', 'Süren ay, geçen yılın aynı günlerine göre', () => sutun(ET(), [{ ad: String(y - 1), sinif: 'c2', v: gecen }, { ad: String(y), sinif: 'c1', v: simdi }], { bas: m => AY[m], ek: m => gecen[m] && simdi[m] ? [['Değişim', (simdi[m] >= gecen[m] ? '▲' : '▼') + ' %' + Math.abs((simdi[m] / gecen[m] - 1) * 100).toFixed(1).replace('.', ',')]] : [], lej: [['c2', String(y - 1)], ['c1', String(y)]] }), ['Ay', String(y - 1), String(y), 'Değişim'], ort.map(m => [AY[m], tl(gecen[m]), tl(simdi[m]), '%' + ((simdi[m] / gecen[m] - 1) * 100).toFixed(1).replace('.', ',')])) : bol('Geçen yılla karşılaştırma', '', yok((y || +b.slice(0, 4)) + ' yılının geçen yılla aynı aylarında kasa kaydı olunca burada yan yana görünür.'));
    isAy ||= bu; const olay = [...d.odeme, ...d.duzenli.map(x => duz(x, isAy))].filter(x => x.t.startsWith(isAy)), nb = Defter.bizde(), dzn = r.admin && !(D.mobile && r.bulut);
    const ayT = [[false, 'ödeme'], [true, 'tahsilat']].map(([g, t]) => [t, top(olay.filter(x => !!x.gelir === g).map(x => x.v))]).filter(x => x[1]).map(([t, v]) => tl(v) + ' ' + t).join(', ');
    return [el('div', { className: 'rg' },
      bol('Önümüzdeki 7 gün', '', ...(i.yakin.length ? i.yakin.map(x => sat(x)) : [yok('Bu hafta ödeme veya tahsilat yok.')])), hedef,
      i.gec.length || i.sgk.length || i.bos.length ? bol('Kontrol edin', '', ...i.gec.map(x => sat(x, 'Tarihi geçmiş')), i.gec.length ? yok('Ödendiyse Excel’de GİDER sayfasında durumunu Ödendi yapın, tarihi yanlışsa düzeltin.') : '', i.bos.length ? el('div', { className: 'ds' }, el('div', { className: 'dm' }, el('b', {}, 'Kasası girilmemiş günler'), el('span', {}, i.bos.slice(-8).map(t => gt(t)).join(', ') + (i.bos.length > 8 ? ' ve ' + (i.bos.length - 8) + ' gün daha' : '')))) : '', i.sgk.length ? el('div', { className: 'ds' }, el('div', { className: 'dm' }, el('b', {}, 'Tarihi geçmiş SGK tahsilatı'), el('span', {}, i.sgk.length + ' dönem Excel’de hâlâ Bekliyor görünüyor')), el('strong', {}, tl(top(i.sgk.map(x => x.v))))) : '') : null,
      bol('Düzenli ödemeler', 'Kira, vergi gibi her ay yinelenenler', ...d.duzenli.map((x, j) => el('div', { className: 'ds' }, el(dzn ? 'button' : 'div', { className: 'dm', onclick: dzn ? () => duzenForm(x, j) : null }, el('b', {}, x.ad), el('span', {}, 'Her ayın ' + x.gun + '. günü')), x.v ? el('strong', {}, tl(x.v)) : null)), dzn ? el('button', { className: 'btn', onclick: () => duzenForm() }, 'Düzenli ödeme ekle') : r.admin ? yok('Bilgisayardaki programdan eklenir.') : ''), yil,
      el('section', { className: 'rk wide' }, el('div', { className: 'rh' }, el('div', {}, el('h3', {}, 'Ödeme takvimi'), el('p', {}, ayT || 'Bu ay için kayıt yok'))), Defter.takvim(isAy, t => [...(nb.includes(t) ? [{ t: 'Nöbet bizde', c: 'tn' }] : []), ...olay.filter(x => x.t === t).map(x => ({ t: x.ad + (x.v ? ' ' + kisa(x.v) : ''), c: x.gelir ? 'tg2' : 'to' }))], a => { isAy = a; ciz1(); }), D.mobile && olay.length ? el('div', { className: 'dl' }, ...olay.sort((x, z) => x.t.localeCompare(z.t)).map(x => sat(x))) : null))];
  }
  // Yönetici her kişi için görünecek sayfaları seçer.
  async function sayfaSec(kisi) {
    const [l, u] = await Promise.all([api.reportList(), api.users()]); if (l.error || u.error) return toast(l.error || u.error);
    const kisiler = [...[...u.users].sort((a, b) => b.admin - a.admin), { id: 'misafir', name: 'Misafir (giriş yapmadan)' }], izin = {}; for (const k of kisiler) izin[k.id] = new Set(l.izin[k.id] || (k.admin ? [''] : k.id !== 'misafir' && l.izin['*'] || []));
    const kim = options(typeof kisi === 'string' ? kisi : l.ben, kisiler.map(k => [k.id, k.id === l.ben ? 'Siz (yönetici)' : k.name || 'İlk kullanıcı (henüz giriş yapmadı)'])), liste = el('div', { className: 'ssl' });
    const satir = (k, ad) => { const s = izin[kim.value], c = el('input', { type: 'checkbox', checked: s.has(k), onchange: () => { c.checked ? s.add(k) : s.delete(k); } }); return el('label', { className: 'ssr' }, c, ad); };
    const ciz = () => { const a = l.sheets.filter(x => !x.sekil), b = l.sheets.filter(x => x.sekil); liste.replaceChildren(satir('', 'Grafikler (özet rapor)'), ...(kisiler.find(z => z.id === kim.value)?.admin ? [] : [satir('#is', 'Yapılacaklar (ödemeler ve hedef)')]), ...a.map(x => satir(x.ad, x.ad)), ...(b.length ? [el('p', { className: 'hint' }, 'Kutu ve düğmelerden oluştuğu için eksik görünen sayfalar:')] : []), ...b.map(x => satir(x.ad, x.ad))); };
    kim.onchange = () => { ciz(); liste.scrollTop = 0; }; ciz();
    modal('Kim hangi sayfayı görsün?', [field('Kişi', kim), liste, el('p', { className: 'hint' }, (D.mobile ? 'Bu telefon için geçerlidir.' : 'Bu bilgisayar için geçerlidir.') + ' Hiç sayfası olmayan kişi Raporlar sekmesini görmez.')], async () => {
      const sira = ['', '#is', ...l.sheets.map(x => x.ad)], x = await api.reportChoose(Object.fromEntries(Object.entries(izin).map(([k, s]) => [k, sira.filter(a => s.has(a))]))); if (x.error) return x.error; r = x; ciz1(); toast('Sayfa izinleri kaydedildi'); });
  }
  async function sayfaAc(ad, ay = '') { const x = await api.reportPage(ad, ay); if (yer !== ad) return; sy = x.error ? { ad, hata: x.error } : x; syAy = x.ay || ''; ciz1(); }
  function sekmeler() {
    const l = [...(r.graf ? [['', 'Grafikler']] : []), ...(r.is ? [['#is', 'Yapılacaklar']] : []), ...r.sheets.map(a => [a, a])]; if (!l.length || (l.length < 2 && r.graf)) return null;
    return el('div', { className: 'stb', role: 'tablist' }, ...l.map(([k, t]) => el('button', { role: 'tab', 'aria-selected': String(k === yer), className: k === yer ? 'on' : '', onclick: () => { yer = k; sy = null; ciz1(); if (k && k !== '#is') sayfaAc(k); } }, t)));
  }
  function sayfaCiz() {
    if (!sy || sy.ad !== yer) return [el('div', { className: 'empty' }, 'Sayfa açılıyor…')]; if (sy.hata) return [el('div', { className: 'ru' }, sy.hata)];
    const adAy = a => AY[+a.slice(5) - 1] + ' ' + a.slice(0, 4), s = sy.aylar.length ? el('select', { 'aria-label': 'Ay', onchange: () => sayfaAc(yer, s.value) }, ...[...sy.aylar].reverse().map(a => el('option', { value: a }, adAy(a)))) : null; if (s) s.value = sy.ay;
    const t = el('table', { className: 'syt' }), k = D.mobile ? .82 : 1; t.style.width = sy.w.reduce((a, b) => a + b, 0) * k + 'px'; t.append(el('colgroup', {}, ...sy.w.map(w => { const c = el('col'); c.style.width = w * k + 'px'; return c; })));
    t.append(el('tbody', {}, ...sy.rows.map(q => el('tr', { className: q.h ? 'hd' : '' }, ...q.c.map(c => {
      if (!c) return el('td'); const d = el('td', { colSpan: c[2], rowSpan: c[3] }, c[0]), z = sy.css[c[1]];
      if (z) { if (z[0]) d.style.backgroundColor = z[0]; if (z[1]) d.style.color = z[1]; if (z[2] === '1') d.style.fontWeight = '650'; if (/^(center|right|left)$/.test(z[3])) d.style.textAlign = z[3]; if (z[4] === '1') d.style.whiteSpace = 'nowrap'; } return d;
    })))));
    return [el('div', { className: 'rs' }, s, el('span', {}, 'Excel’in son kaydı: ' + kayit())), sy.kesik ? el('div', { className: 'ru' }, 'Sayfa çok uzun, ilk 1500 satır gösteriliyor.') : null, el('div', { className: 'syk', tabIndex: 0 }, t)];
  }
  // Seçili ayın tek sayfalık özeti. Süren ay, geçen ayın aynı günleriyle karşılaştırılır.
  function ozetSayfa(m) {
    const d = r.data, g = ayBas(d, m), bu = dayKey().slice(0, 7) === d.yil + '-' + String(m + 1).padStart(2, '0'), sonG = g.length ? +g.at(-1).d.slice(8) : 31, onc = m ? bu ? top(ayBas(d, m - 1).filter(q => +q.d.slice(8) <= sonG).map(q => q.ciro)) : d.ciro[m - 1] : 0, s = vitrinSayfa('Aylık Özet', AY[m] + ' ' + d.yil + (bu ? ' (' + sonG + ' ' + AY[m] + ' itibarıyla)' : '')), { x, yaz } = s;
    const yz = (a, b) => b ? (a >= b ? '▲' : '▼') + ' %' + Math.abs((a / b - 1) * 100).toFixed(1).replace('.', ',') : '', net = d.gelir[m] - d.gider[m], depo = d.giderler.find(q => q.ad === 'Depo Ödemeleri'), eks = depo && !depo.ay[m];
    const kt = [['Ciro', tl(d.ciro[m]), onc ? yz(d.ciro[m], onc) + (bu ? ' geçen ayın aynı günlerine göre' : ' geçen aya göre') : '', s.B], ['Gelir', tl(d.gelir[m]), m && !bu && d.gelir[m - 1] ? yz(d.gelir[m], d.gelir[m - 1]) + ' geçen aya göre' : 'Hesaba geçen', s.YE], ['Gider', tl(d.gider[m]), eks ? 'Depo ödemesi girilmemiş' : m && !bu && d.gider[m - 1] ? yz(d.gider[m], d.gider[m - 1]) + ' geçen aya göre' : '', s.B], ['Fark', (net < 0 ? '−' : '') + tl(Math.abs(net)), eks ? 'Gerçek kâr değildir' : 'Gelir eksi gider', net < 0 ? s.B : s.YE], d.hedef[m] ? ['Hedef', '%' + Math.round(d.ciro[m] / d.hedef[m] * 100), tl(d.hedef[m]), s.YE] : ['Reçete', sayi(d.adet[m]), d.adet[m] ? 'Ortalama ' + tl(d.recete[m] / d.adet[m]) : '', s.YE]];
    const w = (s.W - 120 - 4 * 24) / 5; kt.forEach(([a, v, t, c], i) => { const k = 60 + i * (w + 24), o = k + w / 2; s.kart(k, 392, w, 250); yaz(a, o, 440, w - 40, 50, 36, '#6b4a42', { kalin: 600 }); yaz(v, o, 520, w - 40, 90, 66, c, { serif: 1 }); yaz(t, o, 598, w - 40, 60, 27, '#4f3a35', { kalin: 500 }); });
    // Günlük ciro sütunları
    s.kart(60, 672, 1440, 958); yaz('Günlük ciro', 100, 724, 700, 60, 44, s.B, { hiza: 'left', serif: 1 }); const n = new Date(Date.UTC(d.yil, m + 1, 0)).getUTCDate(), mx = Math.max(1, ...g.map(q => q.ciro)), st = adim(mx), ust = Math.ceil(mx / st) * st, gx = 200, gw = 1260, gy = 1560, gh = 740;
    for (let v = 0; v <= ust + 1e-6; v += st) { const y = gy - v / ust * gh; x.fillStyle = '#e6d6c3'; x.fillRect(gx, y, gw, 2); yaz(kisa(v), gx - 16, y, 120, 36, 26, '#6b4a42', { hiza: 'right', kalin: 500 }); }
    for (let i = 1; i <= n; i++) { const q = g.filter(z => +z.d.slice(8) === i), v = top(q.map(z => z.ciro)), a = gx + (i - 1) * gw / n, b = v / ust * gh; if (v > 0) { x.fillStyle = q.some(z => z.nobet) ? '#d9a35b' : s.B; x.beginPath(); x.roundRect(a + 5, gy - b, gw / n - 10, b, [6, 6, 0, 0]); x.fill(); } yaz(String(i), a + gw / n / 2, gy + 28, gw / n, 34, 22, '#4f3a35', { kalin: 500 }); }
    if (g.some(q => q.nobet)) { s.oval('#d9a35b', 1290, 712, 26, 26, 6); yaz('Nöbet', 1328, 726, 150, 40, 28, '#4f3a35', { hiza: 'left', kalin: 600 }); }
    // Kalemler
    [['Gelirler', d.gelirler, s.YE, 672, 330, 4], ['Giderler', d.giderler, s.B, 1026, 604, 9]].forEach(([ad, l, c, y, h, kac]) => { s.kart(1530, y, 890, h); yaz(ad, 1570, y + 48, 500, 60, 42, c, { hiza: 'left', serif: 1 }); let q = l.map(z => [z.ad, z.ay[m]]).filter(z => z[1] > 0).sort((a, b) => b[1] - a[1]); if (q.length > kac) q = [...q.slice(0, kac - 1), ['Diğer', top(q.slice(kac - 1).map(z => z[1]))]]; const sh = Math.min(64, (h - 100) / Math.max(1, q.length)); if (!q.length) yaz('Bu ay kayıt yok', 1570, y + 120, 800, 50, 32, '#6b4a42', { hiza: 'left', kalin: 500 });
      q.forEach(([a, v], i) => { const t = y + 92 + i * sh + sh / 2; yaz(a, 1570, t, 520, sh, 32, '#2a1a1a', { hiza: 'left', kalin: 500 }); yaz(tl(v), 2380, t, 280, sh, 32, '#2a1a1a', { hiza: 'right' }); }); });
    yaz(eks ? 'Bu ay için depo ödemesi girilmediğinden fark gerçek kârı göstermez.' : 'Gelir, paranın hesaba geçtiği aya yazılır.', s.W / 2, 1693, s.W - 200, 60, 32, s.KR, { kalin: 600 }); return s.c;
  }
  const kayit = () => new Date(r.at).toLocaleString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
  function ciz1() {
    const box = $('#rapor'); if (!box) return; const tip = $('#rtip'); if (tip) tip.hidden = true;
    if (!r) return box.replaceChildren(el('div', { className: 'empty' }, 'Rapor hazırlanıyor…'));
    const alt = r.admin ? ayar() : null, d = r.data;
    if (!r.name) return box.replaceChildren(el('div', { className: 'empty' }, D.mobile ? 'Raporun kendiliğinden yenilenmesi için telefonu bilgisayara bağlayın. İsterseniz Excel dosyasını elle de seçebilirsiniz.' : 'Gelir gider Excel dosyanızı bir kez seçin. Dosya her kaydedildiğinde rapor kendiliğinden yenilenir.'), alt);
    if (yer === '#is' ? !r.is : yer ? !r.sheets.includes(yer) : !r.graf) { yer = r.graf ? '' : r.is ? '#is' : r.sheets[0] || ''; sy = null; if (yer && yer !== '#is') sayfaAc(yer); }
    const tb = sekmeler();
    const uy = r.warn ? el('div', { className: 'ru' }, r.warn) : null;
    if (yer === '#is') return box.replaceChildren(...[tb, uy, ...isCiz(), alt].filter(Boolean));
    if (!r.graf && !r.sheets.length) return box.replaceChildren(el('div', { className: 'empty' }, 'Kendiniz için gösterilecek sayfa seçilmemiş.'), alt ?? '');
    if (yer) { const k = $('.syk'), sol = k?.scrollLeft || 0, ust = k?.scrollTop || 0; box.replaceChildren(...[tb, uy, ...sayfaCiz(), alt].filter(Boolean)); const y = $('.syk'); if (y) { y.scrollLeft = sol; y.scrollTop = ust; } return; }
    if (!d) return box.replaceChildren(...[tb, uy, alt].filter(Boolean));
    const dolu = d.ciro.map((c, i) => c ? i : -1).filter(i => i >= 0); if (!dolu.length) return box.replaceChildren(tb ?? '', el('div', { className: 'empty' }, d.yil + ' yılı için henüz kasa kaydı yok. Excel’de AYLIK RAPOR sayfasındaki yılı değiştirip kaydederseniz o yıl gösterilir.'), alt);
    const son = dolu.at(-1); if (sec === null || !d.ciro[sec]) sec = son; const m = sec, g = ayBas(d, m), nob = g.filter(x => x.nobet);
    // Devam eden ay, geçen ayın aynı günleriyle karşılaştırılır.
    const once = m ? ayBas(d, m - 1) : [], sonGun = m === son && g.length ? +g.at(-1).d.slice(8) : 31, bu = dayKey().slice(0, 7) === d.yil + '-' + String(m + 1).padStart(2, '0');
    const [f, fc] = fark(m && d.ciro[m - 1] ? yuzde(d.ciro[m], bu ? top(once.filter(x => +x.d.slice(8) <= sonGun).map(x => x.ciro)) : d.ciro[m - 1]) : null);
    const h = d.hedef[m], or = i => d.adet[i] ? d.recete[i] / d.adet[i] : 0, sc = i => { if (d.ciro[i]) { sec = i; ciz1(); } };
    const depo = d.giderler.find(x => x.ad === 'Depo Ödemeleri'), eksik = depo ? dolu.filter(i => !depo.ay[i]) : [];
    const gunAd = x => new Date(x + 'T12:00:00Z').toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' });
    const secim = el('select', { 'aria-label': 'Ay', onchange: () => sc(+secim.value) }, ...dolu.map(i => el('option', { value: i }, AY[i] + ' ' + d.yil))); secim.value = m;
    box.replaceChildren(tb ?? '', uy ?? '', el('div', { className: 'rs' }, secim, el('button', { className: 'btn', onclick: () => onizle(ozetSayfa(m), 'aylik-ozet') }, 'Aylık özet sayfası'), el('span', {}, 'Excel’in son kaydı: ' + kayit())),
      el('div', { className: 'kts' }, kutu(AY[m] + ' cirosu', tl(d.ciro[m]), bu ? f.replace('geçen aya', 'geçen ayın aynı günlerine') : f, fc), kutu('Reçete', sayi(d.adet[m]), 'ortalama ' + tl(or(m))),
        h ? kutu('Aylık hedef', '%' + Math.round(d.ciro[m] / h * 100), 'hedef ' + kisa(h) + ' ₺') : null, kutu(d.yil + ' cirosu', kisa(top(d.ciro)) + ' ₺', dolu.length + ' ay'), d.sgk !== null ? kutu('Bekleyen SGK', kisa(d.sgk) + ' ₺', 'tahsil tarihi gelmemiş') : null, d.kart !== null ? kutu('Kart borcu', kisa(d.kart) + ' ₺', 'kalan taksitler') : null),
      el('div', { className: 'rg' },
        kart('gun', AY[m] + ' günlük ciro', nob.some(x => x.gun > 1) ? 'Birleşik kayıtlar birden çok günü kapsar.' : 'Kasa kaydı olan günler', () => sutun(g.map(x => String(+x.d.slice(8))), [{ ad: 'Ciro', sinif: 'c1', v: g.map(x => x.ciro) }], { seyrek: D.mobile && g.length > 12 ? 2 : 0, sinif: i => g[i].nobet ? 'c2' : 'c1', bas: i => gunAd(g[i].d), ek: i => [['Reçete', sayi(g[i].adet)], ...(g[i].gun > 1 ? [['Kapsanan gün', String(g[i].gun)]] : [])], lej: nob.length ? [['c1', 'Normal gün'], ['c2', 'Nöbet']] : null }),
          ['Gün', 'Ciro', 'Reçete', 'Durum'], g.map(x => [gunAd(x.d), tl(x.ciro), sayi(x.adet), (x.nobet ? 'Nöbet' : '') + (x.gun > 1 ? ' ' + x.gun + ' günlük kayıt' : '')]), true),
        kart('ay', 'Aylık ciro', 'Bir aya basın, üstteki rakamlar o aya geçsin.', () => sutun(ET(), [{ ad: 'Ciro', sinif: 'c1', v: d.ciro }], { sec: m, tik: sc, bas: i => AY[i], ek: i => d.hedef[i] ? [['Hedef', tl(d.hedef[i])]] : [] }), ['Ay', 'Ciro', 'Hedef', 'Reçete', 'Ort. reçete'], dolu.map(i => [AY[i], tl(d.ciro[i]), d.hedef[i] ? tl(d.hedef[i]) : '–', sayi(d.adet[i]), tl(or(i))])),
        kart('gg', 'Gelir ve gider', 'Gelir, paranın hesaba geçtiği aya yazılır.', () => sutun(ET(), [{ ad: 'Gelir', sinif: 'c2', v: d.gelir }, { ad: 'Gider', sinif: 'c1', v: d.gider }], { bas: i => AY[i], ek: i => [['Fark', tl(d.gelir[i] - d.gider[i])]], lej: [['c2', 'Gelir'], ['c1', 'Gider']] }), ['Ay', 'Gelir', 'Gider', 'Fark'], [...dolu.map(i => [AY[i], tl(d.gelir[i]), tl(d.gider[i]), tl(d.gelir[i] - d.gider[i])]), ['Toplam', tl(top(d.gelir)), tl(top(d.gider)), tl(top(d.gelir) - top(d.gider))]]),
        eksik.length ? el('div', { className: 'ru wide' }, 'Gider ve fark rakamları eksik: ' + eksik.map(i => AY[i]).join(', ') + ' için depo ödemesi girilmemiş. Fark, gerçek kârı göstermez.') : null,
        ...[['gk', 'Gelir kaynakları', d.gelirler, 'c2'], ['gd', 'Gider dağılımı', d.giderler, 'c1']].map(([k, ad, l, c]) => { const x = l.map(q => ({ ad: q.ad, v: top(q.ay) })).filter(q => q.v > 0).sort((a, b) => b.v - a.v); return kart(k, ad, d.yil + ' toplamı', () => yatay(x, c), ['Kalem', AY[m], d.yil], x.map(q => [q.ad, tl(l.find(z => z.ad === q.ad).ay[m]), tl(q.v)])); }),
        d.nobet ? kart('nb', 'Nöbet ve normal gün cirosu', 'Kayıt başına ortalama. Nöbet kayıtlarının bir kısmı iki günlüktür.', () => sutun(ET(), [{ ad: 'Nöbet', sinif: 'c2', v: d.nobet.map(x => x.nobet) }, { ad: 'Normal gün', sinif: 'c1', v: d.nobet.map(x => x.normal) }], { bas: i => AY[i], ek: i => [['Nöbet sayısı', String(d.nobet[i].adet)]], lej: [['c2', 'Nöbet'], ['c1', 'Normal gün']] }), ['Ay', 'Nöbet', 'Normal gün', 'Nöbet sayısı'], dolu.map(i => [AY[i], tl(d.nobet[i].nobet), tl(d.nobet[i].normal), String(d.nobet[i].adet)])) : null,
        d.hafta ? kart('hf', 'Haftanın günleri', 'Kayıt başına ortalama ciro', () => sutun(['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'], [{ ad: 'Ortalama', sinif: 'c1', v: d.hafta }], {}), ['Gün', 'Ortalama ciro'], ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'].map((x, i) => [x, d.hafta[i] ? tl(d.hafta[i]) : '–'])) : null,
        d.akis.length ? el('section', { className: 'rk wide' }, el('div', { className: 'rh' }, el('div', {}, el('h3', {}, 'Önümüzdeki aylar'), el('p', {}, 'Depo ödemeleri dahil değildir.'))), el('div', { className: 'rt' }, el('table', {}, el('thead', {}, el('tr', {}, ...['Ay', 'Beklenen SGK', 'Kart taksitleri'].map(x => el('th', {}, x)))), el('tbody', {}, ...d.akis.map(x => el('tr', {}, el('th', {}, AY[+x.ay.slice(5) - 1] + ' ' + x.ay.slice(0, 4)), el('td', {}, tl(x.sgk)), el('td', {}, tl(x.kart)))))))) : null), alt ?? '');
  }
  return {
    async yukle(zorla) { if (busy || !D?.report) return; busy = true; let x; try { x = await api.reportGet(); } finally { busy = false; } if (!D?.report) return; if (x.error) { r = null; return; } const ayni = r && r.at === x.at && String(r.sheets) === String(x.sheets) && r.warn === x.warn && r.name === x.name && !!r.data === !!x.data && JSON.stringify(r.is?.duzenli) === JSON.stringify(x.is?.duzenli) && gun0 === dayKey(); gun0 = dayKey(); const yeni = r && r.at !== x.at; r = x; if (!ayni || zorla) { ciz1(); Defter.ozetCiz(); } if (yer && yer !== '#is' && cur === 'report' && (yeni || !sy)) sayfaAc(yer, syAy); },
    ciz: ciz1, ozet, isAc() { yer = '#is'; sy = null; }, izinler: sayfaSec, temizle() { r = null; isAy = ''; sec = null; yer = ''; sy = null; syAy = ''; tablo.clear(); }
  };
})();
