// Defterler sekmesi: ortak listeler. Kurallar ve eşitleme defter.js'tedir.
const Defter = (() => {
  let r = null, sec = 'eksik', ayK = '', hepsi = false; const gun = (t, o = { day: 'numeric', month: 'long' }) => new Date(t + 'T12:00:00Z').toLocaleDateString('tr-TR', o), ayAd = a => new Date(a + '-15T12:00:00Z').toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' });
  const HASTA = 'Hasta adı veya T.C. kimlik numarası yazmayın.';
  const F = {
    ad: t => ({ a: 'ad', t }), barkod: { a: 'barkod', t: 'Barkod veya karekod', y: 'Okuyucuyla okutabilirsiniz' }, adet: { a: 'adet', t: 'Adet' }, not: { a: 'not', t: 'Not (isteğe bağlı)' }
  };
  const TUR = {
    eksik: { ad: 'Eksik ürünler', tek: 'Ürün', f: [F.barkod, F.ad('Ürün adı'), F.adet, { a: 'depo', t: 'Depo', s: [['', 'Farketmez'], ['BEK', 'BEK'], ['Selçuk', 'Selçuk']] }, F.not], bos: 'Eksik ürün yok. Biten ürünü ekleyin, akşam sipariş listeniz hazır olsun.',
      alt: x => [x.adet && x.adet + ' adet', x.depo, x.barkod, x.not], bit: ['verildi', 'Sipariş verildi'], sira: (a, b) => a.ilk - b.ilk },
    miat: { ad: 'Miat', tek: 'Ürün', f: [F.barkod, F.ad('Ürün adı'), { a: 'tarih', t: 'Son kullanma', tip: 'month' }, F.adet, F.not], bos: 'Kayıt yok. Miadı yaklaşan ürünü ekleyin, 6 ay kala burada öne çıksın.',
      alt: x => [x.tarih && ayAd(x.tarih), x.adet && x.adet + ' adet', x.barkod, x.not], uyari: x => miatDurum(x), sira: (a, b) => (a.tarih || '9').localeCompare(b.tarih || '9') },
    not: { ad: 'Notlar', tek: 'Not', f: [{ a: 'ad', t: 'Not', uzun: 1 }], bos: 'Henüz not yok. Yazdığınız notu bütün ekip görür.', ip: HASTA, alt: x => [x.kim, new Date(x.u).toLocaleString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })], sira: (a, b) => b.u - a.u },
    gorev: { ad: 'Görevler', tek: 'Görev', f: [F.ad('Yapılacak iş'), { a: 'kisi', t: 'Kim yapacak?' }, { a: 'tarih', t: 'Son gün', tip: 'date' }], bos: 'Bekleyen görev yok.', alt: x => [x.kisi, x.tarih && gun(x.tarih)], bit: ['tamam', 'Yapıldı'], uyari: x => !x.durum && x.tarih && x.tarih <= dayKey() ? (x.tarih < dayKey() ? ['Gecikti', 1] : ['Bugün']) : null, sira: (a, b) => (a.tarih || '9').localeCompare(b.tarih || '9') || a.ilk - b.ilk },
    izin: { ad: 'İzin ve nöbet', tek: 'Kayıt', f: [F.ad('Personel'), { a: 'tur', t: 'Tür', s: ['İzin', 'Nöbet', 'Rapor'].map(x => [x, x]) }, { a: 'tarih', t: 'Başlangıç', tip: 'date' }, { a: 'bitis', t: 'Bitiş', tip: 'date' }, F.not], bos: 'Bu ay için kayıt yok.', alt: x => [x.tur, aralik(x), x.not], sira: (a, b) => a.tarih.localeCompare(b.tarih) },
    emanet: { ad: 'Emanet ve iade', tek: 'Kayıt', f: [F.ad('Ürün'), F.adet, { a: 'tur', t: 'Tür', s: [['Verdik', 'Emanet verdik'], ['Aldık', 'Emanet aldık'], ['Depoya iade', 'Depoya iade ettik']] }, { a: 'kisi', t: 'Eczane veya depo' }, { a: 'tarih', t: 'Tarih', tip: 'date', bugun: 1 }, F.not], ip: HASTA, bos: 'Açık emanet veya iade yok.', alt: x => [x.tur, x.kisi, x.adet && x.adet + ' adet', x.tarih && gun(x.tarih), x.not], bit: ['tamam', 'Kapandı'], sira: (a, b) => a.tarih.localeCompare(b.tarih) },
    rehber: { ad: 'Rehber', tek: 'Numara', f: [F.ad('Ad'), { a: 'tel', t: 'Telefon', tip: 'tel' }, F.not], bos: 'Rehber boş. Depo, servis ve banka numaralarını ekleyin.', ip: 'Hasta numarası kaydetmeyin.', alt: x => [x.tel, x.not], sira: (a, b) => a.ad.localeCompare(b.ad, 'tr') },
    site: { ad: 'Ortak siteler', tek: 'Site', f: [{ a: 'adres', t: 'Site adresi', y: 'ornek: www.bek.org.tr' }, F.ad('Görünen ad')], bos: 'Ortak site yok. Buraya eklenen site bütün cihazlarda görünür.', alt: x => [x.adres.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')], sira: (a, b) => a.ad.localeCompare(b.ad, 'tr') }
  };
  const aralik = x => x.tarih ? gun(x.tarih) + (x.bitis && x.bitis !== x.tarih ? ' – ' + gun(x.bitis) : '') : '';
  const ayFark = t => (+t.slice(0, 4) - +dayKey().slice(0, 4)) * 12 + +t.slice(5) - +dayKey().slice(5, 7);
  function miatDurum(x) { if (!x.tarih) return null; const k = ayFark(x.tarih); return k < 0 ? ['Miadı geçti', 1] : k === 0 ? ['Bu ay doluyor', 1] : k <= 6 ? [k + ' ay kaldı', k <= 3 ? 1 : 0] : null; }
  const liste = k => (r?.kayit || []).filter(x => x.k === k).sort(TUR[k].sira);
  async function yap(f, ...a) { const x = await api[f](...a); if (x.error) { toast(x.error); return x; } r = x; tazele(); return x; }
  const tazele = () => { if (cur === 'defter') ciz(); else if (cur === 'all' || cur === 'site') { ozetCiz(); siteCiz(); } };
  // Karekoddan barkod ve son kullanma tarihi alınır; seri numarası saklanmaz.
  function karekod(s) { s = s.replace(/^\](?:d2|C1|Q3)/, ''); const m = s.match(/^\(?01\)?(\d{14})/); if (!m) return { barkod: s.trim().slice(0, 20) }; const yil = +dayKey().slice(2, 4);
    let t = ''; for (const q of s.slice(m[0].length).matchAll(/(?=\(?17\)?(\d\d)(0[1-9]|1[0-2])([0-2]\d|3[01])(?:\u001d|\()?\(?10)/g)) if (+q[1] >= yil - 2 && +q[1] <= yil + 10) t = '20' + q[1] + '-' + q[2]; return { barkod: m[1].replace(/^0/, ''), tarih: t }; }
  function form(k, x) {
    const T = TUR[k], g = {}, yeni = !x;
    const alan = T.f.map(f => { const v = x ? x[f.a] : f.bugun ? dayKey() : f.s ? f.s[0][0] : ''; const i = f.s ? options(v, f.s) : el(f.uzun ? 'textarea' : 'input', { value: v, ...(f.uzun ? { rows: 5 } : { type: f.tip || 'text' }), placeholder: f.y || '', maxLength: f.uzun || f.a === 'adres' ? 1000 : 200 }); g[f.a] = i; if (f.a === 'adet') i.inputMode = 'numeric'; return field(f.t, i); });
    if (g.barkod) { g.barkod.maxLength = 300; const oku = () => { const h = g.barkod.value; if (!h.trim()) return; const q = karekod(h); g.barkod.value = q.barkod; if (q.tarih && g.tarih) g.tarih.value = q.tarih; const e = !g.ad.value && r.kayit.find(z => z.barkod && z.barkod === q.barkod && z.ad); if (e) g.ad.value = e.ad; }; g.barkod.onchange = oku;
      // Okuyucular sonunda Enter gönderir; kayıt yarım kaydedilmesin diye sonraki alana geçilir.
      g.barkod.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); oku(); (g.ad.value ? g.adet : g.ad).focus(); } }; }
    modal(yeni ? T.tek + ' ekle' : T.tek + ' düzenle', [...alan, T.ip ? el('p', { className: 'hint' }, T.ip) : null].filter(Boolean), async () => {
      const v = Object.fromEntries(Object.entries(g).map(([a, i]) => [a, i.value.trim()]));
      if (k === 'site') { const u = await api.normUrl(v.adres); if (!u || u.error) return 'Geçerli bir site adresi yazın.'; v.adres = u; v.ad ||= new URL(u).hostname.replace(/^www\./, ''); }
      if (k === 'rehber' && !v.tel) return 'Telefon numarasını yazın.'; if (k === 'miat' && !/^\d{4}-\d\d$/.test(v.tarih)) return 'Son kullanma ayını seçin (örnek 2027-05).'; if (k === 'izin') { if (!v.tarih) return 'Başlangıç gününü seçin.'; v.bitis ||= v.tarih; if (v.bitis < v.tarih) return 'Bitiş, başlangıçtan önce olamaz.'; }
      if (!v.ad && !v.barkod) return T.f.find(f => f.a === 'ad').t + ' boş olamaz.'; const q = await yap('defterYaz', { ...x, ...v, id: x?.id || uid(), k }); if (q.error) return q.error; toast('Kaydedildi'); if (k === 'izin') { ayK = v.tarih.slice(0, 7); ciz(); }
    }, yeni ? null : async () => { if (await ask((x.ad || x.barkod).slice(0, 60) + ' silinsin mi?', 'Sil')) { $('#dlg').close(); yap('defterSil', x.id); } });
  }
  function satir(k, x) {
    const T = TUR[k], u = T.uyari?.(x), tel = k === 'rehber' && x.tel.split('/')[0].replace(/[^\d+]/g, '');
    return el('div', { className: 'ds' + (x.durum ? ' bit' : '') }, T.bit ? el('input', { type: 'checkbox', checked: !!x.durum, title: T.bit[1], 'aria-label': T.bit[1] + ': ' + (x.ad || x.barkod), onchange: () => yap('defterYaz', { ...x, durum: x.durum ? '' : T.bit[0] }) }) : null,
      el('button', { className: 'dm', title: k === 'site' ? x.adres : 'Düzenle', onclick: () => k === 'site' ? ac(x) : form(k, x) }, el('b', {}, x.ad || x.barkod), el('span', {}, T.alt(x).filter(Boolean).join(' · '))), u ? el('span', { className: 'tag' + (u[1] ? ' kt1' : '') }, u[0]) : null,
      tel ? D.mobile ? el('a', { className: 'btn pri', href: 'tel:' + tel }, 'Ara') : el('button', { className: 'btn', onclick: async () => { await api.kopyala(x.tel); toast('Numara kopyalandı'); } }, 'Kopyala') : null, k === 'site' ? el('button', { className: 'btn', onclick: () => form(k, x) }, 'Düzenle') : null);
  }
  async function ac(x) { const q = await api.defterAc(x.id); toast(q.error || q.note || x.ad + ' açılıyor'); }
  async function siparis() {
    const l = liste('eksik').filter(x => !x.durum); if (!l.length) return toast('Bekleyen ürün yok.');
    const m = [['BEK', 'BEK'], ['Selçuk', 'SELÇUK'], ['', 'DEPO FARKETMEZ']].map(([d, b]) => [b, l.filter(x => x.depo === d)]).filter(q => q[1].length).map(([b, q]) => b + '\n' + q.map(x => '- ' + [x.ad || x.barkod, x.adet && x.adet + ' adet', x.ad && x.barkod, x.not].filter(Boolean).join(', ')).join('\n')).join('\n\n');
    const q = await api.kopyala('Sipariş listesi, ' + gun(dayKey()) + '\n\n' + m); toast(q.error || 'Sipariş listesi kopyalandı');
  }
  // Ay takvimi. isle: gün -> [{t, c}]
  function takvim(ay, isle, git) {
    const [y, m] = ay.split('-').map(Number), n = new Date(Date.UTC(y, m, 0)).getUTCDate(), ilk = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7, kay = k => new Date(Date.UTC(y, m - 1 + k, 15)).toISOString().slice(0, 7);
    return el('div', { className: 'tk' }, el('div', { className: 'tb' }, el('button', { className: 'btn', 'aria-label': 'Önceki ay', onclick: () => git(kay(-1)) }, '‹'), el('b', {}, ayAd(ay)), el('button', { className: 'btn', 'aria-label': 'Sonraki ay', onclick: () => git(kay(1)) }, '›')),
      el('div', { className: 'tg' }, ...['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'].map(g => el('span', { className: 'tu' }, g)), ...Array.from({ length: ilk }, () => el('i')), ...Array.from({ length: n }, (_, i) => { const t = ay + '-' + String(i + 1).padStart(2, '0'), l = isle(t); return el('div', { className: 'tc' + (t === dayKey() ? ' on' : '') + (l.length ? ' dolu' : ''), title: l.map(q => q.t).join('\n') }, el('em', {}, String(i + 1)), ...l.slice(0, 3).map(q => el('span', { className: q.c || '' }, q.t)), l.length > 3 ? el('small', {}, '+' + (l.length - 3)) : null); })));
  }
  const bizde = () => Object.entries(duty?.gunler || {}).filter(([, l]) => l.some(ours)).map(([g]) => g);
  function bagCubugu() {
    const b = r.bagli; return el('div', { className: 'db' }, el('span', {}, b ? (r.hata ? 'Eşitlenemedi: ' + r.hata : 'Bütün bağlı cihazlarda ortak.') : r.hata || 'Kayıtlar şimdilik yalnızca bu cihazda.'), D.user.admin ? el('button', { className: 'lnk', onclick: baglanti }, b ? 'Bağlantı' : 'Cihazları bağla') : null);
  }
  async function baglanti() {
    const k = el('input', { autocomplete: 'off', autocapitalize: 'off', spellcheck: false, placeholder: 'BEGONYA2|…' }), d = $('#dlg');
    if (!r.bagli) return modal('Defterleri ortak yap', [el('p', { className: 'hint' }, 'Bağlantı, gelir gider Excel’inin olduğu bilgisayarda kurulur: Raporlar > Telefon bağlantısı. Sonra o bilgisayarda Defterler > Bağlantı bölümündeki kodu kopyalayıp buraya yapıştırın. Kullanıcılar ve şifreler de ortak olur; en son değiştirilen şifre geçerlidir.'), field('Defter kodu', k)], async () => { const x = await api.defterKatil(k.value); if (x.error) return x.error; r = x; ciz(); toast('Defterler ortak oldu'); });
    const q = await api.defterKodu(); if (q.error) return toast(q.error);
    d.replaceChildren(el('h2', {}, 'Ortak defter bağlantısı'), el('p', { className: 'hint' }, 'Kodu kopyalayın, diğer bilgisayarda yönetici olarak girip Defterler > Cihazları bağla bölümüne yapıştırın. Bu kod yalnızca defterleri açar, raporu açmaz.'), el('div', { className: 'row end' }, el('button', { className: 'btn dan', onclick: async () => { if (await ask('Bu cihaz ortak defterden ayrılsın mı? Kayıtlar bu cihazda kalır.', 'Ayrıl')) { d.close(); yap('defterAyril'); } } }, 'Bu cihazı ayır'), el('span', { className: 'sp' }), el('button', { className: 'btn', onclick: () => d.close() }, 'Kapat'), el('button', { className: 'btn pri', onclick: async () => { const y = await api.kopyala(q.kod); toast(y.error || 'Defter kodu kopyalandı'); } }, 'Kodu kopyala'))); if (!d.open) d.showModal();
  }
  function ciz() {
    const box = $('#defter'); if (!box) return; if (!r) return box.replaceChildren(el('div', { className: 'empty' }, 'Defterler açılıyor…'));
    const T = TUR[sec]; let l = liste(sec), ust = null; const kapali = T.bit ? l.filter(x => x.durum) : [], q = low($('#q').value.trim()); if (T.bit && !hepsi) l = l.filter(x => !x.durum);
    if (sec === 'izin') { ayK ||= dayKey().slice(0, 7); const nb = bizde(), c = { İzin: 'ti', Nöbet: 'tn', Rapor: 'tr' }; const son = x => x.bitis || x.tarih; ust = takvim(ayK, t => [...(nb.includes(t) ? [{ t: 'Nöbet bizde', c: 'tn' }] : []), ...liste('izin').filter(x => x.tarih <= t && t <= son(x)).map(x => ({ t: x.ad, c: c[x.tur] }))], a => { ayK = a; ciz(); }); l = l.filter(x => x.tarih.slice(0, 7) <= ayK && son(x).slice(0, 7) >= ayK); }
    if (q) l = l.filter(x => low(Object.values(x).join(' ')).includes(q));
    const say = k => k === 'gorev' || k === 'eksik' || k === 'emanet' ? liste(k).filter(x => !x.durum).length : k === 'miat' ? liste(k).filter(miatDurum).length : 0, sb = $('.stb'), sol = sb?.scrollLeft || 0;
    box.replaceChildren(el('div', { className: 'stb', role: 'tablist' }, ...Object.entries(TUR).map(([k, t]) => el('button', { role: 'tab', 'aria-selected': String(k === sec), className: k === sec ? 'on' : '', onclick: () => { sec = k; hepsi = false; ciz(); } }, t.ad, say(k) ? el('small', {}, String(say(k))) : null))),
      el('div', { className: 'ra du' }, el('button', { className: 'btn pri', onclick: () => form(sec) }, icon('plus'), T.tek + ' ekle'), sec === 'eksik' && l.length ? el('button', { className: 'btn', onclick: siparis }, 'Sipariş listesini kopyala') : null, kapali.length ? el('button', { className: 'lnk', onclick: () => { hepsi = !hepsi; ciz(); } }, hepsi ? 'Bitenleri gizle' : 'Bitenleri göster (' + kapali.length + ')') : null), ust ?? '',
      l.length ? el('div', { className: 'dl' }, ...l.map(x => satir(sec, x))) : el('div', { className: 'empty' }, q ? 'Aramanıza uyan kayıt yok.' : T.bos), bagCubugu()); const y = $('.stb'); if (y) y.scrollLeft = sol;
  }
  // Ana sayfadaki "Yapılacaklar" özeti.
  function ozetCiz() {
    const box = $('#ozet'); if (!box) return; const b = dayKey(), y = dayKey(1), l = [], git = k => () => { sec = k; cur = 'defter'; $('#q').value = ''; render(); }, ek = (t, u, f) => l.push(el('button', { className: 'oz' + (u ? ' ac' : ''), onclick: f }, el('i'), el('span', {}, t)));
    const nb = bizde(); if (nb.includes(b)) ek('Bugün nöbet bizde', 1, () => { cur = 'duty'; render(); }); else if (nb.includes(y)) ek('Yarın nöbet bizde', 1, () => { cur = 'duty'; render(); });
    for (const [t, u] of Rapor.ozet()) ek(t, u, () => { Rapor.isAc(); cur = 'report'; render(); });
    if (r) { const g = liste('gorev').filter(x => !x.durum && (!x.tarih || x.tarih <= y)), e = liste('eksik').filter(x => !x.durum), m = liste('miat').filter(x => x.tarih && ayFark(x.tarih) <= 3), iz = liste('izin').filter(x => x.tur !== 'Nöbet' && x.tarih <= b && b <= (x.bitis || x.tarih));
      for (const x of g.slice(0, 3)) ek(x.ad + (x.kisi ? ' (' + x.kisi + ')' : ''), x.tarih && x.tarih < b, git('gorev')); if (g.length > 3) ek(g.length - 3 + ' görev daha', 0, git('gorev'));
      if (e.length) ek(e.length + ' eksik ürün sipariş bekliyor', 0, git('eksik')); if (m.length) ek(m.length + ' ürünün miadı 3 ay içinde doluyor', 1, git('miat')); if (iz.length) ek('Bugün yok: ' + iz.map(x => x.ad).join(', '), 0, git('izin')); }
    box.hidden = !l.length; box.replaceChildren(el('h3', {}, 'Yapılacaklar'), ...l);
  }
  function siteCiz() { const box = $('#osite'); if (!box) return; const q = low($('#q').value.trim()), l = r ? liste('site').filter(x => !q || low(x.ad + ' ' + x.adres).includes(q)) : []; box.hidden = !l.length; box.replaceChildren(el('div', { className: 'sh' }, el('i', { className: 'dot', style: 'background:var(--acc)' }), el('h3', {}, 'Ortak siteler')), el('div', { className: 'grid' }, ...l.map(x => { const [t, c] = look({ type: 'site', name: x.ad }); return el('div', { className: 'card' }, el('button', { className: 'open', title: x.adres, onclick: () => ac(x) }, el('span', { className: 'ic', style: 'background-color:' + c }, t), el('span', { className: 'tx' }, el('b', {}, x.ad), el('i', {}, TUR.site.alt(x)[0])))); }))); }
  let ist = 0;
  return { ciz, ozetCiz, siteCiz, takvim, karekod, bizde, temizle() { ist++; r = null; sec = 'eksik'; hepsi = false; ayK = ''; },
    async yukle(zorla) { if (!D || D.guest) return; const s = ist, x = await api.defterGet(); if (s !== ist || !D || D.guest || x.error) return; const ayni = r && JSON.stringify([r.kayit, r.bagli, r.hata]) === JSON.stringify([x.kayit, x.bagli, x.hata]); r = x; if (!ayni || zorla) tazele(); } };
})();
