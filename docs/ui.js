const $ = s => document.querySelector(s), S = () => D.state;
let D, cur = 'all', miss = new Set(), drag = null, tt;
// Kullanıcı metinleri her zaman textContent ile yazılır.
function el(tag, props = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) k in e && k !== 'list' ? e[k] = v : e.setAttribute(k, v);
  e.append(...kids.filter(k => k != null)); return e;
}
const P = { kur: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16ZM10.500 7.500v9M8.500 12.500l5-2.500M8.500 14.500l5-2.500M10.500 16.500c3 0 5-1.500 5-4', zil: 'M6 16.500V11a6 6 0 1 1 12 0v5.500l1.500 2h-15zM10 21h4', recete: 'M6 3.5h12v17H6zM9 8h6M9 11.5h3M9.5 16l1.800 1.800 3.700-4', sayim: 'M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M8 8.5v7M11 8.5v7M13.5 8.5v7M16 8.5v7', kamera: 'M4 7.5h3.5L9 5h6l1.500 2.500H20a1 1 0 0 1 1 1V18a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8.500a1 1 0 0 1 1-1M12 9.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7', tel: 'M6 3h3l1.6 4.4-2 1.4a11 11 0 0 0 6.6 6.6l1.4-2L21 15v3a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3', key: 'M8 11a4 4 0 1 0 0 8 4 4 0 0 0 0-8M11 12l8.5-8.5M16 7l3 3', all: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z', fav: 'M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z', site: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M3 12h18M12 3c3 3 3.5 6 3.5 9s-.5 6-3.5 9c-3-3-3.5-6-3.5-9s.5-6 3.5-9', file: 'M7 3h7l5 5v13H5V3zM14 3v5h5M9 13h6M9 17h6', defter: 'M6 3h13v18H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2M8 3v18M11.5 8h4.5M11.5 12h4.5', arac: 'M6 3h12v18H6zM9 7h6M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01', duty: 'M9.5 4h5v5.5H20v5h-5.5V20h-5v-5.5H4v-5h5.5z', report: 'M4 20h16M7 16v-5M12 16V6M17 16v-8', edit: 'M4 20l1-4L16.5 4.5l3 3L8 19z', plus: 'M12 5v14M5 12h14', gear: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4', user: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8M4 20c1-4 4-6 8-6s7 2 8 6', exit: 'M10 4H5v16h5M14 8l4 4-4 4M18 12H9', find: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M16 16l4 4' };
function icon(n) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'i'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', P[n]); s.append(p); return s; }
const BG = [['botanik', 'Botanik'], ['begonya', 'Begonya'], ['adacayi', 'Adaçayı'], ['gece', 'Gece'], ['foto', 'Fotoğrafım']];
const bgUrl = (k, url = D?.photo) => k === 'foto' ? (url ? 'url("' + url + '")' : '') : 'url("bg/' + k + '.svg")';
function clock() {
  const d = new Date(), h = d.getHours(); $('#clock').textContent = d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
  $('#date').textContent = d.toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); const u = D?.user, ad = u ? u.full || (u.admin ? '' : u.name) : '';
  $('#hello').textContent = (h < 5 || h >= 22 ? 'İyi geceler' : h < 12 ? 'Günaydın' : h < 18 ? 'İyi günler' : 'İyi akşamlar') + (ad ? ', ' + ad : '');
}
const low = s => s.toLocaleLowerCase('tr'), base = p => p.split(/[\\/]/).pop(), ext = p => (base(p).match(/\.([^.]+)$/) || ['', ''])[1].toLowerCase();
// Arama: büyük küçük ve Türkçe harf ayrımı yapmaz, kelimelerin sırası önemli değildir.
const sade = s => low(String(s)).replace(/[çğıöşü]/g, c => 'cgiosu'['çğıöşü'.indexOf(c)]).replace(/\u0307/g, ''), bulan = q => { const k = sade(q).split(/\s+/).filter(Boolean); return t => { const s = sade(t); return k.every(x => s.includes(x)); }; };
const uid = () => crypto.randomUUID();
function toast(m, d) { const t = $('#toast'), kapat = () => t.classList.remove('on'); t.replaceChildren(m, d ? el('button', { type: 'button', onclick: () => { kapat(); d.f(); } }, d.ad) : ''); t.classList.add('on'); clearTimeout(tt); tt = setTimeout(kapat, d ? 9000 : 4000); }
async function save(msg) {
  const r = await api.save(S()); if (r.error) toast('Kaydedilemedi: ' + r.error); else { D.state = r.state; D.photo = r.photo; if (msg) toast(msg); }
  render(); check(); return !r.error;
}
async function check() { if (!D || D.guest) return; const r = await api.missing(); if (Array.isArray(r)) { const a = [...miss].sort().join(), b = [...r].sort().join(); miss = new Set(r); if (a !== b) render(); } }
function look(x) {
  if (x.type === 'site') { let h = 0; for (const c of x.name) h = (h * 31 + c.charCodeAt(0)) >>> 0; return [x.name.split(/\s+/).slice(0, 2).map(w => w[0]).join('').toLocaleUpperCase('tr'), D.colors[h % D.colors.length]]; }
  const e = ext(x.target);
  if (/^(xls.?|csv)$/.test(e)) return ['XLS', '#1d6f42']; if (/^docx?$/.test(e)) return ['DOC', '#2b579a']; if (e === 'pdf') return ['PDF', '#b3261e'];
  if (/^(exe|lnk|bat|cmd)$/.test(e)) return ['PRG', '#4b5563']; return [(e || '?').slice(0, 3).toUpperCase(), '#6b6259'];
}
async function openItem(x) { const r = await api.open(x.id); if (r.error) { toast(r.error); check(); } else toast(r.note || x.name + ' açılıyor'); }
function card(x) {
  const [t, c] = look(x), m = miss.has(x.id), sub = m ? 'Dosya bulunamadı' : x.note || (x.type === 'site' ? new URL(x.target).hostname : base(x.target));
  const e = el('div', { className: 'card', draggable: !D.mobile && !D.guest },
    el('button', { className: 'open', title: x.target, onclick: () => openItem(x) }, el('span', { className: 'ic', style: 'background-color:' + c }, t), el('span', { className: 'tx' }, el('b', {}, x.name), el('i', { className: m ? 'miss' : '' }, sub))),
    el('div', { className: 'act' }, el('button', { className: x.fav ? 'fav' : '', title: x.fav ? 'Favorilerden çıkar' : 'Favorilere ekle', 'aria-label': 'Favori: ' + x.name, onclick: () => { x.fav = !x.fav; save(); } }, icon('fav')),
      el('button', { title: 'Düzenle', 'aria-label': 'Düzenle: ' + x.name, onclick: () => itemForm(x) }, icon('edit'))));
  e.ondragstart = ev => { drag = x.id; ev.dataTransfer.effectAllowed = 'move'; ev.dataTransfer.setData('text/x-begonya', x.id); };
  e.ondragend = () => { drag = null; };
  over(e, () => { const a = S().items, d = a.find(i => i.id === drag); if (!d || d === x) return; const from = a.indexOf(d), to = a.indexOf(x); a.splice(from, 1); a.splice(to, 0, d); d.group = x.group; save(); });
  return e;
}
function over(e, fn) {
  e.addEventListener('dragover', ev => { if (drag) { ev.preventDefault(); e.classList.add('over'); } });
  e.addEventListener('dragleave', () => e.classList.remove('over'));
  e.addEventListener('drop', ev => { e.classList.remove('over'); if (drag) { ev.preventDefault(); ev.stopPropagation(); fn(); } });
}
const VIEWS = { all: 'Tümü', duty: 'Nöbetçi eczaneler', report: 'Raporlar', defter: 'Defterler', sayim: 'Sayım', recete: 'Reçete kontrol', arac: 'Araçlar', kur: 'Kurlar', fav: 'Favoriler', site: 'Web siteleri', file: 'Dosyalar' };
const KISAAD = { all: 'Ana sayfa', duty: 'Nöbetçi', report: 'Raporlar', defter: 'Defterler', sayim: 'Sayım', recete: 'Reçete', arac: 'Araçlar', kur: 'Kurlar', fav: 'Favoriler', site: 'Siteler' }, OZEL = ['duty', 'report', 'defter', 'sayim', 'recete', 'arac', 'kur'];
// Görünürlük: yetkili kişinin seçimi. Listeler sayfa, defter ve araç tanımlarından gelir; yeni eklenen bölüm ayar ekranına kendiliğinden düşer.
// Yeni bölüm kullanıcılara açık, misafire kapalı başlar.
// HASSAS: müşteri, para ya da eczane bilgisi içerenler. Misafire açılırken ayrıca sorulur.
const HASSAS = ['report', 'file', 'd-musteri', 'd-kasa', 'd-veresiye', 'd-izin', 'd-vardiya', 'd-rehber', 'd-belge', 'd-cop'];
function gorunur(k) {
  if (!D) return false; if (k === 'all') return true; const m = D.guest, ac = x => m ? (D.acik || []).includes(x) : !(D.gizli || []).includes(x);
  if (k === 'recete' && m) return false; // misafire hiç açılmaz
  if (k === 'arac') return ac(k) && Arac.bolumler().some(b => ac(b[0])); if (k === 'defter') return ac(k) && Defter.bolumler().some(b => ac(b[0]));
  return ac(k) && !(k.startsWith('d-') && !ac('defter')) && !(k.startsWith('a-') && !ac('arac'));
}
// Ortak kayıtlar gerekiyor mu? Giriş yapılmadan yalnızca onları kullanan bir bölüm açıksa.
const ortakMi = () => !!D && (!D.guest || gorunur('defter') || gorunur('sayim') || gorunur('a-mesaj')), misafirD = g => ({ ...g, guest: true, gizli: [], user: { id: 'misafir', name: '', full: '', admin: false } });
// Ayar başka cihazda ya da bu ekranda değişti.
async function gizliDegis() { const kim = D, x = await api.load(); if (D !== kim || x.error) return; D.gizli = x.gizli; D.report = x.report; if (!D.report) Rapor.temizle(); else Rapor.yukle(); render(); }
async function misafirYenile() { if (!D?.guest) return; const kim = D, g = await api.guest(); if (D !== kim || g.error || JSON.stringify([g.acik, g.report, g.state]) === JSON.stringify([D.acik, D.report, D.state]) || document.querySelector('dialog[open]')) return; D = misafirD(g); if (!ortakMi()) Defter.temizle(); if (!D.report) Rapor.temizle(); render(); loadDuty(); Defter.yukle(); Rapor.yukle(); }
const inView = (x, v) => !OZEL.includes(v) && (v === 'all' || (v === 'fav' ? x.fav : v === 'site' || v === 'file' ? x.type === v : x.group === v));
function render() {
  const s = S(), root = document.documentElement; root.dataset.theme = s.settings.theme; root.dataset.size = s.settings.size; $('#pc').textContent = s.settings.pcName; $('#who').textContent = D.user?.name || ''; $('#warn').hidden = !D.user?.initial; document.body.classList.toggle('guest', !!D.guest); clock();
  $('#bg').style.backgroundImage = bgUrl(s.settings.bg) || bgUrl('botanik');
  const ogeler = s.items.filter(x => gorunur(x.type)), ogeli = gorunur('site') || gorunur('file'); for (const [c, k] of [['nosite', 'site'], ['nofile', 'file']]) document.body.classList.toggle(c, !gorunur(k)); document.body.classList.toggle('noge', !ogeli);
  const fav = gorunur('fav') ? ogeler.filter(x => x.fav) : []; $('#quick').replaceChildren(...fav.map(x => { const [t, c] = look(x); return el('button', { className: 'chip', title: x.name, onclick: () => openItem(x) }, el('span', { className: 'ic', style: 'background-color:' + c }, t), el('span', {}, x.name)); }));
  if (!fav.length && !D.guest && ogeli && gorunur('fav')) $('#quick').append(el('span', { className: 'qh' }, 'Sık kullandıklarınızı yıldızlayın, burada tek tıkla açılsın.'));
  if (!VIEWS[cur] && !s.groups.some(g => g.id === cur)) cur = 'all'; if (cur === 'report' && !D.report || !(VIEWS[cur] ? gorunur(cur) : ogeli)) cur = 'all';
  document.body.dataset.view = VIEWS[cur] ? cur : 'grup';
  const nav = (id, name, color) => el('button', { className: 'navb' + (cur === id ? ' on' : ''), onclick: () => { if (cur === id && id === 'sayim') Sayim.ana(); cur = id; Defter.kapat(); Arac.kapat(); $('#q').value = ''; render(); (D.mobile ? $('#app') : $('#view')).scrollTop = 0; } }, color ? el('i', { className: 'dot', style: 'background:' + color }) : icon(id), el('span', {}, name), D.mobile || OZEL.includes(id) ? null : el('small', {}, String(ogeler.filter(x => inView(x, id)).length)));
  $('#nav').replaceChildren(...Object.entries(VIEWS).filter(([k]) => gorunur(k) && (k !== 'report' || D.report)).filter(([k]) => !D.mobile || k !== 'file' && (k !== 'kur' || D.guest || !gorunur('arac')) && (D.guest || !['fav', 'site'].includes(k))).filter(([k], i, l) => !(D.mobile && D.guest && l.length > 6 && (['fav', 'site'].includes(k) || k === 'kur' && gorunur('arac')))).map(([k, v]) => nav(k, D.mobile ? KISAAD[k] : v)));
  $('#groups').replaceChildren(...(ogeli ? s.groups : []).map(g => { const b = nav(g.id, g.name, g.color); over(b, () => { const d = s.items.find(i => i.id === drag); if (d) { d.group = g.id; save(d.name + ' → ' + g.name); } }); return b; }));
  const q = cur === 'defter' ? '' : low($('#q').value.trim()), uyar = bulan(q), g0 = s.groups.find(g => g.id === cur);
  const list = ogeler.filter(x => q ? uyar(x.name + ' ' + x.note + ' ' + x.target) : inView(x, cur));
  document.body.classList.toggle('arama', !!q); $('#title').textContent = q ? 'Arama sonuçları' : g0 ? g0.name : D.mobile && cur === 'all' ? 'Kısayollar' : VIEWS[cur]; const rv = cur === 'report' && !q, dv = cur === 'duty' && !q, ev = cur === 'defter' && !q, av = cur === 'arac' && !q, yv = cur === 'sayim' && !q, cv = cur === 'recete' && !q, kv = cur === 'kur' && !q; $('#sub').textContent = kv ? 'Döviz ve altın' : ev ? 'Ekibin ortak listeleri' : av ? 'Hesaplayıcı, mesajlar ve afişler' : yv ? 'Karekod ve barkodla stok sayımı' : cv ? 'Rapor ve SUT kontrolü' : rv ? 'Gelir gider dosyanızdan' : dv ? 'Mudanya ve Güzelyalı' : list.length + ' kayıt';
  Kapi.ust(null); const secs = [];
  for (const g of [...s.groups, { id: '', name: 'Grupsuz', color: '#8b8178' }]) {
    const it = list.filter(x => x.group === g.id); if (!it.length && !(g.id && !q && gorunur('site') && gorunur('file') && (cur === 'all' || cur === g.id))) continue;
    const sites = it.filter(x => x.type === 'site');
    secs.push(el('div', { className: 'sec' }, el('div', { className: 'sh' }, el('i', { className: 'dot', style: 'background:' + g.color }), el('h3', {}, g.name),
      sites.length > 1 && !D.mobile ? el('button', { className: 'lnk', onclick: () => openAll(g, sites) }, 'Tüm siteleri aç') : null, g.id && !D.guest ? el('button', { className: 'lnk', onclick: () => groupForm(g) }, 'Grubu düzenle') : null),
      it.length ? el('div', { className: 'grid' }, ...it.map(card)) : el('div', { className: 'empty' }, D.mobile ? 'Bu grup boş.' : 'Bu grup boş. Site veya dosya ekleyin ya da bir kartı buraya sürükleyin.')));
    if (g.id) over(secs.at(-1), () => { const d = s.items.find(i => i.id === drag); if (d) { d.group = g.id; save(); } });
  }
  const ana = !q && cur === 'all' && (!D.guest || gorunur('defter') || D.report), serit = !q && cur === 'all' && gorunur('kur'), os = (!D.guest || gorunur('d-site')) && !g0 && (q || cur === 'all' || cur === 'site') ? el('div', { id: 'osite', className: 'sec', hidden: true }) : null;
  const db = kv ? el('div', { id: 'kur' }) : ev ? el('div', { id: 'defter' }) : av ? el('div', { id: 'arac' }) : yv ? el('div', { id: 'sayim' }) : rv ? el('div', { id: 'rapor' }) : dv ? el('div', { id: 'duty', className: 'sec' }) : !q && cur === 'all' && gorunur('duty') ? el('div', { id: 'mini', className: 'mini' }) : null;
  if (!secs.length && !dv && !rv && !ev && !av && !yv && !cv && !kv && !(D.guest && db) && (q || ogeli)) secs.push(el('div', { className: 'empty', id: 'abos' }, q ? 'Aramanıza uyan kayıt yok.' : cur === 'fav' ? 'Henüz favori yok. Bir karttaki yıldıza basın.' : 'Henüz kayıt yok. Site ekle düğmesiyle başlayın.'));
  Recete.goster(cv); $('#view').replaceChildren(...(db?.id === 'mini' ? [el('div', { id: 'nobu' })] : []), ...(db ? [db] : []), ...(serit ? [el('div', { id: 'kurs', hidden: true })] : []), ...(ana ? [el('div', { id: 'ozet', hidden: true })] : []), ...(q && ortakMi() ? [el('div', { id: 'gara', 'data-n': list.length })] : []), ...secs, ...(os ? [os] : [])); drawDuty(); if (q && ortakMi()) Defter.araCiz(); Defter.zilYaz(); if (ev) { Defter.ciz(); Defter.yukle(); } if (av) Arac.ciz(); if (yv) Sayim.ciz(); if (kv) { Kurlar.ciz(); Kurlar.yukle(); } if (serit) { Kurlar.serit(); Kurlar.yukle(); } if (os) Defter.siteCiz(); if (ana) Defter.ozetCiz(); if (rv) { Rapor.ciz(); Rapor.yukle(); }
}
// Nöbetçi eczaneler
let duty = null;
const at = t => Date.parse(t + ':00+03:00'), hm = t => t.slice(11), dayKey = (k = 0) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(Date.now() + k * 864e5);
const dayName = (d, o = { weekday: 'long', day: 'numeric', month: 'long' }) => new Date(d + 'T12:00:00Z').toLocaleDateString('tr-TR', o), ours = e => /^BEGONYA\b/.test(e.ad), title = s => s.toLocaleLowerCase('tr').replace(/(^|[\s(\/.-])(\p{L})/gu, (m, a, b) => a + b.toLocaleUpperCase('tr'));
async function loadDuty() { if (!D) return; const r = await api.duty(); if (D && !r.error) { duty = r.duty; drawDuty(); Defter.ozetCiz(); } }
function drawDuty() {
  const act = () => { const g = duty.gunler, now = Date.now(); return [...(g[dayKey(-1)] || []).filter(e => at(e.bit) > now), ...(g[dayKey()] || [])]; }, mini = $('#mini'); $('#nobu')?.replaceChildren(Defter.nobetKutu(7));
  if (mini) {
    const l = duty ? act() : [], on = l.filter(e => at(e.bas) <= Date.now() && Date.now() < at(e.bit)), show = on.length ? on : l;
    const git = () => { cur = 'duty'; $('#q').value = ''; render(); (D.mobile ? $('#app') : $('#view')).scrollTop = 0; };
    const hucre = i => { const e = show.find(x => x.ilce === i), tel = e?.tel.split('/')[0].replace(/\D/g, ''); return el('div', { className: 'mh' + (e && ours(e) ? ' us' : '') }, el('small', {}, i), el('strong', {}, e ? title(e.ad).replace(/ Eczanesi$/, '') : duty ? 'Bilgi yok' : 'Liste alınıyor'), !e ? null : D.mobile && tel ? el('a', { href: 'tel:' + tel, 'aria-label': title(e.ad) + ' ara' }, icon('tel'), telY(e.tel)) : el('span', {}, telY(e.tel))); };
    mini.onclick = e => { if (!e.target.closest('a')) git(); };
    mini.replaceChildren(el('button', { type: 'button', className: 'mb', title: 'Nöbetçi eczaneler sekmesini aç' }, icon('duty'), el('b', {}, on.length ? 'Şu an nöbetçi' : 'Bugün nöbetçi'), show[0] ? el('span', { className: 'tag' }, on.length ? 'Bitiş ' + hm(on[0].bit) : 'Başlangıç ' + hm(show[0].bas)) : null, el('em', {}, 'Tüm hafta')), el('div', { className: 'mg' }, hucre('Güzelyalı'), hucre('Mudanya')));
  }
  const box = $('#duty'); if (!box) return;
  const link = el('button', { className: 'lnk', onclick: () => api.map('https://www.beo.org.tr/nobetci-eczaneler') }, 'Kaynak: Bursa Eczacı Odası');
  const head = (...k) => el('div', { className: 'sh' }, el('i', { className: 'dot', style: 'background:var(--acc)' }), el('h3', {}, 'Bugün, ' + dayName(dayKey())), ...k);
  if (!duty) return box.replaceChildren(head(link), el('div', { className: 'empty' }, 'Nöbet listesi alınıyor. İnternet yoksa bağlantı gelince kendiliğinden görünür.'));
  const g = duty.gunler, now = Date.now();
  const cards = act().map(e => {
    const on = at(e.bas) <= now && now < at(e.bit), past = now >= at(e.bit), tel = e.tel.split('/')[0].replace(/\D/g, '');
    return el('div', { className: 'dc' + (on ? ' on' : '') }, el('div', { className: 'dt' }, el('b', {}, e.ilce), el('span', { className: 'tag' }, on ? 'Şu an nöbetçi' : past ? 'Nöbet bitti' : hm(e.bas) + '’de başlıyor')), el('strong', {}, title(e.ad)), ours(e) ? el('span', { className: 'our' }, 'Nöbet bizde') : null,
      el('p', {}, title(e.adres)), el('p', {}, e.tel + ' · ' + hm(e.bas) + '–' + hm(e.bit)), el('div', { className: 'row' }, D.mobile && tel ? el('a', { className: 'btn pri', href: 'tel:' + tel }, 'Ara') : null, e.harita ? el('button', { className: 'btn', onclick: () => api.map(e.harita) }, 'Haritada göster') : null));
  });
  if (sabIlk) sablon = sabGrup(false)[0][0];
  const pzt = dayKey(-((new Date(dayKey() + 'T12:00:00Z').getUTCDay() + 6) % 7)), gunE = (d, k) => new Date(Date.parse(d + 'T12:00:00Z') + k * 864e5).toISOString().slice(0, 10), bas = gunE(pzt, hafta * 7), aylik = sablon.startsWith('ay'), ayA = gunE(bas, 3).slice(0, 7), aySay = new Date(Date.UTC(+ayA.slice(0, 4), +ayA.slice(5), 0)).getUTCDate(), hg = aylik ? Array.from({ length: aySay }, (_, k) => ayA + '-' + String(k + 1).padStart(2, '0')) : [0, 1, 2, 3, 4, 5, 6].map(k => gunE(bas, k)),
    // Ay görünümünde oklar komşu ayın ortasındaki haftaya gider.
    adim = y => aylik ? Math.floor((Date.UTC(+ayA.slice(0, 4), +ayA.slice(5) - 1 + y, 15) - Date.parse(pzt)) / 6048e5) : hafta + y, var_ = k => aylik ? Object.keys(g).some(d => d.startsWith(gunE(pzt, k * 7 + 3).slice(0, 7))) : g[gunE(pzt, k * 7)] || g[gunE(pzt, k * 7 + 6)], git = k => { hafta = k; drawDuty(); }, sab = options(sablon, sabGrup(aylik)); sab.setAttribute('aria-label', 'Şablon'); sab.onchange = () => sabSec(sab.value);
  const names = (d, i) => { const l = (g[d] || []).filter(e => e.ilce === i); return el('td', { className: l.some(ours) ? 'us' : l.length ? '' : 'no' }, l.length ? l.map(e => title(e.ad).replace(/ Eczanesi$/, '') + (e.bas.slice(11) === '08:30' ? ' (tüm gün)' : '')).join(', ') : 'Henüz yayınlanmadı'); };
  const old = now - Date.parse(duty.alindi) > 26 * 3600e3;
  box.replaceChildren(D.mobile ? head() : head(link), cards.length ? el('div', { className: 'dg' }, ...cards) : el('div', { className: 'empty' }, 'Bugünün nöbet bilgisi alınamadı. Kaynak bağlantısından bakabilirsiniz.'),
    Defter.nobetKutu(), el('div', { className: 'sh wh' }, el('i', { className: 'dot', style: 'background:var(--acc)' }), el('h3', {}, 'Nöbet çizelgesi')), el('div', { className: 'stb sbg', role: 'group', 'aria-label': 'Çizelge türü' }, ...[[false, 'Haftalık'], [true, 'Aylık']].map(([a, t]) => el('button', { type: 'button', className: a === aylik ? 'on' : '', 'aria-pressed': String(a === aylik), onclick: () => { if (a !== aylik) sabSec(sabGrup(a)[0][0]); } }, t)), D.user?.admin ? el('button', { type: 'button', className: 'srb', onclick: () => sabSirala(aylik) }, 'Sırayı değiştir') : null), el('div', { className: 'tb hf' }, el('button', { className: 'btn', 'aria-label': aylik ? 'Önceki ay' : 'Önceki hafta', disabled: !var_(adim(-1)), onclick: () => git(adim(-1)) }, '‹'), el('b', {}, aylik ? dayName(hg[0], { month: 'long', year: 'numeric' }) : (hafta === 0 ? 'Bu hafta, ' : hafta === 1 ? 'Gelecek hafta, ' : hafta === -1 ? 'Geçen hafta, ' : '') + dayName(hg[0], { day: 'numeric', month: 'short' }) + ' – ' + dayName(hg[6], { day: 'numeric', month: 'short' })), el('button', { className: 'btn', 'aria-label': aylik ? 'Sonraki ay' : 'Sonraki hafta', disabled: !var_(adim(1)), onclick: () => git(adim(1)) }, '›'), sab, ...baskiDugme(() => cizelge(hg), sablon === 'gun' ? 'nobetci-' + dayKey() : 'nobet-cizelgesi-' + bas)),
    !D.mobile ? cizelge(hg) : el('table', { className: 'wk' }, el('thead', {}, el('tr', {}, el('th', {}, 'Gün'), el('th', {}, 'Güzelyalı'), el('th', {}, 'Mudanya'))), el('tbody', {}, ...hg.map(d => { return el('tr', { className: d === dayKey() ? 'td0' : '' }, el('th', { scope: 'row' }, dayName(d, { day: 'numeric', month: 'short', weekday: 'short' })), names(d, 'Güzelyalı'), names(d, 'Mudanya')); }))),
    el('p', { className: old ? 'dn miss' : 'dn' }, (old ? 'Liste yenilenemedi. ' : '') + 'Son güncelleme: ' + new Date(duty.alindi).toLocaleString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })), D.mobile ? link : '');
}
// Yazdırılabilir haftalık çizelge (A4 yatay). Bizim nöbet günümüz renkli sütunla gösterilir.
const telY = s => { const r = s.split('/')[0].trim(), d = r.replace(/\D/g, ''); return /^0\d{10}$/.test(d) ? d.replace(/(\d{4})(\d{3})(\d\d)(\d\d)/, '$1 $2 $3 $4') : r; };
let hafta = 0, sablon = 'vitrin', sabIlk = true; try { const s = localStorage.getItem('begonya-sablon2'); if (['ay', 'ay-ferah', 'ay-liste', 'ay-rehber', 'ay-zumrut', 'klasik', 'kart', 'buyuk', 'gun'].includes(s)) { sablon = s; sabIlk = false; } } catch {}
const RAF = {'havan':['M-72-82H72C72-34 48-14 24-9L32 0H-32L-24-9C-48-14-72-34-72-82ZM-80-94H80V-82H-80ZM14-94L56-168C62-180 81-170 75-158L40-94Z','M-50-62C-46-42-36-30-22-24M-16 0H16'],'kavanoz':['M-42 0C-48 0-52-5-52-13V-88C-52-104-36-106-32-117H32C36-106 52-104 52-88V-13C52-5 48 0 42 0ZM-37-129H37V-117H-37ZM-29-129C-26-149 26-149 29-129ZM-7-151A7 7 0 1 1 7-151A7 7 0 1 1-7-151','M-34-82H34V-34H-34ZM-5-74H5V-63H16V-53H5V-42H-5V-53H-16V-63H-5ZM-43-14H43'],'damla':['M-34-10V-78C-34-92-15-92-15-104V-110H15V-104C15-92 34-92 34-78V-10C34-4 30 0 24 0H-24C-30 0-34-4-34-10ZM-19-124H19V-110H-19ZM-11-124V-146C-11-162 11-162 11-146V-124Z','M-34-66H34M-34-24H34M-16-52H16M-16-39H6M0-110V-78'],'sise':['M-13-150V-114C-13-98-38-94-38-70V-12C-38-5-33 0-26 0H26C33 0 38-5 38-12V-70C38-94 13-98 13-114V-150ZM-17-158H17V-150H-17ZM-10-158V-170H10V-158Z','M-38-52C-24-60-14-44 0-52S26-60 38-52M-27-72C-26-80-20-84-14-88M-8-30A3 3 0 1 0-8-30.1M12-20A4 4 0 1 0 12-20.1M4-38A2.500 2.500 0 1 0 4-38.1'],'terazi':['M-34 0C-34-10-14-12-6-14V-160H6V-14C14-12 34-10 34 0ZM-8-168A8 8 0 1 1 8-168A8 8 0 1 1-8-168M-122-72H-50C-54-48-118-48-122-72ZM50-72H122C118-48 54-48 50-72Z','M-86-146C-50-162-30-150 0-150S50-162 86-146M-86-146L-118-72M-86-146L-54-72M86-146L54-72M86-146L118-72'],'kapsul':['M-34-19H34A19 19 0 0 1 34 19H-34A19 19 0 0 1-34-19Z','M0-19V19M-34-9H-14'],'hap':['M-22 0A22 22 0 1 1 22 0A22 22 0 1 1-22 0Z','M-13 0H13'],'arti':['M-9-28H9V-9H28V9H9V28H-9V9H-28V-9H-9Z','']};
const SABLON = [['vitrin', 'Vitrin'], ['klasik', 'Klasik'], ['kart', 'Kartlar'], ['buyuk', 'Büyük yazı (dikey)'], ['gun', 'Bugünün afişi (dikey)'], ['ay', 'Vitrin'], ['ay-ferah', 'Ferah'], ['ay-liste', 'Liste'], ['ay-rehber', 'Rehberli'], ['ay-zumrut', 'Zümrüt']];
// Haftalık ya da aylık şablonlar, belirlenen sırayla.
const sabGrup = ay => { const s = Defter.sablonSira(), y = k => { const i = s.indexOf(k); return i < 0 ? 99 : i; }; return SABLON.filter(x => x[0].startsWith('ay') === ay).sort((a, b) => y(a[0]) - y(b[0])); };
const sabSec = k => { sablon = k; sabIlk = false; try { localStorage.setItem('begonya-sablon2', k); } catch {} drawDuty(); };
function sabSirala(ay) {
  let l = sabGrup(ay); const d = el('dialog', {}), ic = odak => { const tasi = (i, y) => { [l[i], l[i + y]] = [l[i + y], l[i]]; ic([i + y, y]); };
    d.replaceChildren(el('h2', { tabIndex: -1, autofocus: true }, (ay ? 'Aylık' : 'Haftalık') + ' şablon sırası'), el('p', { className: 'hint' }, 'İlk sıradaki, şablon seçmemiş kişilerde kendiliğinden gelir. Sıra bütün kullanıcılarda geçerlidir.' + (Defter.bagli() ? '' : ' Diğer cihazlara gitmesi için cihazların bağlı olması gerekir.')), el('div', { className: 'srl' }, ...l.map(([, t], i) => el('div', { className: 'ds' }, el('div', { className: 'dm' }, el('b', {}, i + 1 + '. ' + t)), ...[[-1, '↑', 'Yukarı'], [1, '↓', 'Aşağı']].map(([y, s, a]) => el('button', { type: 'button', className: 'btn', 'aria-label': t + ': ' + a, disabled: !l[i + y], onclick: () => tasi(i, y) }, s))))),
      el('div', { className: 'row end' }, el('button', { type: 'button', className: 'btn', onclick: () => d.close() }, 'Vazgeç'), el('button', { type: 'button', className: 'btn pri', onclick: async () => { const q = await Defter.siraYaz([...l, ...sabGrup(!ay)].map(x => x[0])); if (q.error) return; d.close(); toast('Sıra kaydedildi'); } }, 'Kaydet')));
    if (odak) { const b = d.querySelectorAll('.srl .ds')[odak[0]].querySelectorAll('button'), x = b[odak[1] < 0 ? 0 : 1]; (x.disabled ? b[odak[1] < 0 ? 1 : 0] : x).focus(); } };
  ic(); d.onclose = () => { d.remove(); drawDuty(); }; document.body.append(d); d.showModal();
}
// Bütün ay tek sayfada.
function ayCizelge(gunler) {
  const s = vitrinSayfa('Nöbetçi Eczaneler', dayName(gunler[0], { month: 'long', year: 'numeric' })), { x, yaz } = s, g = duty.gunler, ilk = (new Date(gunler[0] + 'T12:00:00Z').getUTCDay() + 6) % 7, n = Math.ceil((ilk + gunler.length) / 7), y0 = 384, ar = 12, w = (s.W - 120 - 6 * ar) / 7, h = (1650 - y0 - 58 - n * ar) / n;
  if (!logoR.complete) logoR.addEventListener('load', () => drawDuty(), { once: true });
  ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'].forEach((t, i) => yaz(t, 60 + i * (w + ar) + w / 2, y0 + 24, w, 46, 34, i > 4 ? '#f8d692' : s.KR, { serif: 1 }));
  gunler.forEach((d, k) => { const q = ilk + k, a = 60 + q % 7 * (w + ar), b = y0 + 56 + Math.floor(q / 7) * (h + ar), biz = (g[d] || []).some(ours), sat = (h - 12) / 2; s.oval(biz ? '#f8d692' : q % 7 > 4 ? '#fbe9dc' : s.KR, a, b, w, h, 18); s.oval(biz ? '#a8691f' : s.B, a, b, 74, 58, 18); yaz(String(k + 1), a + 37, b + 30, 64, 50, 40, '#fff', { serif: 1 });
    [['Güzelyalı', s.B], ['Mudanya', s.YE]].forEach(([ilce, r], j) => { const l = (g[d] || []).filter(e => e.ilce === ilce), t = b + 6 + j * sat; if (j) { x.fillStyle = '#e6d6c3'; x.fillRect(a + 14, t, w - 28, 2); } const sol = j ? a + 16 : a + 84, en = a + w - 14 - sol;
      if (!l.length) return yaz(g[d] ? 'yayınlanmadı' : '–', sol, t + sat / 2, en, 40, 24, '#8a746b', { hiza: 'left', kalin: 400 }); yaz(l.map(e => title(e.ad).replace(/ Eczanesi$/, '')).join(', '), sol, t + sat * .34, en, sat * .5, 38, r, { hiza: 'left', serif: 1 }); yaz(l.map(e => telY(e.tel)).join(' '), sol, t + sat * .74, en, sat * .36, 28, '#2a1a1a', { hiza: 'left', kalin: 600 }); }); });
  s.oval('#fff', 800, 1674, 24, 24, 6); s.oval(s.B, 803, 1677, 18, 18, 5); yaz('Üstte Güzelyalı', 836, 1687, 330, 44, 30, s.KR, { hiza: 'left', kalin: 600 }); s.oval('#fff', 1110, 1674, 24, 24, 6); s.oval(s.YE, 1113, 1677, 18, 18, 5); yaz('Altta Mudanya', 1146, 1687, 330, 44, 30, s.KR, { hiza: 'left', kalin: 600 }); s.oval('#f8d692', 1400, 1674, 24, 24, 6); yaz('Nöbetçiyiz', 1436, 1687, 330, 44, 30, s.KR, { hiza: 'left', kalin: 600 });
  s.c.setAttribute('aria-label', 'Aylık nöbet çizelgesi, ' + dayName(gunler[0], { month: 'long', year: 'numeric' })); return s.c;
}
function cizelge(gunler) {
  if (sablon === 'ay') return ayCizelge(gunler);
  if (sablon.startsWith('ay-')) { if (!logoR.complete) logoR.addEventListener('load', () => drawDuty(), { once: true }); return aySablon(sablon.slice(3), gunler); }
  const dik = ['buyuk', 'gun'].includes(sablon), c = el('canvas', { className: 'czg' + (dik ? ' dik' : ''), role: 'img' }), W = c.width = dik ? 1754 : 2480, H = c.height = dik ? 2480 : 1754, x = c.getContext('2d'), SANS = '"Segoe UI",system-ui,sans-serif', B = '#82252e', K = '#3a3b3f', sol = 190, sag = W - (90), en = (sag - sol) / 7, g = duty.gunler; let F = SANS;
  const kutu = (r, a, b, w, h) => { x.fillStyle = r; x.fillRect(a, b, w, h); }, buyuk = s => s.toLocaleUpperCase('tr');
  // Metni alana sığana kadar küçültüp ortalar.
  const yaz = (s, cx, cy, w, h, boy, renk, kalin = 700, satir = 1.2) => { for (let b = boy; b >= 14; b -= 2) { x.font = kalin + ' ' + b + 'px ' + F; const l = []; let q = ''; for (const k of s.split(/\s+/)) { const t = q ? q + ' ' + k : k; if (q && x.measureText(t).width > w) { l.push(q); q = k; } else q = t; } l.push(q); if (b > 14 && (l.length * b * satir > h || l.some(t => x.measureText(t).width > w))) continue; x.fillStyle = renk; l.forEach((t, i) => x.fillText(t, cx, cy + (i - (l.length - 1) / 2) * b * satir)); return; } };
  const bilgi = () => c.setAttribute('aria-label', 'Nöbet çizelgesi. ' + (sablon === 'gun' ? [dayKey()] : gunler).map(d => dayName(d) + ': ' + ((g[d] || []).map(e => e.ilce + ' ' + title(e.ad)).join(', ') || 'yayınlanmadı')).join('. ')), UYARI = 'Nöbet bilgileri değişebilir; gitmeden önce eczaneyi arayarak teyit ediniz.';
  x.textAlign = 'center'; x.textBaseline = 'middle';
  if (sablon !== 'klasik') {
    kutu('#fff', 0, 0, W, H); if (dik) kutu(B, 0, 0, W, 24); const lg = (cx, y, h) => { if (logoR.complete && logoR.naturalWidth) { const w = h * logoR.naturalWidth / logoR.naturalHeight; x.drawImage(logoR, cx - w / 2, y, w, h); } else logoR.addEventListener('load', () => drawDuty(), { once: true }); };
    const sola = (s, ...a) => { x.textAlign = 'left'; yaz(s, ...a); x.textAlign = 'center'; };
    const ara = dayName(gunler[0], { day: 'numeric', month: 'long' }) + ' – ' + dayName(gunler[6], { day: 'numeric', month: 'long', year: 'numeric' }), sonu = d => (new Date(d + 'T12:00:00Z').getUTCDay() + 6) % 7 > 4, bosYaz = d => g[d] ? 'Henüz yayınlanmadı' : 'Bilgi yok', ince = s => title(s).replace(/Mustafakemal/g, 'Mustafa Kemal'), bul = (d, i) => (g[d] || []).filter(e => e.ilce === i).slice(0, 2);
    const oval = (r, a, b, w, h, k) => { x.fillStyle = r; x.beginPath(); x.roundRect(a, b, w, h, k); x.fill(); };
    if (sablon === 'vitrin') {
      // Bordo zemin, eczane rafı ve her gün için kemerli bir pencere.
      const SERIF = '"Palatino Linotype",Palatino,"Book Antiqua",Georgia,serif', KR = '#fffaf2', AL = '#d9a35b', YE = '#3d5a4d', PM = '#f3c9b4';
      const z = x.createLinearGradient(0, 0, W, H); z.addColorStop(0, '#5c1420'); z.addColorStop(.55, '#8a2331'); z.addColorStop(1, '#6a1825'); x.fillStyle = z; x.fillRect(0, 0, W, H);
      const isik = x.createRadialGradient(W * .5, 300, 60, W * .5, 300, 1300); isik.addColorStop(0, 'rgba(226,110,92,.42)'); isik.addColorStop(1, 'rgba(226,110,92,0)'); x.fillStyle = isik; x.fillRect(0, 0, W, H);
      // Eczane rafı: ince altın çizgilerle kavanoz, şişe, havan ve terazi.
      const cz = (ad, a, b, k, aci = 0, o = 1) => { const [gv, ay] = RAF[ad]; x.save(); x.globalAlpha = o; x.translate(a, b); x.rotate(aci); x.scale(k, k); x.lineCap = x.lineJoin = 'round'; x.fillStyle = 'rgba(255,243,226,.1)'; x.strokeStyle = '#f3cf9d'; x.lineWidth = 4 / k; const p = new Path2D(gv); x.fill(p); x.stroke(p); if (ay) { x.lineWidth = 2.8 / k; x.strokeStyle = 'rgba(243,207,157,.8)'; x.stroke(new Path2D(ay)); } x.restore(); };
      [['kavanoz', 1846, 1.42], ['damla', 1990, 1.3], ['havan', 2164, 1.35], ['sise', 2340, 1.4]].forEach(([n, a, k]) => cz(n, a, 336, k)); x.strokeStyle = AL; x.lineWidth = 5; x.lineCap = 'round'; x.beginPath(); x.moveTo(1740, 339); x.lineTo(W - 40, 339); x.stroke();
      [['kapsul', 130, 1690, 1, -.5], ['arti', 262, 1700, .9, .2], ['hap', 372, 1682, .9, .6], ['kapsul', 492, 1694, .9, .5], ['kapsul', W - 130, 1690, 1, .5], ['arti', W - 262, 1700, .9, -.2], ['hap', W - 372, 1682, .9, -.6], ['kapsul', W - 492, 1694, .9, -.5]].forEach(([n, a, b, k, q]) => cz(n, a, b, k, q, .75));
      // Logo, sayfa kenarıyla hizalı krem bir çerçevede ortalanır.
      x.save(); x.shadowColor = 'rgba(40,5,12,.45)'; x.shadowBlur = 36; x.shadowOffsetY = 12; oval(KR, 60, 44, 390, 296, 48); x.restore(); x.strokeStyle = AL; x.lineWidth = 4; x.beginPath(); x.roundRect(73, 57, 364, 270, 37); x.stroke(); lg(255, 84, 216);
      F = SERIF; sola('Nöbetçi Eczaneler', 520, 148, 1160, 180, 164, KR); F = SANS; x.fillStyle = AL; x.fillRect(526, 260, 90, 6); sola(ara, 644, 264, 1100, 80, 58, PM, 600);
      const ar = 22, w = (W - 120 - 6 * ar) / 7, y0 = 400, h = 1216, orta = y0 + 330, uz = (h - 330 - 34) / 2;
      const pencere = (a, b, w, h) => { x.beginPath(); x.moveTo(a, b + h - 26); x.lineTo(a, b + w * .5); x.bezierCurveTo(a, b + w * .16, a + w * .24, b, a + w / 2, b); x.bezierCurveTo(a + w * .76, b, a + w, b + w * .16, a + w, b + w * .5); x.lineTo(a + w, b + h - 26); x.arcTo(a + w, b + h, a + w - 26, b + h, 26); x.lineTo(a + 26, b + h); x.arcTo(a, b + h, a, b + h - 26, 26); x.closePath(); };
      gunler.forEach((d, i) => { const a = 60 + i * (w + ar), cx = a + w / 2, biz = (g[d] || []).some(ours);
        x.save(); x.shadowColor = 'rgba(40,5,12,.5)'; x.shadowBlur = 36; x.shadowOffsetY = 16; const zem = x.createLinearGradient(0, y0, 0, y0 + h); zem.addColorStop(0, biz ? '#f8d692' : '#fffdf8'); zem.addColorStop(1, biz ? '#fdf0d2' : '#fbf1e4'); x.fillStyle = zem; pencere(a, y0, w, h); x.fill(); x.restore(); x.strokeStyle = biz ? '#a8691f' : AL; x.lineWidth = biz ? 6 : 3; pencere(a + 11, y0 + 11, w - 22, h - 22); x.stroke();
        F = SERIF; yaz(dayName(d, { day: 'numeric' }), cx, y0 + 118, w - 90, 170, 158, B); yaz(dayName(d, { weekday: 'long' }), cx, y0 + 228, w - 50, 64, 54, '#2a1a1a'); F = SANS; yaz(dayName(d, { month: 'long' }), cx, y0 + 282, w - 60, 44, 34, '#6b4a42', 600);
        [['Güzelyalı', 0, B], ['Mudanya', 1, YE]].forEach(([ilce, j, r]) => { const b = orta + j * uz, l = bul(d, ilce), u = (uz - 62) / (l.length || 1); oval(r, a + 24, b, w - 48, 50, 25); yaz(buyuk(ilce), cx, b + 27, w - 90, 40, 29, '#fff'); if (!l.length) yaz(bosYaz(d), cx, b + uz / 2 + 10, w - 80, 120, 32, '#6b4a42', 400);
          l.forEach((e, k) => { const t = b + 58 + k * u; F = SERIF; yaz(ince(e.ad).replace(/ Eczanesi$/, ''), cx, t + u * .19, w - 44, u * .32, 62, r); F = SANS; yaz(telY(e.tel), cx, t + u * .44, w - 62, u * .13, 42, '#2a1a1a'); yaz(ince(e.adres), cx, t + u * .74, w - 56, u * .42, 30, '#4f3a35', 400, 1.22); }); });
        if (biz) { oval('#a8691f', cx - 118, y0 - 26, 236, 54, 27); yaz('NÖBETÇİYİZ', cx, y0 + 2, 210, 44, 31, '#fff'); } });
      yaz(UYARI, W / 2, 1688, W - 900, 50, 34, KR, 600); bilgi(); return c;
    }
    if (!dik) { lg(230, 60, 200); sola('Nöbetçi Eczaneler', 440, 128, 1200, 110, 100, B); sola('Güzelyalı ve Mudanya', 444, 212, 1000, 60, 46, '#5c5450', 400); x.textAlign = 'right'; yaz(ara, W - 70, 160, 1000, 80, 60, '#2a2422'); x.textAlign = 'center'; }
    if (sablon === 'kart') {
      const ar = 18, w = (W - 140 - 6 * ar) / 7, y0 = 300, h = 1350;
      gunler.forEach((d, i) => { const a = 70 + i * (w + ar), cx = a + w / 2, hs = sonu(d); oval('#f6f1e6', a, y0, w, h, 26); oval(hs ? '#8a5a17' : B, a, y0, w, 250, 26); kutu(hs ? '#8a5a17' : B, a, y0 + 200, w, 50); yaz(dayName(d, { day: 'numeric' }), cx, y0 + 90, w - 30, 140, 130, '#fff'); yaz(dayName(d, { month: 'long' }), cx, y0 + 172, w - 30, 40, 34, '#fff', 400); yaz(dayName(d, { weekday: 'long' }), cx, y0 + 216, w - 30, 50, 42, '#fff');
        [['Güzelyalı', 0, B], ['Mudanya', 1, K]].forEach(([ilce, j, r]) => { const b = y0 + 268 + j * 541, bh = 523, l = bul(d, ilce), u = (bh - 70) / (l.length || 1); oval(l.some(ours) ? '#efd9db' : '#fff', a + 12, b, w - 24, bh, 18); oval(r, a + 34, b + 22, w - 68, 48, 24); yaz(buyuk(ilce), cx, b + 47, w - 80, 40, 28, '#fff'); if (!l.length) yaz(bosYaz(d), cx, b + bh / 2, w - 60, 120, 32, '#6d625d', 400);
          l.forEach((e, k) => { const t = b + 70 + k * u; yaz(ince(e.ad).replace(/ Eczanesi$/, ''), cx, t + u * .21, w - 44, u * .3, 54, r); yaz(telY(e.tel), cx, t + u * .44, w - 36, u * .13, 40, '#2a2422'); yaz(ince(e.adres), cx, t + u * .74, w - 48, u * .46, 30, '#4b4340', 400, 1.25); }); }); });
      yaz(UYARI, W / 2, 1704, W - 200, 50, 34, '#5c5450', 400); bilgi(); return c;
    }
    if (sablon === 'buyuk') {
      // Günler alt alta, eczane adları uzaktan okunacak büyüklükte.
      lg(210, 60, 210); yaz('NÖBETÇİ ECZANELER', 1060, 130, 1200, 110, 96, B); yaz(dayName(gunler[0], { day: 'numeric', month: 'long' }) + ' – ' + dayName(gunler[6], { day: 'numeric', month: 'long', year: 'numeric' }), 1060, 230, 1200, 60, 48, '#5c5450', 400);
      const X = [60, 410, 1052, 1694], y0 = 330; kutu(K, X[0], y0, X[3] - X[0], 90); yaz('GÜZELYALI', (X[1] + X[2]) / 2, y0 + 46, 600, 70, 50, '#fff'); yaz('MUDANYA', (X[2] + X[3]) / 2, y0 + 46, 600, 70, 50, '#fff'); const sh = 274;
      gunler.forEach((d, i) => { const y = y0 + 90 + i * sh, hs = (new Date(d + 'T12:00:00Z').getUTCDay() + 6) % 7 > 4; kutu(i % 2 ? '#faf7ef' : '#fff', X[0], y, X[3] - X[0], sh); yaz(dayName(d, { weekday: 'long' }), (X[0] + X[1]) / 2, y + 100, 320, 90, 58, hs ? B : '#2a2422'); yaz(dayName(d, { day: 'numeric', month: 'long' }), (X[0] + X[1]) / 2, y + 172, 320, 60, 42, '#5c5450', 400);
        [['Güzelyalı', 1], ['Mudanya', 2]].forEach(([ilce, j]) => { const l = (g[d] || []).filter(e => e.ilce === ilce).slice(0, 2), a = X[j], w = X[j + 1] - a, cx = a + w / 2; if (l.some(ours)) kutu('#efd9db', a, y, w, sh); if (!l.length) yaz(g[d] ? 'Henüz yayınlanmadı' : 'Bilgi yok', cx, y + sh / 2, w - 40, 60, 36, '#6d625d', 400); const u = sh / (l.length || 1); l.forEach((e, k) => { const t = y + k * u; yaz(title(e.ad).replace(/ Eczanesi$/, ''), cx, t + u * .27, w - 30, u * .4, 72, B); yaz(telY(e.tel), cx, t + u * .56, w - 30, u * .2, 48, '#2a2422'); yaz(title(e.adres), cx, t + u * .82, w - 30, u * .3, 32, '#4b4340', 400, 1.15); }); });
        kutu('#ddd6c5', X[0], y + sh - 2, X[3] - X[0], 2); }); kutu('#ddd6c5', X[1], y0 + 90, 2, 7 * sh); kutu('#ddd6c5', X[2], y0 + 90, 2, 7 * sh); yaz(UYARI, W / 2, 2410, W - 160, 60, 36, '#5c5450', 400); bilgi(); return c;
    }
    // Yalnızca bugün: dev yazı ve yol tarifi karekodu.
    const bg = dayKey(), l = (g[bg] || []).slice(0, 3); lg(W / 2, 70, 270); yaz('BUGÜN NÖBETÇİ', W / 2, 490, W - 200, 170, 150, B); yaz(dayName(bg), W / 2, 610, W - 200, 90, 66, '#2a2422', 400); if (!l.length) yaz('Nöbet listesi henüz yayınlanmadı', W / 2, 1300, W - 300, 200, 70, '#5c5450', 400);
    const u = 1640 / Math.max(2, l.length); l.forEach((e, i) => { const y = 700 + i * u, h = u - 40, qr = e.harita ? Math.min(400, h - 230) : 0, sw = W - 360 - (qr ? qr + 60 : 0); kutu(ours(e) ? '#efd9db' : '#faf7ef', 90, y, W - 180, h); kutu(e.ilce === 'Mudanya' ? K : B, 90, y, 20, h);
      sola(buyuk(e.ilce), 170, y + 70, 800, 70, 52, e.ilce === 'Mudanya' ? K : B); sola(title(e.ad), 170, y + h * .36, sw, h * .34, 110, '#2a2422', 700, 1.1); sola(telY(e.tel), 170, y + h * .61, sw, 100, 84, B); sola(title(e.adres), 170, y + h * .83, sw, h * .24, 48, '#4b4340', 400);
      if (qr) { const q = qrcode(0, 'M'); q.addData(e.harita); q.make(); const n = q.getModuleCount(), k = Math.floor(qr / (n + 8)), b = k * (n + 8), qx = W - 150 - b, qy = y + (h - b) / 2 - 20; kutu('#fff', qx, qy, b, b); x.fillStyle = '#000'; for (let r = 0; r < n; r++) for (let s = 0; s < n; s++) if (q.isDark(r, s)) x.fillRect(qx + (s + 4) * k, qy + (r + 4) * k, k, k); yaz('Yol tarifi için okutun', qx + b / 2, qy + b + 36, b, 40, 32, '#4b4340', 400); } });
    yaz(UYARI, W / 2, 2410, W - 160, 60, 36, '#5c5450', 400); bilgi(); return c;
  }
  kutu('#f5f2e7', 0, 0, W, H); if (logoR.complete && logoR.naturalWidth) { const h = 230, w = h * logoR.naturalWidth / logoR.naturalHeight; x.drawImage(logoR, 90, 70, w, h); } else logoR.addEventListener('load', () => drawDuty(), { once: true });
  const bx = 480; kutu(B, bx, 80, sag - bx, 200); kutu('#c39a4d', bx, 280, sag - bx, 6); yaz('GÜZELYALI-MUDANYA NÖBET ÇİZELGESİ', (bx + sag) / 2, 182, sag - bx - 80, 170, 84, '#fff');
  const biz = d => (g[d] || []).some(ours); gunler.forEach((d, i) => { if (biz(d)) kutu('#efd9db', sol + i * en, 330, en, 170); const cx = sol + (i + .5) * en; yaz(dayName(d, { day: 'numeric', month: 'long', year: 'numeric' }), cx, 378, en - 16, 50, 34, '#2a2422'); yaz(dayName(d, { weekday: 'long' }), cx, 446, en - 16, 60, 44, B); }); kutu('#c39a4d', sol, 500, sag - sol, 5);
  for (const [ilce, y, r] of [['Güzelyalı', 530, B], ['Mudanya', 1090, K]]) {
    const h = 520, sw = 100; kutu(r, sol - sw, y, sw, h); x.save(); x.translate(sol - sw / 2, y + h / 2); x.rotate(-Math.PI / 2); yaz(buyuk(ilce), 0, 0, h - 40, 90, 54, '#fff'); x.restore(); kutu('#fff', sol, y, sag - sol, h); kutu('#f8f5ec', sol, y + h - 95, sag - sol, 95);
    gunler.forEach((d, i) => { const l = (g[d] || []).filter(e => e.ilce === ilce), a = sol + i * en, cx = a + en / 2; if (l.some(ours)) kutu('#efd9db', a, y, en, h);
      if (!l.length) yaz(g[d] ? 'Henüz yayınlanmadı' : 'Bilgi yok', cx, y + h / 2, en - 40, 120, 30, '#6d625d', 400); else { const p = l.length, u = h / p; l.slice(0, 3).forEach((e, j) => { const t = y + j * u, tb = 95 / p; yaz(buyuk(e.ad), cx, t + u * .2, en - 24, u * .34, p > 1 ? 32 : 42, r); yaz(buyuk(e.adres).replace(/MUSTAFAKEMAL/g, 'MUSTAFA KEMAL'), cx, t + (u - tb) * (.72), en - (24), (u - tb) * (.48), p > 1 ? 22 : 28, '#4b4340', 400, 1.3); yaz(telY(e.tel), cx, t + u - tb / 2, en - 16, tb, 36, '#2a2422'); }); }
      kutu('#ddd6c5', a + en - 2, y, 2, h); }); kutu(r, sol, y, sag - sol, 6); }
  x.fillStyle = '#5c5450'; x.font = 'italic 400 34px ' + F; x.fillText('Nöbet bilgileri değişebilir; gitmeden önce eczaneyi arayarak teyit ediniz.', W / 2, 1674);
  bilgi(); return c;
}
async function openAll(g, sites) { if (sites.length > 8 && !await ask(sites.length + ' site birden açılsın mı?', 'Aç')) return; let note; for (const x of sites) note = (await api.open(x.id)).note || note; toast(note || g.name + ': ' + sites.length + ' site açılıyor'); }
function modal(title, body, onSave, del) {
  const d = $('#dlg'), err = el('p', { className: 'err', role: 'alert' });
  const f = el('form', { method: 'dialog' }, el('h2', {}, title), ...body, err, el('div', { className: 'row end' }, del ? el('button', { type: 'button', className: 'btn dan', onclick: del }, 'Sil') : null, el('span', { className: 'sp' }),
    el('button', { type: 'button', className: 'btn', onclick: () => d.close() }, 'Vazgeç'), el('button', { className: 'btn pri' }, 'Kaydet')));
  f.onsubmit = async e => { e.preventDefault(); const m = await onSave(); if (m) err.textContent = m; else d.close(); };
  d.replaceChildren(f); if (!d.open) d.showModal(); if (!D.mobile) d.querySelector('input,textarea')?.focus();
}
function ask(text, yes) {
  return new Promise(res => { const d = el('dialog', {}, el('h2', {}, text), el('div', { className: 'row end' }, el('button', { className: 'btn', onclick: () => d.close('') }, 'Vazgeç'), el('button', { className: 'btn pri', onclick: () => d.close('1') }, yes))); d.onclose = () => { d.remove(); res(d.returnValue === '1'); }; document.body.append(d); d.showModal(); });
}
const field = (t, i) => i.classList?.contains('ayy') ? el('div', { className: 'alan' }, t, i) : el('label', {}, t, i);
// Ay ve yıl seçici. Tarayıcının kendi kutusu cihazın dilini kullandığı için ay adları burada Türkçe yazılır. value: YYYY-AA ya da boş.
const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
function aySec(v = '') {
  const by = +dayKey().slice(0, 4), iki = i => String(i).padStart(2, '0'), a = options('', [['', 'Ay'], ...AYLAR.map((t, i) => [iki(i + 1), iki(i + 1) + ' ' + t])]), y = options('', [['', 'Yıl'], ...Array.from({ length: 14 }, (_, i) => [String(by - 2 + i), String(by - 2 + i)])]), k = el('div', { className: 'ayy' }, a, y); a.setAttribute('aria-label', 'Ay'); y.setAttribute('aria-label', 'Yıl');
  a.onchange = () => { if (a.value && !y.value) y.value = String(by + (a.value < dayKey().slice(5, 7) ? 1 : 0)); if (!a.value) y.value = ''; };
  Object.defineProperty(k, 'value', { get: () => a.value || y.value ? y.value + '-' + a.value : '', set: t => { const [p, q] = String(t || '').split('-'); if (p && ![...y.options].some(o => o.value === p)) y.append(el('option', { value: p }, p)); y.value = p || ''; a.value = q || ''; } }); k.focus = () => a.focus(); k.value = v; return k;
}
const options = (sel, arr) => { const s = el('select', {}, ...arr.map(([v, t]) => el('option', { value: v }, t))); s.value = sel; return s; };
const groupSel = v => options(v, [...S().groups.map(g => [g.id, g.name]), ['', 'Grupsuz']]);
const defGroup = type => S().groups.some(g => g.id === cur) ? cur : (S().items.findLast(x => x.type === type) || {}).group ?? (type === 'file' ? S().groups.find(g => /excel|dosya/i.test(g.name))?.id : S().groups[0]?.id) ?? '';
function itemForm(x, type = x?.type, target = '') {
  const isNew = !x, site = type === 'site', hid = el('input', { type: 'checkbox', checked: !!x?.gizli }), name = el('input', { value: x?.name || '', maxLength: 100 }), tg = el('input', { value: x?.target || target, placeholder: site ? 'ornek: www.bek.org.tr' : '' }), note = el('input', { value: x?.note || '', maxLength: 200 }), gr = groupSel(x ? x.group : defGroup(type));
  const body = [site ? field('Site adresi', tg) : el('label', {}, 'Dosya', el('div', { className: 'row' }, tg, el('button', { type: 'button', className: 'btn', onclick: async () => { const p = await api.pick(false); if (p[0]) tg.value = p[0]; } }, 'Seç…')), !isNew ? el('button', { type: 'button', className: 'lnk', onclick: () => api.reveal(x.id) }, 'Klasörde göster') : null),
    field('Görünen ad', name), field('Grup', gr), field('Not (isteğe bağlı)', note), site ? el('label', { className: 'ck' }, hid, 'Yalnızca giriş yapınca göster') : null];
  modal(isNew ? 'Site ekle' : site ? 'Siteyi düzenle' : 'Dosyayı düzenle', body, async () => {
    let t = tg.value.trim(); if (site) { t = await api.normUrl(t); if (!t || t.error) return 'Geçerli bir site adresi yazın.'; } else if (!/^([a-z]:[\\/]|\\\\|\/)/i.test(t)) return 'Listeden bir dosya seçin.';
    const v = { name: name.value.trim() || (site ? new URL(t).hostname.replace(/^www\./, '') : base(t)), target: t, group: gr.value, note: note.value.trim(), gizli: site && hid.checked };
    if (isNew) S().items.push({ id: uid(), type, fav: false, ...v }); else Object.assign(S().items.find(i => i.id === x.id), v);
    await save(isNew ? v.name + ' eklendi' : 'Değişiklik kaydedildi');
  }, isNew ? null : async () => { if (await ask(x.name + ' listeden silinsin mi?' + (site ? '' : ' Dosyanın kendisi silinmez.'), 'Sil')) { S().items = S().items.filter(i => i.id !== x.id); $('#dlg').close(); save('Listeden silindi'); } });
}
function addFiles(paths) {
  const g = defGroup('file'); let n = 0;
  for (const p of paths) if (p && !S().items.some(i => i.target === p)) { S().items.push({ id: uid(), type: 'file', name: base(p).replace(/\.[^.]+$/, '') || base(p), target: p, group: g, fav: false, note: '' }); n++; }
  if (n) save(n + ' dosya eklendi'); else if (paths.length) toast('Seçilen dosyalar zaten listede.');
}
function groupForm(g) {
  const name = el('input', { value: g?.name || '', maxLength: 60 }); let color = g?.color || D.colors[S().groups.length % D.colors.length];
  const cols = el('div', { className: 'cols' }, ...D.colors.map((c, i) => el('input', { type: 'radio', name: 'c', checked: c === color, style: 'background:' + c, 'aria-label': 'Renk ' + (i + 1), onchange: () => { color = c; } })));
  const move = k => { const a = S().groups, i = a.findIndex(z => z.id === g.id), j = i + k; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; save(); };
  modal(g ? 'Grubu düzenle' : 'Yeni grup', [field('Grup adı', name), el('b', {}, 'Renk'), cols, g ? el('div', { className: 'row' }, el('button', { type: 'button', className: 'btn', onclick: () => move(-1) }, 'Yukarı taşı'), el('button', { type: 'button', className: 'btn', onclick: () => move(1) }, 'Aşağı taşı')) : null], async () => {
    const n = name.value.trim(); if (!n) return 'Grup adı yazın.'; if (S().groups.some(z => z.id !== g?.id && low(z.name) === low(n))) return 'Bu adda bir grup zaten var.';
    if (g) Object.assign(S().groups.find(z => z.id === g.id), { name: n, color }); else S().groups.push({ id: uid(), name: n, color }); await save('Grup kaydedildi');
  }, g ? async () => { if (await ask(g.name + ' grubu silinsin mi? İçindekiler Grupsuz bölümüne geçer.', 'Sil')) { S().groups = S().groups.filter(z => z.id !== g.id); S().items.forEach(i => { if (i.group === g.id) i.group = ''; }); $('#dlg').close(); save('Grup silindi'); } } : null);
}
let upd = null;
async function upCheck(manual) {
  const r = await api.upCheck(); if (r.error) { if (manual) toast('Güncelleme denetlenemedi. İnternet bağlantısını kontrol edin.'); return; }
  upd = r.update;
  // Güncelleme arka planda iner; program bir sonraki açılışta yeni sürümle başlar.
  if (upd && !upd.full && !upd.ready) { const i = await api.upInstall(); if (i.error) { upd = null; if (manual) toast(i.error); return; } upd.ready = true; }
  // Program yeni açıldıysa ve kimse giriş yapmadıysa güncelleme hemen uygulanır.
  if (upd?.ready && !manual && (kapali ? !$('#lp').value : performance.now() < 45000 && D?.guest) && !document.querySelector('dialog[open]')) { toast('Güncelleme kuruluyor, program yeniden açılıyor'); return api.upRestart(); }
  $('#upd').hidden = !upd; if (upd) $('#upd span').textContent = upd.full ? 'Sürüm ' + upd.version + ' için tıklayın' : 'Sonraki açılışta sürüm ' + upd.version + ' başlar'; else if (manual) toast('En güncel sürümü kullanıyorsunuz.');
  if (upd && manual) upForm();
}
function upForm() {
  const d = $('#dlg'), err = el('p', { className: 'err', role: 'alert' }), go = el('button', { type: 'button', className: 'btn pri' }, 'Şimdi yeniden başlat'), later = el('button', { type: 'button', className: 'btn', onclick: () => d.close() }, 'Sonra');
  go.onclick = async () => { go.disabled = later.disabled = true; go.textContent = 'Yeniden açılıyor…'; const r = await api.upRestart(); if (r.error) { err.textContent = r.error; go.disabled = later.disabled = false; } };
  d.replaceChildren(el('h2', {}, 'Sürüm ' + upd.version + ' hazır'), upd.notes.length ? el('ul', {}, ...upd.notes.map(n => el('li', {}, n))) : '',
    el('p', { className: 'hint' }, upd.full ? 'Bu sürüm için kurulum dosyasını yeniden indirip kurmanız gerekir.' : 'Güncelleme indi. Programı bir sonraki açışınızda kendiliğinden kurulur. Beklemek istemezseniz şimdi yeniden başlatın.'), err, el('div', { className: 'row end' }, later, upd.full ? null : go));
  if (!d.open) d.showModal();
}
const pw = ac => el('input', { type: 'password', maxLength: 100, autocomplete: ac || 'new-password' });
const ortakYazi = r => r.ortak === 'tamam' ? ' Bütün cihazlarda geçerli.' : r.ortak === 'bekliyor' ? ' Diğer cihazlara internet gelince geçecek.' : ' Yalnızca bu cihazda geçerli.';
function passForm() {
  const o = pw('current-password'), n = pw(), n2 = pw();
  modal('Şifre değiştir', [field('Mevcut şifre', o), field('Yeni şifre (en az 4 karakter)', n), field('Yeni şifre, tekrar', n2)], async () => {
    if (n.value !== n2.value) return 'Yeni şifreler aynı değil.'; const r = await api.passwd(o.value, n.value); if (r.error) return r.error; D.user = r.user; render(); toast('Şifreniz değiştirildi.' + ortakYazi(r)); });
}
async function usersForm() {
  const r = await api.users(); if (r.error) return toast(r.error);
  const d = $('#dlg'), err = el('p', { className: 'err', role: 'alert' }), n = el('input', { maxLength: 60, autocapitalize: 'none' }), p = pw(), fu = el('input', { maxLength: 80 });
  const dg = (t, f, c = '') => el('button', { type: 'button', className: 'btn ' + c, onclick: f }, t);
  const rows = [...[...r.users].sort((a, b) => b.admin - a.admin), { id: 'misafir', name: 'Misafir', full: 'Giriş yapmadan kullanan', m: 1 }].map(u => {
    const ad = u.name || (u.admin ? 'Yönetici' : 'İlk kullanıcı'), sf = el('b', {}, '••••••'), nt = el('p', { className: 'hint', hidden: true }, 'Bu şifre eskiden belirlendiği için görünmüyor. “Şifre ver” ile yenileyin; bundan sonra belirlenen her şifre burada görünür.');
    const gs = el('button', { type: 'button', className: 'lnk', onclick: async () => { if (gs.textContent === 'Gizle') { sf.textContent = '••••••'; gs.textContent = 'Göster'; return; } const q = await api.userSifre(u.id); if (q.error) { err.textContent = q.error; return; } if (q.sifre) { sf.textContent = q.sifre; gs.textContent = 'Gizle'; } else nt.hidden = false; } }, 'Göster');
    return el('section', { className: 'kul' }, el('div', { className: 'kulb' }, el('i', {}, ad.slice(0, 1).toLocaleUpperCase('tr')), el('div', {}, el('b', {}, ad), el('span', {}, u.admin ? 'Yönetici' : u.full || (u.name ? 'Kullanıcı' : 'Henüz giriş yapmadı')))),
      u.admin || u.m || !u.name ? null : el('div', { className: 'kuls' }, el('span', {}, 'Şifre'), sf, gs), u.admin || u.m || !u.name ? null : nt,
      u.admin ? null : el('div', { className: 'kuld' }, u.m || !u.name ? null : dg('Şifre ver', () => { const x = pw(); x.type = 'text'; x.autocapitalize = 'none'; modal(ad + ' için yeni şifre', [field('Yeni şifre (en az 4 karakter)', x)], async () => { const q = await api.userReset(u.id, x.value); if (q.error) return q.error; toast(ad + ' için şifre yenilendi.' + ortakYazi(q)); setTimeout(usersForm); }); }),
        dg('Görünürlük', () => gorunumForm(u.id)), D.report ? dg('Rapor sayfaları', () => Rapor.izinler(u.id)) : null, u.m ? null : dg('Sil', async () => { if (!await ask(ad + ' silinsin mi?', 'Sil')) return; const q = await api.userDel(u.id); if (q.error) err.textContent = q.error; else usersForm(); }, 'dan')));
  });
  const f = el('form', {}, el('h2', {}, 'Kullanıcılar'), el('div', { className: 'ul' }, ...rows), el('b', {}, 'Yeni kullanıcı'), el('div', { className: 'row' }, field('Kullanıcı adı', n), field('Şifre', p)), field('Ad soyad (karşılamada görünür)', fu), err,
    el('div', { className: 'row end' }, el('button', { type: 'button', className: 'btn', onclick: () => d.close() }, 'Kapat'), el('button', { className: 'btn pri' }, 'Ekle')));
  f.onsubmit = async e => { e.preventDefault(); const q = await api.userAdd(n.value, p.value, fu.value); if (q.error) err.textContent = q.error; else { toast(n.value.trim() + ' eklendi'); usersForm(); } };
  d.replaceChildren(f); if (!d.open) d.showModal();
}
// Kim neyi görsün: her kişi ve giriş yapmamış misafir için göster/gizle.
async function gorunumForm(kisi) {
  const u = await api.users(); if (u.error) return toast(u.error); await Defter.yukle(true);
  const kl = [['misafir', 'Misafir (giriş yapmadan)'], ...u.users.filter(x => !x.admin).map(x => [x.id, x.name || 'İlk kullanıcı'])], s = S().settings, M = {}, ilk = {};
  // Misafir için açılanlar, kişiler için gizlenenler saklanır.
  for (const [id] of kl) { M[id] = new Set(Defter.gorunumOku(id) || (id === 'misafir' ? [s.pubDuty && 'duty', ...(s.pubSite ? ['site', 'fav'] : [])].filter(Boolean) : [])); ilk[id] = [...M[id]].sort().join(); } if ([...M.misafir].some(k => k.startsWith('a-'))) M.misafir.add('arac');
  let kim = kl.some(k => k[0] === kisi) ? kisi : (kl[1] || kl[0])[0]; const BL = [['Sayfalar', null, Object.entries(VIEWS).filter(([k]) => k !== 'all')], ['Defterler', 'defter', Defter.bolumler()], ['Araçlar', 'arac', Arac.bolumler()]], kut = el('div', { className: 'gnl' }), kis = el('div', { className: 'gnk', role: 'group', 'aria-label': 'Kişi' }), alt = el('div', {}), hep = el('input', { type: 'checkbox' }), hepL = el('label', { className: 'ck' }, hep, 'Aynısını bütün kullanıcılara uygula');
  const mi = () => kim === 'misafir', acikMi = k => M[kim].has(k) === mi(), koy = (k, a) => { M[kim][a === mi() ? 'add' : 'delete'](k); const c = BL.find(b => b[1] === k)?.[2]; if (mi() && a && c && !c.some(x => acikMi(x[0]))) for (const [x] of c) if (!HASSAS.includes(x)) M[kim].add(x); };
  function ciz() {
    kis.replaceChildren(...kl.map(([id, ad]) => el('button', { type: 'button', 'aria-pressed': String(id === kim), className: id === kim ? 'on' : '', onclick: () => { kim = id; ciz(); kut.scrollTop = 0; } }, ad)));
    kut.replaceChildren(...BL.flatMap(([ad, ust, l]) => {
      const g = l.filter(([k]) => !(mi() && k === 'recete')), pasif = ust && !acikMi(ust), hepsi = g.every(([k]) => acikMi(k));
      return [el('div', { className: 'gnb' }, el('h3', {}, ad), pasif ? el('span', { className: 'hint' }, ad + ' sayfası gizli') : el('button', { type: 'button', className: 'lnk', onclick: () => { for (const [k] of g) koy(k, !hepsi); ciz(); } }, hepsi ? 'Hepsini gizle' : 'Hepsini göster')),
        ...g.map(([k, t]) => { const c = el('input', { type: 'checkbox', checked: acikMi(k), disabled: pasif, onchange: () => { koy(k, c.checked); const y = kut.scrollTop; ciz(); kut.scrollTop = y; kut.querySelector('[data-k="' + k + '"]')?.focus(); } }); c.setAttribute('role', 'switch'); c.dataset.k = k; return el('label', { className: 'gns' + (pasif ? ' ps' : '') }, el('span', {}, t, k === 'report' ? el('small', {}, 'Sayfaları Kullanıcılar ekranında, “Rapor sayfaları”ndan seçilir') : mi() && HASSAS.includes(k) ? el('small', {}, 'Özel bilgi içerir') : null), el('em', {}, c.checked && !pasif ? 'Görünür' : 'Gizli'), c); })];
    }));
    hepL.hidden = mi() || kl.length < 3; alt.replaceChildren(el('p', { className: 'hint' }, mi() ? 'Açtıklarınızı bu cihazın başına geçen herkes şifresiz görür ve kullanır.' : 'Gizlenen bölüm bu kişinin menüsünde, ana sayfasında, aramasında ve bildirimlerinde de çıkmaz. Siz her zaman hepsini görürsünüz.'), Defter.bagli() ? '' : el('p', { className: 'hint' }, 'Cihazlar henüz birbirine bağlı değil. Bu ayar şimdilik yalnızca ' + (D.mobile ? 'bu telefonda' : 'bu bilgisayarda') + ' geçerlidir; bağlantı kurulunca hepsine gider.'));
  }
  ciz(); modal('Kim neyi görsün?', [kis, kut, hepL, alt], async () => {
    if (hep.checked && !mi()) for (const [id] of kl) if (id !== 'misafir') M[id] = new Set(M[kim]);
    const mf = M.misafir; for (const [, u, l] of BL) if (u && !mf.has(u)) for (const [k] of l) mf.delete(k);
    const oz = BL.flatMap(b => b[2]).filter(([k]) => HASSAS.includes(k) && mf.has(k) && !ilk.misafir.split(',').includes(k)); if (oz.length && !await ask('Şunlar şifresiz görünecek: ' + oz.map(x => x[1]).join(', ') + '. Bu cihazın başına geçen herkes görebilir. Açılsın mı?', 'Aç')) return 'Kaydedilmedi. İstemediklerinizi kapatıp yeniden kaydedin.'; const rp = mf.has('report') && !ilk.misafir.split(',').includes('report');
    for (const [id] of kl) { const y = [...M[id]].sort(); if (y.join() === ilk[id]) continue; const q = await Defter.gorunumYaz(id, y); if (q?.error) return q.error; ilk[id] = y.join(); } toast('Görünürlük kaydedildi'); render(); if (rp && D.report) setTimeout(() => Rapor.izinler('misafir'));
  });
}
// Yedekten yükleme: hangi bölümün geleceği seçilir.
function yedekForm(y) {
  const sy = (y.sayim?.sayim || []).filter(x => !x.ust).length, kt = (a, on) => { const i = el('input', { type: 'checkbox', checked: on }); return [i, el('label', { className: 'ck' }, i, a)]; }, d = kt('Defterler (' + y.defter.length + ' kayıt). Eksik olanlar eklenir, duranlar değişmez.', true), s = kt('Sayımlar (' + sy + '). Eksik olanlar eklenir.', true), a = kt('Siteler, dosyalar ve görünüm. Buradakilerin yerine geçer.', false); if (!y.defter.length && !sy) a[0].checked = true;
  modal('Yedekten yükle', [el('p', { className: 'hint' }, y.zaman ? 'Yedek ' + new Date(y.zaman).toLocaleString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }) + ' tarihinde alınmış.' : 'Eski yedek: yalnızca site ve dosya listesi var.'), y.defter.length ? d[1] : null, sy ? s[1] : null, y.ayar ? a[1] : null], async () => {
    const df = y.defter.length && d[0].checked, sf = sy && s[0].checked, af = y.ayar && a[0].checked; if (!df && !sf && !af) return 'Yüklenecek bölümü seçin.';
    const r = await api.yedekYukle({ defter: df ? y.defter : null, ayar: af ? y.ayar : null }); if (r.error) return r.error; let n = 0; if (sf) { n = await Sayim.yedekVer(y.sayim); if (n.error) return n.error; }
    D.state = r.state; await Defter.yukle(); render(); check(); toast([df ? r.n + ' defter kaydı' : '', sf ? n + ' sayım' : '', af ? 'site listesi' : ''].filter(Boolean).join(', ') + ' yüklendi');
  });
  $('#dlg .pri').textContent = 'Yükle';
}
function settingsForm() {
  const s = S().settings, pc = el('input', { value: s.pcName, maxLength: 40 }), th = options(s.theme, [['light', 'Açık'], ['dark', 'Koyu']]), sz = options(s.size, [['small', 'Küçük'], ['normal', 'Normal'], ['large', 'Büyük']]), st = options(s.start, [...Object.entries(VIEWS).filter(([k]) => gorunur(k) && (k !== 'report' || D.report) && !(D.mobile && ['fav', 'site', 'file'].includes(k))), ...S().groups.map(g => [g.id, g.name])]), au = el('input', { type: 'checkbox', checked: D.autostart });
  const lk = options(String(s.lock), [['0', 'Kapalı'], ['5', '5 dakika sonra'], ['15', '15 dakika sonra'], ['30', '30 dakika sonra'], ['60', '1 saat sonra']]); const fn = el('input', { value: D.user.full, maxLength: 80, autocomplete: 'name' }), ch = el('input', { type: 'checkbox', checked: s.chrome }); let bg = s.bg, ph = s.photo, purl = D.photo; const bgs = el('div', { className: 'bgs' });
  const paint = () => bgs.replaceChildren(...BG.map(([k, t]) => { const u = bgUrl(k, purl), i = el('i', {}, u ? '' : icon('plus')); i.style.backgroundImage = u;
    return el('button', { type: 'button', className: bg === k ? 'on' : '', onclick: async () => { if (k === 'foto') { const r = await api.photo(); if (r.error) return toast(r.error); if (!r.canceled) { ph = r.name; purl = r.url; } if (!ph) return; } bg = k; paint(); } }, i, t); })); paint();
  const exp = async () => { const y = await Sayim.yedekAl(); if (y.error) return toast(y.error); const r = await api.export(y); if (!r.canceled) toast(r.error || 'Yedek alındı'); };
  const imp = async () => { const r = await api.import(); if (r.canceled) return; if (r.error) return toast(r.error); yedekForm(r.yedek); };
  modal(D.mobile ? 'Bu telefonun ayarları' : 'Bu bilgisayarın ayarları', [field('Ad soyad (karşılamada görünür)', fn), el('div', { className: 'row' }, el('button', { type: 'button', className: 'btn', onclick: passForm }, 'Şifre değiştir'), D.user.admin ? el('button', { type: 'button', className: 'btn', onclick: usersForm }, 'Kullanıcılar') : null, D.user.admin ? el('button', { type: 'button', className: 'btn', onclick: () => gorunumForm() }, 'Görünürlük') : null, D.mobile ? el('button', { type: 'button', className: 'btn', onclick: () => groupForm() }, 'Yeni grup') : null), el('hr'), el('b', {}, 'Arka plan'), bgs, el('div', { className: 'row' }, D.mobile ? null : field('Bilgisayar adı', pc), field('Görünüm', th)), el('div', { className: 'row' }, field('Kart boyutu', sz), field('Açılışta göster', st)), field('Kullanılmayınca kilitle', lk), D.mobile ? el('label', { className: 'ck' }, ch, 'Siteleri Chrome’da aç (Chrome yüklü olmalı)') : null, D.mobile ? null : el('label', { className: 'ck' }, au, 'Windows açılınca uygulamayı başlat'), el('hr'),
    el('p', { className: 'hint' }, 'Yedekte siteler, defterler ve sayımlar bulunur; şifreler, raporlar ve yüklediğiniz afişler bulunmaz. İçinde müşteri bilgisi olabilir, dosyayı kimseyle paylaşmayın.'), el('div', { className: 'row' }, el('button', { type: 'button', className: 'btn', onclick: exp }, 'Yedek al'), el('button', { type: 'button', className: 'btn', onclick: imp }, 'Yedekten yükle'), el('span', { className: 'sp' }), el('button', { type: 'button', className: 'lnk', title: 'Yeni sürüm var mı diye bak', onclick: () => upCheck(true) }, 'Sürüm ' + D.version + ' · Güncelleme denetle'))], async () => {
    if (fn.value.trim() !== D.user.full) { const r = await api.setFull(fn.value); if (r.error) return r.error; D.user = r.user; }
    Object.assign(S().settings, { pcName: pc.value.trim(), theme: th.value, size: sz.value, start: st.value, bg, photo: ph, lock: Number(lk.value), chrome: ch.checked }); if (au.checked !== D.autostart) D.autostart = (await api.autostart(au.checked)) === true; await save('Ayarlar kaydedildi'); });
}
$('#addGroup').append(icon('plus')); $('#settings').prepend(icon('gear')); $('#lock').prepend(icon('exit')); $('.find').append(icon('find')); $('#addSite').prepend(icon('site')); $('#addFile').prepend(icon('file'));
setInterval(clock, 1000); clock();
$('#addSite').onclick = () => itemForm(null, 'site'); $('#addFile').onclick = async () => { const p = await api.pick(true); if (Array.isArray(p)) addFiles(p); };
$('#addGroup').onclick = () => groupForm(); $('#settings').onclick = settingsForm; $('#q').oninput = render;
addEventListener('keydown', e => { if (e.ctrlKey && e.key.toLowerCase() === 'f') { e.preventDefault(); $('#q').focus(); } });
addEventListener('dragover', e => { e.preventDefault(); if (D && !D.guest && !drag && e.dataTransfer.types.includes('Files')) document.body.classList.add('dragfile'); });
addEventListener('dragleave', e => { if (!e.relatedTarget) document.body.classList.remove('dragfile'); });
addEventListener('drop', e => { e.preventDefault(); document.body.classList.remove('dragfile'); if (drag || !D || D.guest || !gorunur(e.dataTransfer.files.length ? 'file' : 'site')) return; if (e.dataTransfer.files.length) addFiles([...e.dataTransfer.files].map(f => api.pathOf(f))); else { const u = e.dataTransfer.getData('text/uri-list').split('\n')[0]; if (u) itemForm(null, 'site', u.trim()); } });
addEventListener('focus', () => { if (D) check(); });
$('#zil').onclick = () => Defter.zilAc(); $('#zil').prepend(icon('zil')); $('#upd').onclick = upForm; $('#warnb').onclick = $('#sifre').onclick = passForm; $('#sifre').prepend(icon('key'));
let seen = Date.now(), timers = false; for (const n of ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart']) addEventListener(n, () => { seen = Date.now(); }, { passive: true });
async function enter() {
  D = await api.load(); if (D.error) { D = null; return gate(); }
  Defter.temizle(); Rapor.temizle(); Arac.temizle(); cur = S().settings.start; seen = Date.now(); $('#login').hidden = true; $('#app').hidden = false; $('#lp').value = ''; render(); check(); upCheck(); loadDuty(); Rapor.yukle(); Defter.yukle();
  startTimers();
}
function startTimers() {
  if (!timers) { timers = true; setInterval(() => upCheck(), 20 * 60e3); setInterval(loadDuty, 60e3); setInterval(misafirYenile, 60e3); setInterval(() => { if (!document.hidden && ['all', 'kur'].includes(cur)) Kurlar.yukle(); }, 60e3); setInterval(() => { if (cur === 'report') Rapor.yukle(); if (['defter', 'recete'].includes(cur)) Defter.yukle(); }, 5000); setInterval(() => { if (['all', 'duty'].includes(cur) && ortakMi() || D?.guest && D.report) { Rapor.yukle(); Defter.yukle(); } }, 20000); setInterval(() => { const m = D && !D.guest && S().settings.lock; if (m && Date.now() - seen > m * 60e3) leave(); }, 5000); }
}
async function leave() { await api.logout(); Rapor.temizle(); Defter.temizle(); Arac.temizle(); Recete.temizle(); Sayim.temizle(); Kurlar.temizle(); Kampanya.temizle(); $('#rtip').hidden = true; document.querySelectorAll('dialog[open]').forEach(d => d.close()); D = null; upd = null; miss = new Set(); $('#q').value = ''; for (const i of ['#view', '#nav', '#groups', '#quick', '#dlg']) $(i).replaceChildren(); $('#who').textContent = ''; gate(); }
let canGuest = false;
// Kullanıcılar seçilir. Listede olmayan bir ad için kutu yalnızca logoya üç saniyede beş kez basınca açılır.
function kisiler(adlar, son) {
  const sec = a => { $('#lu').value = a; for (const b of $('#lk').children) b.setAttribute('aria-checked', String(b.dataset.ad === a)); }, ac = yaz => { $('#lul').hidden = !yaz; $('#lk').hidden = yaz; $('#le').textContent = ''; };
  $('#lk').replaceChildren(...adlar.map(a => { const b = el('button', { type: 'button', onclick: () => { sec(a); $('#le').textContent = ''; $('#lp').focus(); } }, el('i', {}, a.slice(0, 1).toLocaleUpperCase('tr')), el('span', {}, a)); b.setAttribute('role', 'radio'); b.dataset.ad = a; return b; }));
  const ilk = adlar.includes(son) ? son : adlar.length === 1 ? adlar[0] : ''; sec(ilk); ac(!adlar.length);
  let dok = []; $('.gu img').onclick = () => { const an = Date.now(); dok = [...dok.filter(z => an - z < 3000), an]; if (!adlar.length || dok.length < 5) return; dok = []; const yaz = $('#lul').hidden; ac(yaz); sec(yaz ? '' : ilk); $('#lp').value = ''; $(yaz ? '#lu' : '#lp').focus(); };
}
// Cihaz kilidi: bu cihaz henüz açılmadıysa yalnızca kapalı yazısı görünür; giriş kutusu logoya beş kez basınca gelir.
let kapali = false;
async function gate(form) {
  const s = await api.status(); document.documentElement.dataset.theme = s.theme; $('#bg').style.backgroundImage = bgUrl(s.bg, s.photo) || bgUrl('botanik');
  if (s.user) return enter(); kapali = !!s.kilitli; $('#login').classList.toggle('kpl', kapali);
  if (kapali) { canGuest = false; D = null; kisiler([], ''); let n = []; $('.gu img').onclick = () => { const z = Date.now(); n = [...n.filter(x => z - x < 3000), z]; if (n.length < 5) return; n = []; $('#login').classList.remove('kpl'); $('#lu').focus(); }; $('#lx').hidden = $('#app').hidden = true; $('#login').hidden = false; $('#lp').value = ''; $('#le').textContent = ''; upCheck(); startTimers(); return; }
  const g = await api.guest(); canGuest = !g.error && (g.state.items.length > 0 || g.acik.some(k => !['site', 'file', 'fav'].includes(k)));
  if (canGuest && !form) { D = misafirD(g); cur = 'all'; $('#login').hidden = true; $('#app').hidden = false; render(); loadDuty(); upCheck(); Defter.yukle(); Rapor.yukle(); startTimers(); return; }
  D = null; kisiler(s.users || [], s.last); $('#lx').hidden = !canGuest; $('#app').hidden = true; $('#login').hidden = false; $('#lp').value = ''; $('#le').textContent = ''; $($('#lu').value || $('#lul').hidden ? '#lp' : '#lu').focus();
}
$('#login').onsubmit = async e => {
  e.preventDefault(); if (!$('#lu').value.trim()) { $('#le').textContent = $('#lul').hidden ? 'Adınıza dokunun.' : 'Kullanıcı adı yazın.'; return; } const b = $('#lb'); b.disabled = true; b.textContent = 'Giriş yapılıyor…'; const r = await api.login($('#lu').value, $('#lp').value); b.disabled = false; b.textContent = 'Giriş yap';
  if (r.error) { $('#le').textContent = r.error; $('#lp').value = ''; $('#lp').focus(); } else { $('#le').textContent = ''; kapali = false; enter(); }
};
$('#lock').onclick = leave; $('#signin').onclick = () => gate(true); $('#lx').onclick = () => gate(); $('#signin').prepend(icon('user')); gate();
