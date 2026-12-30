const $ = s => document.querySelector(s), S = () => D.state;
let D, cur = 'all', miss = new Set(), drag = null, tt;
// Kullanıcı metinleri her zaman textContent ile yazılır.
function el(tag, props = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) k in e && k !== 'list' ? e[k] = v : e.setAttribute(k, v);
  e.append(...kids.filter(k => k != null)); return e;
}
const P = { key: 'M8 11a4 4 0 1 0 0 8 4 4 0 0 0 0-8M11 12l8.5-8.5M16 7l3 3', all: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z', fav: 'M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z', site: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M3 12h18M12 3c3 3 3.5 6 3.5 9s-.5 6-3.5 9c-3-3-3.5-6-3.5-9s.5-6 3.5-9', file: 'M7 3h7l5 5v13H5V3zM14 3v5h5M9 13h6M9 17h6', defter: 'M6 3h13v18H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2M8 3v18M11.5 8h4.5M11.5 12h4.5', arac: 'M6 3h12v18H6zM9 7h6M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01', duty: 'M9.5 4h5v5.5H20v5h-5.5V20h-5v-5.5H4v-5h5.5z', report: 'M4 20h16M7 16v-5M12 16V6M17 16v-8', edit: 'M4 20l1-4L16.5 4.5l3 3L8 19z', plus: 'M12 5v14M5 12h14', gear: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4', user: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8M4 20c1-4 4-6 8-6s7 2 8 6', exit: 'M10 4H5v16h5M14 8l4 4-4 4M18 12H9', find: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M16 16l4 4' };
function icon(n) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'i'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', P[n]); s.append(p); return s; }
const BG = [['botanik', 'Botanik'], ['begonya', 'Begonya'], ['adacayi', 'Adaçayı'], ['gece', 'Gece'], ['foto', 'Fotoğrafım']];
const bgUrl = (k, url = D?.photo) => k === 'foto' ? (url ? 'url("' + url + '")' : '') : 'url("bg/' + k + '.svg")';
function clock() {
  const d = new Date(), h = d.getHours(); $('#clock').textContent = d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
  $('#date').textContent = d.toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); const u = D?.user, ad = u ? u.full || (u.admin ? '' : u.name) : '';
  $('#hello').textContent = (h < 5 || h >= 22 ? 'İyi geceler' : h < 12 ? 'Günaydın' : h < 18 ? 'İyi günler' : 'İyi akşamlar') + (ad ? ', ' + ad : '');
}
const low = s => s.toLocaleLowerCase('tr'), base = p => p.split(/[\\/]/).pop(), ext = p => (base(p).match(/\.([^.]+)$/) || ['', ''])[1].toLowerCase();
const uid = () => crypto.randomUUID();
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 4000); }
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
const VIEWS = { all: 'Tümü', duty: 'Nöbetçi eczaneler', report: 'Raporlar', defter: 'Defterler', arac: 'Araçlar', fav: 'Favoriler', site: 'Web siteleri', file: 'Dosyalar' };
const KISAAD = { all: 'Ana sayfa', duty: 'Nöbetçi', report: 'Raporlar', defter: 'Defterler', arac: 'Araçlar', fav: 'Favoriler', site: 'Siteler' }, OZEL = ['duty', 'report', 'defter', 'arac'];
const inView = (x, v) => !OZEL.includes(v) && (v === 'all' || (v === 'fav' ? x.fav : v === 'site' || v === 'file' ? x.type === v : x.group === v));
function render() {
  const s = S(), root = document.documentElement; root.dataset.theme = s.settings.theme; root.dataset.size = s.settings.size; $('#pc').textContent = s.settings.pcName; $('#who').textContent = D.user?.name || ''; $('#warn').hidden = !D.user?.initial; document.body.classList.toggle('guest', !!D.guest); clock();
  $('#bg').style.backgroundImage = bgUrl(s.settings.bg) || bgUrl('botanik');
  const fav = s.items.filter(x => x.fav); $('#quick').replaceChildren(...fav.map(x => { const [t, c] = look(x); return el('button', { className: 'chip', title: x.name, onclick: () => openItem(x) }, el('span', { className: 'ic', style: 'background-color:' + c }, t), el('span', {}, x.name)); }));
  if (!fav.length && !D.guest) $('#quick').append(el('span', { className: 'qh' }, 'Sık kullandıklarınızı yıldızlayın, burada tek tıkla açılsın.'));
  if (!VIEWS[cur] && !s.groups.some(g => g.id === cur)) cur = 'all'; if (cur === 'report' && !D.report || D.guest && ['defter', 'arac'].includes(cur)) cur = 'all';
  document.body.dataset.view = VIEWS[cur] ? cur : 'grup';
  const nav = (id, name, color) => el('button', { className: 'navb' + (cur === id ? ' on' : ''), onclick: () => { cur = id; $('#q').value = ''; render(); (D.mobile ? $('#app') : $('#view')).scrollTop = 0; } }, color ? el('i', { className: 'dot', style: 'background:' + color }) : icon(id), el('span', {}, name), D.mobile || OZEL.includes(id) ? null : el('small', {}, String(s.items.filter(x => inView(x, id)).length)));
  $('#nav').replaceChildren(...Object.entries(VIEWS).filter(([k]) => !D.guest || (!['file', 'defter', 'arac'].includes(k) && (k !== 'duty' || s.settings.pubDuty))).filter(([k]) => k !== 'report' || D.report).filter(([k]) => !D.mobile || k !== 'file' && (D.guest || !['fav', 'site'].includes(k))).map(([k, v]) => nav(k, D.mobile ? KISAAD[k] : v)));
  $('#groups').replaceChildren(...s.groups.map(g => { const b = nav(g.id, g.name, g.color); over(b, () => { const d = s.items.find(i => i.id === drag); if (d) { d.group = g.id; save(d.name + ' → ' + g.name); } }); return b; }));
  const q = cur === 'defter' ? '' : low($('#q').value.trim()), g0 = s.groups.find(g => g.id === cur);
  const list = s.items.filter(x => q ? low(x.name + ' ' + x.note + ' ' + x.target).includes(q) : inView(x, cur));
  $('#title').textContent = q ? 'Arama sonuçları' : g0 ? g0.name : D.mobile && cur === 'all' ? 'Kısayollar' : VIEWS[cur]; const rv = cur === 'report' && !q, dv = cur === 'duty' && !q, ev = cur === 'defter' && !q, av = cur === 'arac' && !q; $('#sub').textContent = ev ? 'Ekibin ortak listeleri' : av ? 'Hesaplayıcı ve afiş' : rv ? 'Gelir gider dosyanızdan' : dv ? 'Mudanya ve Güzelyalı' : list.length + ' kayıt';
  const secs = [];
  for (const g of [...s.groups, { id: '', name: 'Grupsuz', color: '#8b8178' }]) {
    const it = list.filter(x => x.group === g.id); if (!it.length && !(g.id && !q && (cur === 'all' || cur === g.id))) continue;
    const sites = it.filter(x => x.type === 'site');
    secs.push(el('div', { className: 'sec' }, el('div', { className: 'sh' }, el('i', { className: 'dot', style: 'background:' + g.color }), el('h3', {}, g.name),
      sites.length > 1 && !D.mobile ? el('button', { className: 'lnk', onclick: () => openAll(g, sites) }, 'Tüm siteleri aç') : null, g.id && !D.guest ? el('button', { className: 'lnk', onclick: () => groupForm(g) }, 'Grubu düzenle') : null),
      it.length ? el('div', { className: 'grid' }, ...it.map(card)) : el('div', { className: 'empty' }, D.mobile ? 'Bu grup boş.' : 'Bu grup boş. Site veya dosya ekleyin ya da bir kartı buraya sürükleyin.')));
    if (g.id) over(secs.at(-1), () => { const d = s.items.find(i => i.id === drag); if (d) { d.group = g.id; save(); } });
  }
  const ana = !q && cur === 'all' && !D.guest, os = !D.guest && !g0 && (q || cur === 'all' || cur === 'site') ? el('div', { id: 'osite', className: 'sec', hidden: true }) : null;
  const db = ev ? el('div', { id: 'defter' }) : av ? el('div', { id: 'arac' }) : rv ? el('div', { id: 'rapor' }) : dv ? el('div', { id: 'duty', className: 'sec' }) : !q && cur === 'all' && (!D.guest || s.settings.pubDuty) ? el('button', { id: 'mini', className: 'mini', title: 'Nöbetçi eczaneler sekmesini aç', onclick: () => { cur = 'duty'; render(); } }) : null;
  if (!secs.length && !dv && !rv && !ev && !av && !(D.guest && db)) secs.push(el('div', { className: 'empty' }, q ? 'Aramanıza uyan kayıt yok.' : cur === 'fav' ? 'Henüz favori yok. Bir karttaki yıldıza basın.' : 'Henüz kayıt yok. Site ekle düğmesiyle başlayın.'));
  $('#view').replaceChildren(...(db ? [db] : []), ...(ana ? [el('div', { id: 'ozet', className: 'ozt', hidden: true })] : []), ...secs, ...(os ? [os] : [])); drawDuty(); if (ev) { Defter.ciz(); Defter.yukle(); } if (av) Arac.ciz(); if (os) Defter.siteCiz(); if (ana) Defter.ozetCiz(); if (rv) { Rapor.ciz(); Rapor.yukle(); }
}
// Nöbetçi eczaneler
let duty = null;
const at = t => Date.parse(t + ':00+03:00'), hm = t => t.slice(11), dayKey = (k = 0) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(Date.now() + k * 864e5);
const dayName = (d, o = { weekday: 'long', day: 'numeric', month: 'long' }) => new Date(d + 'T12:00:00Z').toLocaleDateString('tr-TR', o), ours = e => /^BEGONYA\b/.test(e.ad), title = s => s.toLocaleLowerCase('tr').replace(/(^|[\s(\/.-])(\p{L})/gu, (m, a, b) => a + b.toLocaleUpperCase('tr'));
async function loadDuty() { if (!D) return; const r = await api.duty(); if (D && !r.error) { duty = r.duty; drawDuty(); Defter.ozetCiz(); } }
function drawDuty() {
  const act = () => { const g = duty.gunler, now = Date.now(); return [...(g[dayKey(-1)] || []).filter(e => at(e.bit) > now), ...(g[dayKey()] || [])]; }, mini = $('#mini');
  if (mini) {
    const l = duty ? act() : [], on = l.filter(e => at(e.bas) <= Date.now() && Date.now() < at(e.bit)), show = on.length ? on : l;
    mini.replaceChildren(icon('duty'), el('b', {}, on.length ? 'Şu an nöbetçi' : 'Bugün nöbetçi'), ...(show.length ? show.map(e => el('span', { className: ours(e) ? 'us' : '' }, e.ilce + ': ' + title(e.ad).replace(/ Eczanesi$/, ''))) : [el('span', {}, 'Liste alınıyor')]), el('em', {}, 'Tüm hafta'));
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
  const pzt = dayKey(-((new Date(dayKey() + 'T12:00:00Z').getUTCDay() + 6) % 7)), gunE = (d, k) => new Date(Date.parse(d + 'T12:00:00Z') + k * 864e5).toISOString().slice(0, 10), bas = gunE(pzt, hafta * 7), hg = [0, 1, 2, 3, 4, 5, 6].map(k => gunE(bas, k)), var_ = k => g[gunE(pzt, k * 7)] || g[gunE(pzt, k * 7 + 6)], git = k => { hafta = k; drawDuty(); }, sab = options(sablon, SABLON); sab.setAttribute('aria-label', 'Şablon'); sab.onchange = () => { sablon = sab.value; try { localStorage.setItem('begonya-sablon', sablon); } catch {} drawDuty(); };
  const names = (d, i) => { const l = (g[d] || []).filter(e => e.ilce === i); return el('td', { className: l.some(ours) ? 'us' : l.length ? '' : 'no' }, l.length ? l.map(e => title(e.ad).replace(/ Eczanesi$/, '') + (e.bas.slice(11) === '08:30' ? ' (tüm gün)' : '')).join(', ') : 'Henüz yayınlanmadı'); };
  const old = now - Date.parse(duty.alindi) > 26 * 3600e3;
  box.replaceChildren(D.mobile ? head() : head(link), cards.length ? el('div', { className: 'dg' }, ...cards) : el('div', { className: 'empty' }, 'Bugünün nöbet bilgisi alınamadı. Kaynak bağlantısından bakabilirsiniz.'),
    el('div', { className: 'sh wh' }, el('i', { className: 'dot', style: 'background:var(--acc)' }), el('h3', {}, 'Haftalık çizelge')), el('div', { className: 'tb hf' }, el('button', { className: 'btn', 'aria-label': 'Önceki hafta', disabled: !var_(hafta - 1), onclick: () => git(hafta - 1) }, '‹'), el('b', {}, (hafta === 0 ? 'Bu hafta, ' : hafta === 1 ? 'Gelecek hafta, ' : hafta === -1 ? 'Geçen hafta, ' : '') + dayName(hg[0], { day: 'numeric', month: 'short' }) + ' – ' + dayName(hg[6], { day: 'numeric', month: 'short' })), el('button', { className: 'btn', 'aria-label': 'Sonraki hafta', disabled: !var_(hafta + 1), onclick: () => git(hafta + 1) }, '›'), sab, ...baskiDugme(() => cizelge(hg), sablon === 'gun' ? 'nobetci-' + dayKey() : 'nobet-cizelgesi-' + bas)),
    !D.mobile ? cizelge(hg) : el('table', { className: 'wk' }, el('thead', {}, el('tr', {}, el('th', {}, 'Gün'), el('th', {}, 'Güzelyalı'), el('th', {}, 'Mudanya'))), el('tbody', {}, ...hg.map(d => { return el('tr', { className: d === dayKey() ? 'td0' : '' }, el('th', { scope: 'row' }, dayName(d, { day: 'numeric', month: 'short', weekday: 'short' })), names(d, 'Güzelyalı'), names(d, 'Mudanya')); }))),
    el('p', { className: old ? 'dn miss' : 'dn' }, (old ? 'Liste yenilenemedi. ' : '') + 'Son güncelleme: ' + new Date(duty.alindi).toLocaleString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })), D.mobile ? link : '');
}
// Yazdırılabilir haftalık çizelge (A4 yatay). Bizim nöbet günümüz renkli sütunla gösterilir.
const telY = s => { const r = s.split('/')[0].trim(), d = r.replace(/\D/g, ''); return /^0\d{10}$/.test(d) ? d.replace(/(\d{4})(\d{3})(\d\d)(\d\d)/, '$1 $2 $3 $4') : r; };
let hafta = 0, sablon = 'klasik'; try { const s = localStorage.getItem('begonya-sablon'); if (['satir', 'kart', 'buyuk', 'gun'].includes(s)) sablon = s; } catch {}
const SABLON = [['klasik', 'Klasik (yatay)'], ['satir', 'Geniş satırlar (yatay)'], ['kart', 'Kartlar (yatay)'], ['buyuk', 'Büyük yazı (dikey)'], ['gun', 'Bugünün afişi (dikey)']];
function cizelge(gunler) {
  const dik = ['buyuk', 'gun'].includes(sablon), c = el('canvas', { className: 'czg' + (dik ? ' dik' : ''), role: 'img' }), W = c.width = dik ? 1754 : 2480, H = c.height = dik ? 2480 : 1754, x = c.getContext('2d'), F = '"Segoe UI",system-ui,sans-serif', B = '#82252e', K = '#3a3b3f', sol = 190, sag = W - (90), en = (sag - sol) / 7, g = duty.gunler;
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
    if (!dik) { lg(230, 60, 200); sola('Nöbetçi Eczaneler', 440, 128, 1200, 110, 100, B); sola('Güzelyalı ve Mudanya', 444, 212, 1000, 60, 46, '#5c5450', 400); x.textAlign = 'right'; yaz(ara, W - 70, 160, 1000, 80, 60, '#2a2422'); x.textAlign = 'center'; }
    if (sablon === 'satir') {
      // Her gün bir satır: ad ve telefon yan yana, adres altta.
      const X = [70, 440, 1425, 2410], y0 = 290, sh = 184; kutu(B, X[1], y0, X[2] - X[1] - 6, 84); kutu(K, X[2], y0, X[3] - X[2], 84); sola('GÜZELYALI', X[1] + 34, y0 + 44, 600, 70, 48, '#fff'); sola('MUDANYA', X[2] + 34, y0 + 44, 600, 70, 48, '#fff');
      gunler.forEach((d, i) => { const y = y0 + 84 + i * sh; kutu(i % 2 ? '#faf7ef' : '#fff', X[0], y, X[3] - X[0], sh); sola(dayName(d, { weekday: 'long' }), X[0] + 20, y + 68, 330, 80, 58, sonu(d) ? B : '#2a2422'); sola(dayName(d, { day: 'numeric', month: 'long' }), X[0] + 20, y + 128, 330, 60, 42, '#5c5450', 400);
        [['Güzelyalı', 1, B], ['Mudanya', 2, K]].forEach(([ilce, j, r]) => { const l = bul(d, ilce), a = X[j], w = X[j + 1] - a - (j === 1 ? 6 : 0), u = sh / (l.length || 1); if (l.some(ours)) kutu('#efd9db', a, y, w, sh); if (!l.length) sola(bosYaz(d), a + 34, y + sh / 2, w - 60, 60, 38, '#6d625d', 400);
          l.forEach((e, k) => { const t = y + k * u; sola(ince(e.ad).replace(/ Eczanesi$/, ''), a + 34, t + u * .36, w - 440, u * .5, 72, r); x.textAlign = 'right'; yaz(telY(e.tel), a + w - 30, t + u * .36, 370, u * .4, 50, '#2a2422'); sola(ince(e.adres), a + 34, t + u * .77, w - 64, u * .34, 36, '#4b4340', 400, 1.1); }); });
        kutu('#ddd6c5', X[0], y + sh - 2, X[3] - X[0], 2); }); yaz(UYARI, W / 2, 1704, W - 200, 50, 34, '#5c5450', 400); bilgi(); return c;
    }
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
const field = (t, i) => el('label', {}, t, i);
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
  if (upd?.ready && !manual && performance.now() < 45000 && D?.guest && !document.querySelector('dialog[open]')) { toast('Güncelleme kuruluyor, program yeniden açılıyor'); return api.upRestart(); }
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
function passForm() {
  const o = pw('current-password'), n = pw(), n2 = pw();
  modal('Şifre değiştir', [field('Mevcut şifre', o), field('Yeni şifre (en az 4 karakter)', n), field('Yeni şifre, tekrar', n2)], async () => {
    if (n.value !== n2.value) return 'Yeni şifreler aynı değil.'; const r = await api.passwd(o.value, n.value); if (r.error) return r.error; D.user = r.user; render(); toast('Şifreniz değiştirildi'); });
}
async function usersForm() {
  const r = await api.users(); if (r.error) return toast(r.error);
  const d = $('#dlg'), err = el('p', { className: 'err', role: 'alert' }), n = el('input', { maxLength: 60, autocapitalize: 'none' }), p = pw(), fu = el('input', { maxLength: 80 });
  const rows = r.users.map(u => el('div', { className: 'row' }, el('span', {}, (u.name || (u.admin ? 'Yönetici' : 'İlk kullanıcı (henüz giriş yapmadı)')) + (u.admin ? ' · yönetici' : '')),
    !u.admin && u.name ? el('button', { type: 'button', className: 'lnk', onclick: () => { const x = pw(); modal(u.name + ' için yeni şifre', [field('Yeni şifre (en az 4 karakter)', x)], async () => { const q = await api.userReset(u.id, x.value); if (q.error) return q.error; toast(u.name + ' için şifre yenilendi'); }); } }, 'Şifre ver') : null,
    D.report && !u.admin ? el('button', { type: 'button', className: 'lnk', onclick: () => Rapor.izinler(u.id) }, 'Rapor sayfaları') : null,
    !u.admin ? el('button', { type: 'button', className: 'lnk dan', onclick: async () => { if (!await ask((u.name || 'İlk kullanıcı') + ' silinsin mi?', 'Sil')) return; const q = await api.userDel(u.id); if (q.error) err.textContent = q.error; else usersForm(); } }, 'Sil') : null));
  const f = el('form', {}, el('h2', {}, 'Kullanıcılar'), el('div', { className: 'ul' }, ...rows), el('b', {}, 'Yeni kullanıcı'), el('div', { className: 'row' }, field('Kullanıcı adı', n), field('Şifre', p)), field('Ad soyad (karşılamada görünür)', fu), err,
    el('div', { className: 'row end' }, el('button', { type: 'button', className: 'btn', onclick: () => d.close() }, 'Kapat'), el('button', { className: 'btn pri' }, 'Ekle')));
  f.onsubmit = async e => { e.preventDefault(); const q = await api.userAdd(n.value, p.value, fu.value); if (q.error) err.textContent = q.error; else { toast(n.value.trim() + ' eklendi'); usersForm(); } };
  d.replaceChildren(f); if (!d.open) d.showModal();
}
function settingsForm() {
  const s = S().settings, pc = el('input', { value: s.pcName, maxLength: 40 }), th = options(s.theme, [['light', 'Açık'], ['dark', 'Koyu']]), sz = options(s.size, [['small', 'Küçük'], ['normal', 'Normal'], ['large', 'Büyük']]), st = options(s.start, [...Object.entries(VIEWS).filter(([k]) => (k !== 'report' || D.report) && !(D.mobile && ['fav', 'site', 'file'].includes(k))), ...S().groups.map(g => [g.id, g.name])]), au = el('input', { type: 'checkbox', checked: D.autostart });
  const lk = options(String(s.lock), [['0', 'Kapalı'], ['5', '5 dakika sonra'], ['15', '15 dakika sonra'], ['30', '30 dakika sonra'], ['60', '1 saat sonra']]); const fn = el('input', { value: D.user.full, maxLength: 80, autocomplete: 'name' }), ch = el('input', { type: 'checkbox', checked: s.chrome }), ps = el('input', { type: 'checkbox', checked: s.pubSite }), pd = el('input', { type: 'checkbox', checked: s.pubDuty }); let bg = s.bg, ph = s.photo, purl = D.photo; const bgs = el('div', { className: 'bgs' });
  const paint = () => bgs.replaceChildren(...BG.map(([k, t]) => { const u = bgUrl(k, purl), i = el('i', {}, u ? '' : icon('plus')); i.style.backgroundImage = u;
    return el('button', { type: 'button', className: bg === k ? 'on' : '', onclick: async () => { if (k === 'foto') { const r = await api.photo(); if (r.error) return toast(r.error); if (!r.canceled) { ph = r.name; purl = r.url; } if (!ph) return; } bg = k; paint(); } }, i, t); })); paint();
  const exp = async () => { const r = await api.export(); if (!r.canceled) toast(r.error || 'Yedek kaydedildi'); };
  const imp = async () => { if (!await ask('Buradaki listenin yerine yedek yüklensin mi?', 'Yükle')) return; const r = await api.import(); if (r.canceled) return; if (r.error) return toast(r.error); D.state = r.state; $('#dlg').close(); render(); check(); toast('Yedek yüklendi'); };
  modal(D.mobile ? 'Bu telefonun ayarları' : 'Bu bilgisayarın ayarları', [field('Ad soyad (karşılamada görünür)', fn), el('div', { className: 'row' }, el('button', { type: 'button', className: 'btn', onclick: passForm }, 'Şifre değiştir'), D.user.admin ? el('button', { type: 'button', className: 'btn', onclick: usersForm }, 'Kullanıcılar') : null, D.mobile ? el('button', { type: 'button', className: 'btn', onclick: () => groupForm() }, 'Yeni grup') : null), el('hr'), el('b', {}, 'Arka plan'), bgs, el('div', { className: 'row' }, D.mobile ? null : field('Bilgisayar adı', pc), field('Görünüm', th)), el('div', { className: 'row' }, field('Kart boyutu', sz), field('Açılışta göster', st)), field('Kullanılmayınca kilitle', lk), D.mobile ? el('label', { className: 'ck' }, ch, 'Siteleri Chrome’da aç (Chrome yüklü olmalı)') : null, el('b', {}, 'Giriş yapmadan görünsün'), el('label', { className: 'ck' }, pd, 'Nöbetçi eczaneler'), el('label', { className: 'ck' }, ps, 'Web siteleri (gizli işaretlediklerim hariç)'), D.mobile ? null : el('label', { className: 'ck' }, au, 'Windows açılınca uygulamayı başlat'), el('hr'),
    el('p', { className: 'hint' }, D.mobile ? 'Bilgisayardaki listeyi almak için orada Yedek al deyin, dosyayı burada yükleyin.' : 'Listeyi başka bir cihaza taşımak için yedek alın, orada yükleyin.'), el('div', { className: 'row' }, el('button', { type: 'button', className: 'btn', onclick: exp }, 'Yedek al'), el('button', { type: 'button', className: 'btn', onclick: imp }, 'Yedekten yükle'), el('span', { className: 'sp' }), el('button', { type: 'button', className: 'lnk', title: 'Yeni sürüm var mı diye bak', onclick: () => upCheck(true) }, 'Sürüm ' + D.version + ' · Güncelleme denetle'))], async () => {
    if (fn.value.trim() !== D.user.full) { const r = await api.setFull(fn.value); if (r.error) return r.error; D.user = r.user; }
    Object.assign(S().settings, { pcName: pc.value.trim(), theme: th.value, size: sz.value, start: st.value, bg, photo: ph, lock: Number(lk.value), pubSite: ps.checked, pubDuty: pd.checked, chrome: ch.checked }); if (au.checked !== D.autostart) D.autostart = (await api.autostart(au.checked)) === true; await save('Ayarlar kaydedildi'); });
}
$('#addGroup').append(icon('plus')); $('#settings').prepend(icon('gear')); $('#lock').prepend(icon('exit')); $('.find').append(icon('find')); $('#addSite').prepend(icon('site')); $('#addFile').prepend(icon('file'));
setInterval(clock, 1000); clock();
$('#addSite').onclick = () => itemForm(null, 'site'); $('#addFile').onclick = async () => { const p = await api.pick(true); if (Array.isArray(p)) addFiles(p); };
$('#addGroup').onclick = () => groupForm(); $('#settings').onclick = settingsForm; $('#q').oninput = render;
addEventListener('keydown', e => { if (e.ctrlKey && e.key.toLowerCase() === 'f') { e.preventDefault(); $('#q').focus(); } });
addEventListener('dragover', e => { e.preventDefault(); if (D && !D.guest && !drag && e.dataTransfer.types.includes('Files')) document.body.classList.add('dragfile'); });
addEventListener('dragleave', e => { if (!e.relatedTarget) document.body.classList.remove('dragfile'); });
addEventListener('drop', e => { e.preventDefault(); document.body.classList.remove('dragfile'); if (drag || !D || D.guest) return; if (e.dataTransfer.files.length) addFiles([...e.dataTransfer.files].map(f => api.pathOf(f))); else { const u = e.dataTransfer.getData('text/uri-list').split('\n')[0]; if (u) itemForm(null, 'site', u.trim()); } });
addEventListener('focus', () => { if (D) check(); });
$('#upd').onclick = upForm; $('#warnb').onclick = $('#sifre').onclick = passForm; $('#sifre').prepend(icon('key'));
let seen = Date.now(), timers = false; for (const n of ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart']) addEventListener(n, () => { seen = Date.now(); }, { passive: true });
async function enter() {
  D = await api.load(); if (D.error) { D = null; return gate(); }
  cur = S().settings.start; seen = Date.now(); $('#login').hidden = true; $('#app').hidden = false; $('#lp').value = ''; render(); check(); upCheck(); loadDuty(); Rapor.yukle(); Defter.yukle();
  startTimers();
}
function startTimers() {
  if (!timers) { timers = true; setInterval(() => upCheck(), 20 * 60e3); setInterval(loadDuty, 60e3); setInterval(() => { if (cur === 'report') Rapor.yukle(); if (cur === 'defter') Defter.yukle(); }, 5000); setInterval(() => { if (cur === 'all' && D && !D.guest) { Rapor.yukle(); Defter.yukle(); } }, 20000); setInterval(() => { const m = D && !D.guest && S().settings.lock; if (m && Date.now() - seen > m * 60e3) leave(); }, 5000); }
}
async function leave() { await api.logout(); Rapor.temizle(); Defter.temizle(); Arac.temizle(); $('#rtip').hidden = true; document.querySelectorAll('dialog[open]').forEach(d => d.close()); D = null; upd = null; miss = new Set(); $('#q').value = ''; for (const i of ['#view', '#nav', '#groups', '#quick', '#dlg']) $(i).replaceChildren(); $('#who').textContent = ''; gate(); }
let canGuest = false;
async function gate(form) {
  const s = await api.status(); document.documentElement.dataset.theme = s.theme; $('#bg').style.backgroundImage = bgUrl(s.bg, s.photo) || bgUrl('botanik');
  if (s.user) return enter();
  const g = await api.guest(); canGuest = !g.error && (g.state.items.length > 0 || g.state.settings.pubDuty);
  if (canGuest && !form) { D = { ...g, guest: true }; cur = 'all'; $('#login').hidden = true; $('#app').hidden = false; render(); loadDuty(); upCheck(); startTimers(); return; }
  D = null; $('#lx').hidden = !canGuest; $('#app').hidden = true; $('#login').hidden = false; $('#lu').value = s.last; $('#lp').value = ''; $('#le').textContent = ''; $(s.last ? '#lp' : '#lu').focus();
}
$('#login').onsubmit = async e => {
  e.preventDefault(); const b = $('#lb'); b.disabled = true; b.textContent = 'Giriş yapılıyor…'; const r = await api.login($('#lu').value, $('#lp').value); b.disabled = false; b.textContent = 'Giriş yap';
  if (r.error) { $('#le').textContent = r.error; $('#lp').value = ''; $('#lp').focus(); } else { $('#le').textContent = ''; enter(); }
};
$('#lock').onclick = leave; $('#signin').onclick = () => gate(true); $('#lx').onclick = () => gate(); $('#signin').prepend(icon('user')); gate();
