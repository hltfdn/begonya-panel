// Raporlar sekmesi: rakamlar ana süreçten gelir, burada yalnızca çizilir. Metinler textContent ile yazılır.
const Rapor = (() => {
  const AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'], KISA = AY.map(a => a.slice(0, 3));
  const tl = v => Math.round(v).toLocaleString('tr-TR') + ' ₺', sayi = v => Math.round(v).toLocaleString('tr-TR');
  const kisa = v => { const a = Math.abs(v), f = (x, n) => x.toLocaleString('tr-TR', { maximumFractionDigits: n }); return a >= 1e6 ? f(v / 1e6, a >= 1e7 ? 1 : 2) + ' Mn' : a >= 1e3 ? f(v / 1e3, 0) + ' B' : f(v, 0); };
  const yuzde = (a, b) => b ? (a - b) / b : null, top = a => a.reduce((x, y) => x + y, 0);
  let r = null, sec = null, busy = false; const tablo = new Set();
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
    const kim = el('input', { type: 'checkbox', checked: r.all, onchange: () => sor('reportAll', kim.checked) });
    return el('div', { className: 'ra' }, el('button', { className: 'btn', onclick: () => sor('reportPick') }, r.name ? 'Başka dosya seç' : 'Excel dosyasını seç'), r.name ? el('label', { className: 'ck' }, kim, 'Bu bilgisayarda giriş yapan herkes görebilsin') : null);
  }
  function ciz1() {
    const box = $('#rapor'); if (!box) return; const tip = $('#rtip'); if (tip) tip.hidden = true;
    if (!r) return box.replaceChildren(el('div', { className: 'empty' }, 'Rapor hazırlanıyor…'));
    const alt = r.admin ? ayar() : null, d = r.data;
    if (!r.name) return box.replaceChildren(el('div', { className: 'empty' }, 'Gelir gider Excel dosyanızı bir kez seçin. Dosya her kaydedildiğinde rapor kendiliğinden yenilenir.'), alt);
    const uy = r.warn ? el('div', { className: 'ru' }, r.warn) : null;
    if (!d) return box.replaceChildren(uy, alt);
    const dolu = d.ciro.map((c, i) => c ? i : -1).filter(i => i >= 0); if (!dolu.length) return box.replaceChildren(el('div', { className: 'empty' }, d.yil + ' yılı için henüz kasa kaydı yok. Excel’de AYLIK RAPOR sayfasındaki yılı değiştirip kaydederseniz o yıl gösterilir.'), alt);
    const son = dolu.at(-1); if (sec === null || !d.ciro[sec]) sec = son; const m = sec, g = ayBas(d, m), nob = g.filter(x => x.nobet);
    // Devam eden ay, geçen ayın aynı günleriyle karşılaştırılır.
    const once = m ? ayBas(d, m - 1) : [], sonGun = m === son && g.length ? +g.at(-1).d.slice(8) : 31, bu = dayKey().slice(0, 7) === d.yil + '-' + String(m + 1).padStart(2, '0');
    const [f, fc] = fark(m && d.ciro[m - 1] ? yuzde(d.ciro[m], bu ? top(once.filter(x => +x.d.slice(8) <= sonGun).map(x => x.ciro)) : d.ciro[m - 1]) : null);
    const h = d.hedef[m], or = i => d.adet[i] ? d.recete[i] / d.adet[i] : 0, sc = i => { if (d.ciro[i]) { sec = i; ciz1(); } };
    const depo = d.giderler.find(x => x.ad === 'Depo Ödemeleri'), eksik = depo ? dolu.filter(i => !depo.ay[i]) : [];
    const gunAd = x => new Date(x + 'T12:00:00Z').toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' });
    const secim = el('select', { 'aria-label': 'Ay', onchange: () => sc(+secim.value) }, ...dolu.map(i => el('option', { value: i }, AY[i] + ' ' + d.yil))); secim.value = m;
    box.replaceChildren(uy ?? '', el('div', { className: 'rs' }, secim, el('span', {}, 'Excel’in son kaydı: ' + new Date(r.at).toLocaleString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }))),
      el('div', { className: 'kts' }, kutu(AY[m] + ' cirosu', tl(d.ciro[m]), bu ? f.replace('geçen aya', 'geçen ayın aynı günlerine') : f, fc), kutu('Reçete', sayi(d.adet[m]), 'ortalama ' + tl(or(m))),
        h ? kutu('Aylık hedef', '%' + Math.round(d.ciro[m] / h * 100), 'hedef ' + kisa(h) + ' ₺') : null, kutu(d.yil + ' cirosu', kisa(top(d.ciro)) + ' ₺', dolu.length + ' ay'), d.sgk !== null ? kutu('Bekleyen SGK', kisa(d.sgk) + ' ₺', 'tahsil tarihi gelmemiş') : null, d.kart !== null ? kutu('Kart borcu', kisa(d.kart) + ' ₺', 'kalan taksitler') : null),
      el('div', { className: 'rg' },
        kart('gun', AY[m] + ' günlük ciro', nob.some(x => x.gun > 1) ? 'Birleşik kayıtlar birden çok günü kapsar.' : 'Kasa kaydı olan günler', () => sutun(g.map(x => String(+x.d.slice(8))), [{ ad: 'Ciro', sinif: 'c1', v: g.map(x => x.ciro) }], { sinif: i => g[i].nobet ? 'c2' : 'c1', bas: i => gunAd(g[i].d), ek: i => [['Reçete', sayi(g[i].adet)], ...(g[i].gun > 1 ? [['Kapsanan gün', String(g[i].gun)]] : [])], lej: nob.length ? [['c1', 'Normal gün'], ['c2', 'Nöbet']] : null }),
          ['Gün', 'Ciro', 'Reçete', 'Durum'], g.map(x => [gunAd(x.d), tl(x.ciro), sayi(x.adet), (x.nobet ? 'Nöbet' : '') + (x.gun > 1 ? ' ' + x.gun + ' günlük kayıt' : '')]), true),
        kart('ay', 'Aylık ciro', 'Bir aya basın, üstteki rakamlar o aya geçsin.', () => sutun(KISA, [{ ad: 'Ciro', sinif: 'c1', v: d.ciro }], { sec: m, tik: sc, bas: i => AY[i], ek: i => d.hedef[i] ? [['Hedef', tl(d.hedef[i])]] : [] }), ['Ay', 'Ciro', 'Hedef', 'Reçete', 'Ort. reçete'], dolu.map(i => [AY[i], tl(d.ciro[i]), d.hedef[i] ? tl(d.hedef[i]) : '–', sayi(d.adet[i]), tl(or(i))])),
        kart('gg', 'Gelir ve gider', 'Gelir, paranın hesaba geçtiği aya yazılır.', () => sutun(KISA, [{ ad: 'Gelir', sinif: 'c2', v: d.gelir }, { ad: 'Gider', sinif: 'c1', v: d.gider }], { bas: i => AY[i], ek: i => [['Fark', tl(d.gelir[i] - d.gider[i])]], lej: [['c2', 'Gelir'], ['c1', 'Gider']] }), ['Ay', 'Gelir', 'Gider', 'Fark'], [...dolu.map(i => [AY[i], tl(d.gelir[i]), tl(d.gider[i]), tl(d.gelir[i] - d.gider[i])]), ['Toplam', tl(top(d.gelir)), tl(top(d.gider)), tl(top(d.gelir) - top(d.gider))]]),
        eksik.length ? el('div', { className: 'ru wide' }, 'Gider ve fark rakamları eksik: ' + eksik.map(i => AY[i]).join(', ') + ' için depo ödemesi girilmemiş. Fark, gerçek kârı göstermez.') : null,
        ...[['gk', 'Gelir kaynakları', d.gelirler, 'c2'], ['gd', 'Gider dağılımı', d.giderler, 'c1']].map(([k, ad, l, c]) => { const x = l.map(q => ({ ad: q.ad, v: top(q.ay) })).filter(q => q.v > 0).sort((a, b) => b.v - a.v); return kart(k, ad, d.yil + ' toplamı', () => yatay(x, c), ['Kalem', AY[m], d.yil], x.map(q => [q.ad, tl(l.find(z => z.ad === q.ad).ay[m]), tl(q.v)])); }),
        d.nobet ? kart('nb', 'Nöbet ve normal gün cirosu', 'Kayıt başına ortalama. Nöbet kayıtlarının bir kısmı iki günlüktür.', () => sutun(KISA, [{ ad: 'Nöbet', sinif: 'c2', v: d.nobet.map(x => x.nobet) }, { ad: 'Normal gün', sinif: 'c1', v: d.nobet.map(x => x.normal) }], { bas: i => AY[i], ek: i => [['Nöbet sayısı', String(d.nobet[i].adet)]], lej: [['c2', 'Nöbet'], ['c1', 'Normal gün']] }), ['Ay', 'Nöbet', 'Normal gün', 'Nöbet sayısı'], dolu.map(i => [AY[i], tl(d.nobet[i].nobet), tl(d.nobet[i].normal), String(d.nobet[i].adet)])) : null,
        d.hafta ? kart('hf', 'Haftanın günleri', 'Kayıt başına ortalama ciro', () => sutun(['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'], [{ ad: 'Ortalama', sinif: 'c1', v: d.hafta }], {}), ['Gün', 'Ortalama ciro'], ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'].map((x, i) => [x, d.hafta[i] ? tl(d.hafta[i]) : '–'])) : null,
        d.akis.length ? el('section', { className: 'rk wide' }, el('div', { className: 'rh' }, el('div', {}, el('h3', {}, 'Önümüzdeki aylar'), el('p', {}, 'Depo ödemeleri dahil değildir.'))), el('div', { className: 'rt' }, el('table', {}, el('thead', {}, el('tr', {}, ...['Ay', 'Beklenen SGK', 'Kart taksitleri'].map(x => el('th', {}, x)))), el('tbody', {}, ...d.akis.map(x => el('tr', {}, el('th', {}, AY[+x.ay.slice(5) - 1] + ' ' + x.ay.slice(0, 4)), el('td', {}, tl(x.sgk)), el('td', {}, tl(x.kart)))))))) : null), alt ?? '');
  }
  return {
    async yukle(zorla) { if (busy || !D?.report) return; busy = true; let x; try { x = await api.reportGet(); } finally { busy = false; } if (!D?.report) return; if (x.error) { r = null; return; } const ayni = r && r.at === x.at && r.warn === x.warn && r.name === x.name && !!r.data === !!x.data; r = x; if (!ayni || zorla) ciz1(); },
    ciz: ciz1, temizle() { r = null; sec = null; tablo.clear(); }
  };
})();
