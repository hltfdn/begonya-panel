(()=>{const m={};const require=n=>m[n];m['./excel']=(()=>{const module={};
// Excel dosyasını (xlsx/xlsm) yalnızca okur: Excel'in en son kaydettiği sonuçları alır, makro çalıştırmaz, dosyaya yazmaz.
// Bilgisayarda ve telefonda aynı kod çalışır; yalnızca sıkıştırma açma yöntemi farklıdır.
const NEED = /^xl\/(workbook\.xml|styles\.xml|sharedStrings\.xml|_rels\/|worksheets\/)/;
function entries(b) {
  const v = new DataView(b.buffer, b.byteOffset, b.length), u16 = p => v.getUint16(p, true), u32 = p => v.getUint32(p, true), files = new Map(), dec = new TextDecoder();
  if (b.length > 8 && v.getUint32(0) === 0xD0CF11E0) throw new Error('Dosya açılış şifresiyle korunuyor ya da eski Excel biçiminde. Açılış şifresini kaldırıp yeniden kaydedin.');
  let e = b.length - 22; while (e >= 0 && u32(e) !== 0x06054b50) e--;
  if (e < 0) throw new Error('Dosya okunamadı. Excel kaydetmeyi bitirince yeniden denenecek.');
  let p = u32(e + 16);
  for (let i = u16(e + 10); i > 0; i--) {
    if (u32(p) !== 0x02014b50) throw new Error('Dosya bozuk görünüyor.');
    const n = u16(p + 28), at = u32(p + 42), s = at + 30 + u16(at + 26) + u16(at + 28);
    files.set(dec.decode(b.subarray(p + 46, p + 46 + n)), { zip: !!u16(p + 10), size: u32(p + 24), data: b.subarray(s, s + u32(p + 20)) });
    p += 46 + n + u16(p + 30) + u16(p + 32);
  }
  return files;
}
// inflate: sıkıştırılmış baytları açar (eşzamanlı ya da söz verebilir).
async function load(bytes, inflate) {
  const files = entries(bytes), out = new Map(), dec = new TextDecoder(); let sum = 0;
  for (const [n, f] of files) if (NEED.test(n)) { sum += f.size; if (sum > 300e6) throw new Error('Dosya çok büyük.'); out.set(n, dec.decode(f.zip ? await inflate(f.data) : f.data)); }
  const get = n => out.get(n) || ''; get.size = n => files.get(n)?.size || 0; get.book = open(get); return get;
}
function from(files) { const get = n => files[n] || ''; get.size = () => 0; get.book = open(get); return get; }
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
const text = s => s.replace(/&(?:#x([\da-f]+)|#(\d+)|(\w+));/gi, (m, h, d, n) => h ? String.fromCodePoint(parseInt(h, 16)) : d ? String.fromCodePoint(+d) : ENT[n] ?? m);
const attr = (s, n) => (s.match(new RegExp('(?:^|\\s)' + n + '="([^"]*)"')) || [])[1];
const runs = s => text([...s.replace(/<rPh[\s\S]*?<\/rPh>/g, '').matchAll(/<t(?:\s[^>]*)?>([^<]*)<\/t>/g)].map(m => m[1]).join(''));
function open(get) {
  const wb = get('xl/workbook.xml'), rel = {}; if (!wb) throw new Error('Bu bir Excel dosyası değil (xlsx veya xlsm seçin).');
  for (const m of get('xl/_rels/workbook.xml.rels').matchAll(/<Relationship\s([^>]*)>/g)) rel[attr(m[1], 'Id')] = attr(m[1], 'Target');
  const names = new Map([...wb.matchAll(/<sheet\s([^>]*)>/g)].map(m => [text(attr(m[1], 'name')), rel[attr(m[1], 'r:id')]]));
  const shared = [...get('xl/sharedStrings.xml').matchAll(/<si(?:\s[^>]*)?>([\s\S]*?)<\/si>/g)].map(m => runs(m[1]));
  const pathOf = name => { const t = names.get(name); if (!t) throw new Error('Excel dosyasında "' + name + '" sayfası yok.'); return t.startsWith('/') ? t.slice(1) : 'xl/' + t; };
  const sheet = name => {
    const t = names.get(name); if (!t) throw new Error('Excel dosyasında "' + name + '" sayfası yok.');
    const c = new Map();
    for (const m of get(t.startsWith('/') ? t.slice(1) : 'xl/' + t).matchAll(/<c\s([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      if (!m[2]) continue; const ty = attr(m[1], 't'), v = (m[2].match(/<v(?:\s[^>]*)?>([^<]*)<\/v>/) || [])[1];
      const x = ty === 'inlineStr' ? runs(m[2]) : v === undefined || ty === 'e' ? null : ty === 's' ? shared[+v] : ty === 'str' ? text(v) : ty === 'd' ? v : Number(v);
      if (x !== null && x !== undefined && x !== '') c.set(attr(m[1], 'r'), x);
    }
    return c;
  };
  return Object.assign(sheet, { pathOf, shared, names: [...wb.matchAll(/<sheet\s([^>]*)>/g)].filter(m => !/hidden/i.test(attr(m[1], 'state') || '')).map(m => text(attr(m[1], 'name'))) });
}
const col = i => { let s = ''; for (i++; i; i = Math.floor((i - 1) / 26)) s = String.fromCharCode(65 + (i - 1) % 26) + s; return s; };
const day = n => new Date(Math.round((n - 25569) * 864e5)).toISOString().slice(0, 10);
const num = v => typeof v === 'number' && isFinite(v) ? v : 0;
// Begonya'nın gelir-gider dosyasından raporda kullanılan rakamlar.
function report(get) {
  const sheet = get.book, ay = sheet('AYLIK RAPOR'), gk = sheet('GÜNLÜK KASA'), da = sheet('DASHBOARD'), ayr = sheet('AYARLAR');
  const row = new Map(); for (let r = 5; r < 60; r++) { const l = ay.get('C' + r); if (typeof l === 'string' && !row.has(l.trim())) row.set(l.trim(), r); }
  const line = l => { const r = row.get(l); if (!r) throw new Error('"AYLIK RAPOR" sayfasında "' + l + '" satırı bulunamadı.'); return Array.from({ length: 12 }, (_, i) => num(ay.get(col(3 + i) + r))); };
  const between = (a, b) => [...row].filter(([l, r]) => r > row.get(a) && r < row.get(b)).map(([l]) => ({ ad: l, ay: line(l) }));
  line('TOPLAM GELİR'); line('TOPLAM GİDER');
  const yil = num(ay.get('O2')), head = {};
  for (let i = 0; i < 30; i++) { const h = gk.get(col(i) + 4); if (typeof h === 'string') head[h.replace(/^✎\s*/, '').trim()] = col(i); }
  const need = h => { if (!head[h]) throw new Error('"GÜNLÜK KASA" sayfasında "' + h + '" sütunu bulunamadı.'); return head[h]; };
  const D = need('Tarih'), C = need('Günlük Toplam Ciro'), A = need('Reçete Adedi'), G = need('Gün Durumu'), K = head['Kapsanan Gün (birleşik kayıt)'], gunler = [];
  for (let r = 5; r < 6000; r++) { const d = gk.get(D + r), c = gk.get(C + r); if (typeof d === 'number' && num(c)) gunler.push({ d: day(d), ciro: c, adet: num(gk.get(A + r)), nobet: gk.get(G + r) === 'Nöbetçi', gun: K ? num(gk.get(K + r)) || 1 : 1 }); }
  const hedefler = Array(12).fill(0);
  if (ayr.get('F19') === 'Kullanılan Hedef') for (let r = 20; r < 80; r++) { const b = ayr.get('B' + r); if (typeof b === 'number' && day(b).startsWith(yil + '-')) hedefler[+day(b).slice(5, 7) - 1] = num(ayr.get('F' + r)); }
  const t = x => typeof da.get(x) === 'number' ? da.get(x) : null, dy = num(da.get('R2'));
  return {
    yil, gunler, ciro: line('Toplam Ciro'), adet: line('Reçete Adedi'), recete: line('Reçete Tutarı'), gelir: line('TOPLAM GELİR'), gider: line('TOPLAM GİDER'),
    gelirler: between('GELİRLER', 'TOPLAM GELİR'), giderler: between('GİDERLER', 'TOPLAM GİDER'),
    // Dashboard'daki hazır hesaplar yalnızca aynı yıl seçiliyken kullanılır.
    hedef: hedefler,
    nobet: dy === yil ? Array.from({ length: 12 }, (_, i) => ({ nobet: t('AE' + (5 + i)) || 0, normal: t('AF' + (5 + i)) || 0, adet: t('AG' + (5 + i)) || 0 })) : null,
    hafta: dy === yil ? Array.from({ length: 7 }, (_, i) => t('BB' + (20 + i)) || 0) : null,
    akis: [57, 58, 59].filter(r => t('K' + r)).map(r => ({ ay: day(t('K' + r)).slice(0, 7), sgk: t('N' + r) || 0, kart: t('P' + r) || 0 })),
    kart: t('N61'), sgk: t('N62')
  };
}
// Yapılacaklar ekranı: ödemeler, tahsilatlar, boş kasa günleri, hedefler. Bir sayfa yoksa o bölüm boş kalır.
function isler(get) {
  const o = { odeme: [], bos: [], kasa: [], hedef: {} }, tar = v => typeof v === 'number' && v > 36526 && v < 73050 ? day(v) : '', dene = f => { try { f(); } catch {} };
  const bas = (s, r) => { const h = {}; for (let i = 0; i < 60; i++) { const x = s.get(col(i) + r); if (typeof x === 'string') { const k = x.replace(/^✎\s*/, '').trim(); h[k] ??= col(i); } } return h; };
  const say = (ad, gerek, f) => dene(() => { const s = get.book(ad), h = bas(s, 4); if (gerek.some(g => !h[g])) return; for (let r = 5; r < 6000; r++) f(k => s.get(h[k] + r)); });
  say('GİDER', ['Tutar', 'Ödeme Tarihi', 'Durum'], c => { const t = tar(c('Ödeme Tarihi')); if (t && num(c('Tutar')) && String(c('Durum') || '').trim() === 'Bekliyor') o.odeme.push({ t, ad: String(c('Kalem / Firma') || c('Kategori') || 'Ödeme').trim(), v: num(c('Tutar')) }); });
  say('TAKSİT PLANI', ['Taksit Tutarı', 'İlk Taksit', 'Taksit Adedi'], c => { const t = tar(c('İlk Taksit')), n = Math.min(240, num(c('Taksit Adedi'))), v = num(c('Taksit Tutarı')); if (!t || !v) return; const [y, m, g] = t.split('-').map(Number);
    for (let i = 0; i < n; i++) { const a = new Date(Date.UTC(y, m - 1 + i, 1)), sg = new Date(Date.UTC(y, m + i, 0)).getUTCDate(); a.setUTCDate(Math.min(g, sg)); o.odeme.push({ t: a.toISOString().slice(0, 10), ad: [c('Firma'), c('Kredi Kartı')].filter(Boolean).join(', ') + ' taksiti', v, oto: 1 }); } });
  const sgk = {}; say('SGK FATURA', ['Tahsilat Tarihi', 'Tahsil Edilecek Tutar', 'Durum'], c => { const t = tar(c('Tahsilat Tarihi')), v = num(c('Tahsil Edilecek Tutar')); if (t && v && c('Durum') === 'Bekliyor') sgk[t] = (sgk[t] || 0) + v; });
  for (const [t, v] of Object.entries(sgk)) o.odeme.push({ t, ad: 'SGK tahsilatı', v, gelir: 1 });
  say('GÜNLÜK KASA', ['Tarih', 'Günlük Toplam Ciro'], c => { const t = tar(c('Tarih')); if (!t) return; const v = num(c('Günlük Toplam Ciro')); if (v) return o.kasa.push([t, v]); o.bos.push([t, String(c('Kontrol') || c('Gün Durumu') || '').trim()]); });
  // Boş günler yalnızca ilk kasa kaydından sonra ve kapalı, tatil ya da birleşik kayıt değilse sayılır.
  const ilk = o.kasa.length ? o.kasa.map(k => k[0]).sort()[0] : '9999'; o.bos = o.bos.filter(([t, s]) => t > ilk && (!s || /EKSİK|Nöbetçi/.test(s))).map(x => x[0]);
  dene(() => { const a = get.book('AYARLAR'); if (a.get('F19') === 'Kullanılan Hedef') for (let r = 20; r < 80; r++) { const t = tar(a.get('B' + r)); if (t && num(a.get('F' + r))) o.hedef[t.slice(0, 7)] = num(a.get('F' + r)); } });
  return o;
}
// İlk sayfanın satırları (ürün listesi için). CSV de okunur.
async function tablo(bytes, ad, inflate, sayfa) {
  if (/\.csv$/i.test(ad)) { let s = new TextDecoder('utf-8').decode(bytes); if (s.includes('\ufffd')) s = new TextDecoder('windows-1254').decode(bytes); const ay = [';', '\t', ','].sort((a, b) => s.slice(0, 2000).split(b).length - s.slice(0, 2000).split(a).length)[0]; return s.replace(/^\ufeff/, '').split(/\r?\n/).slice(0, 60000).map(r => { const o = []; let q = '', ic = false; for (let i = 0; i < r.length; i++) { const c = r[i]; if (c === '"') { if (ic && r[i + 1] === '"') { q += '"'; i++; } else ic = !ic; } else if (c === ay && !ic) { o.push(q.trim()); q = ''; } else q += c; } o.push(q.trim()); return o; }); }
  const g = await load(bytes, inflate), c = g.book(sayfa || g.book.names[0]), o = []; for (const [k, v] of c) { const m = k.match(/^([A-Z]+)(\d+)$/), y = +m[2] - 1; if (y >= 60000 || m[1].length > 2) continue; const x = [...m[1]].reduce((a, q) => a * 26 + q.charCodeAt(0) - 64, 0) - 1; (o[y] ||= [])[x] = v; } return Array.from(o, r => r ? Array.from(r, v => v ?? '') : []);
}
module.exports = { tablo, load, from, isler, report, text, attr, runs, col };

return module.exports})();
m['./sayfa']=(()=>{const module={};
// Bir Excel sayfasını ekranda gösterilecek tabloya çevirir: gizli sütunlar atlanır, renk ve sayı biçimleri korunur.
const { text, attr, runs } = require('./excel');
const no = s => { let n = 0; for (const c of s) n = n * 26 + c.charCodeAt(0) - 64; return n; };
const ref = s => { const m = s.match(/^([A-Z]+)(\d+)$/); return [no(m[1]), +m[2]]; };
const BUILT = { 1: '0', 2: '0.00', 3: '#,##0', 4: '#,##0.00', 9: '0%', 10: '0.00%', 14: 'dd.mm.yyyy', 15: 'd mmm yy', 16: 'd mmm', 17: 'mmm yy', 20: 'hh:mm', 21: 'hh:mm:ss', 22: 'dd.mm.yyyy hh:mm', 37: '#,##0', 38: '#,##0', 39: '#,##0.00', 40: '#,##0.00' };
const AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'], GUN = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
const bare = f => f.replace(/"[^"]*"|\\.|_.|\*.|\[[^\]]*\]/g, ''), isDate = f => /[dmyhs]/i.test(bare(f)) && !/General/i.test(f);
function split(f) { const o = ['']; for (const m of f.match(/"[^"]*"|\\.|\[[^\]]*\]|[\s\S]/g) || []) m === ';' ? o.push('') : o[o.length - 1] += m; return o; }
const date = n => new Date(Math.round((n - 25569) * 86400) * 1000), p2 = n => String(n).padStart(2, '0');
function dateText(v, f) {
  const d = date(v); let saat = false;
  return (f.replace(/\[[^\]]*\]/g, '').match(/"[^"]*"|\\.|[dy]+|m+|h+|s+|[\s\S]/gi) || []).map(t => {
    if (t[0] === '"') return t.slice(1, -1); if (t[0] === '\\') return t[1]; const c = t[0].toLowerCase(), n = t.length;
    if (c === 'y') return n > 2 ? d.getUTCFullYear() : p2(d.getUTCFullYear() % 100);
    if (c === 'd') return n > 3 ? GUN[d.getUTCDay()] : n === 3 ? GUN[d.getUTCDay()].slice(0, 3) : n === 2 ? p2(d.getUTCDate()) : d.getUTCDate();
    if (c === 'h') { saat = true; return p2(d.getUTCHours()); } if (c === 's') return p2(d.getUTCSeconds());
    if (c === 'm') { if (saat) { saat = false; return p2(d.getUTCMinutes()); } return n > 3 ? AY[d.getUTCMonth()] : n === 3 ? AY[d.getUTCMonth()].slice(0, 3) : n === 2 ? p2(d.getUTCMonth() + 1) : d.getUTCMonth() + 1; }
    return t;
  }).join('');
}
// [metin, kırmızı mı]
function format(v, f) {
  if (typeof v !== 'number') return [String(v), false];
  if (!f || /^General$/i.test(f)) return [v.toLocaleString('tr-TR', { maximumFractionDigits: 2, useGrouping: false }), false];
  const s = split(f), cond = s.map(x => x.match(/\[(>=|<=|<>|>|<|=)(-?[\d.]+)\]/)); let i, neg = false;
  if (cond.some(Boolean)) { i = cond.findIndex(c => !c || { '>=': v >= +c[2], '<=': v <= +c[2], '>': v > +c[2], '<': v < +c[2], '=': v === +c[2], '<>': v !== +c[2] }[c[1]]); if (i < 0) i = s.length - 1; neg = v < 0; }
  else { i = v < 0 && s.length > 1 ? 1 : v === 0 && s.length > 2 ? 2 : 0; neg = v < 0 && i === 0; }
  const x = s[i], red = /\[Red\]/i.test(x); if (isDate(x)) return [dateText(v, x), red];
  const t = x.replace(/\[[^\]]*\]/g, '').match(/"[^"]*"|\\.|_.|\*.|[0#?.,]+|[\s\S]/g) || []; let n = Math.abs(v), out = '', done = false; if (/%/.test(bare(x))) n *= 100;
  for (const k of t) {
    if (k[0] === '"') out += k.slice(1, -1); else if (k[0] === '\\') out += k[1]; else if (k[0] === '_') out += ' '; else if (k[0] === '*') continue;
    else if (/^[0#?.,]+$/.test(k) && /[0#?]/.test(k)) { if (done) continue; done = true; const c = k.match(/,+$/), [a, b = ''] = k.replace(/,+$/, '').split('.'); if (c) n /= 1000 ** c[0].length;
      out += n.toLocaleString('tr-TR', { minimumFractionDigits: (b.match(/0/g) || []).length, maximumFractionDigits: b.length, useGrouping: a.includes(','), minimumIntegerDigits: Math.max(1, (a.match(/0/g) || []).length) }); }
    else out += k;
  }
  return [(neg ? '-' : '') + out, red];
}
function styles(get) {
  if (get.styles) return get.styles; const x = get('xl/styles.xml'), part = n => (x.match(new RegExp('<' + n + '[\\s>][\\s\\S]*?</' + n + '>')) || [''])[0], nf = { ...BUILT };
  for (const m of part('numFmts').matchAll(/<numFmt\s([^>]*)>/g)) nf[attr(m[1], 'numFmtId')] = text(attr(m[1], 'formatCode') || '');
  const rgb = s => { const m = s && s.match(/rgb="(?:[0-9A-F]{2})?([0-9A-F]{6})"/i); return m ? '#' + m[1].toLowerCase() : s && /theme="0"/.test(s) && !/tint/.test(s) ? '#ffffff' : ''; };
  const list = (n, t) => [...part(n).matchAll(new RegExp('<' + t + '(?:\\s[^>]*?)?(?:/>|>([\\s\\S]*?)</' + t + '>)', 'g'))].map(m => m[1] || '');
  const fonts = list('fonts', 'font').map(f => ({ b: /<b\s*\/>|<b val="1"/.test(f), fg: rgb((f.match(/<color[^>]*>/) || [])[0]) })), fills = list('fills', 'fill').map(f => /patternType="solid"/.test(f) ? rgb((f.match(/<fgColor[^>]*>/) || [])[0]) : '');
  return get.styles = [...part('cellXfs').matchAll(/<xf\s([^>]*?)(?:\/>|>([\s\S]*?)<\/xf>)/g)].map(m => { const f = fonts[attr(m[1], 'fontId')] || {}; return { nf: nf[attr(m[1], 'numFmtId')] || '', b: f.b, fg: f.fg || '', bg: fills[attr(m[1], 'fillId')] || '', al: attr((m[2] || '').match(/<alignment\s[^>]*>/)?.[0] || '', 'horizontal') || '' }; });
}
function parse(get, ad) {
  get.pages ||= new Map(); if (get.pages.has(ad)) return get.pages.get(ad);
  const x = get(get.book.pathOf(ad)), st = styles(get), sh = get.book.shared, w = new Map(), gizli = new Set(), rows = [], merge = [], cols = new Set();
  for (const m of (x.match(/<cols>[\s\S]*?<\/cols>/) || [''])[0].matchAll(/<col\s([^>]*)>/g)) for (let i = +attr(m[1], 'min'); i <= Math.min(+attr(m[1], 'max'), 400); i++) { w.set(i, +attr(m[1], 'width') || 9); if (/^(1|true)$/.test(attr(m[1], 'hidden') || '')) gizli.add(i); }
  for (const m of x.matchAll(/<mergeCell\s([^>]*)>/g)) { const [a, b] = attr(m[1], 'ref').split(':').map(ref); if (b) merge.push({ c: a[0], r: a[1], c2: b[0], r2: b[1] }); }
  for (const m of x.matchAll(/<row\s([^>]*?)(?:\/>|>([\s\S]*?)<\/row>)/g)) {
    if (/^(1|true)$/.test(attr(m[1], 'hidden') || '')) continue; const r = +attr(m[1], 'r'), c = new Map(); let dolu = false;
    for (const q of (m[2] || '').matchAll(/<c\s([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const k = ref(attr(q[1], 'r'))[0]; if (gizli.has(k)) continue; const s = st[attr(q[1], 's') || 0] || {}, ty = attr(q[1], 't'), v = q[2] && (q[2].match(/<v(?:\s[^>]*)?>([^<]*)<\/v>/) || [])[1];
      const y = !q[2] || ty === 'e' ? '' : ty === 'inlineStr' ? runs(q[2]) : v === undefined ? '' : ty === 's' ? sh[+v] : ty === 'str' || ty === 'd' ? text(v) : Number(v);
      let [t, red] = y === '' || y === undefined ? ['', false] : ty === 'b' ? [y ? 'DOĞRU' : 'YANLIŞ', false] : format(y, s.nf);
      if (s.fg && s.fg === (s.bg || '#ffffff')) t = ''; // Excel'de de görünmeyen yardımcı yazılar
      if (!t.trim() && !s.bg) continue; if (t.trim()) { cols.add(k); if (!/^[-–0]$/.test(t.trim())) dolu = true; }
      c.set(k, { t: t.trim(), s, red, n: typeof y === 'number', d: typeof y === 'number' && isDate(split(s.nf || '')[0]) ? date(y).toISOString().slice(0, 7) : '' });
    }
    rows.push({ r, c, dolu });
  }
  // En üstteki "sarı hücrelere yazın" gibi yönlendirmeler yalnızca Excel içindir.
  if (rows[0]?.r === 1 && [...rows[0].c.values()].some(q => /SAYFASI|VERİ GİRİŞ/.test(q.t))) rows.shift();
  while (rows.length && !rows.at(-1).dolu) rows.pop();
  const cl = [...cols].sort((a, b) => a - b), pane = (x.match(/<pane\s[^>]*>/) || [''])[0], don = /frozen/.test(pane) ? +attr(pane, 'ySplit') || 0 : 0;
  // Tarihe göre uzayan sayfalar ay ay gösterilir.
  let tarih = 0;
  if (rows.length > 45) for (const k of cl.slice(0, 3)) { const d = rows.map(r => r.c.get(k)?.d).filter(Boolean); if (d.length >= 12 && new Set(d).size > 2 && d.every((v, i) => !i || v >= d[i - 1])) { tarih = k; break; } }
  let ay = ''; if (tarih) for (const r of rows) { ay = r.c.get(tarih)?.d || ay; r.ay = ay; }
  const p = { rows, merge, cl, w, don, tarih }; get.pages.set(ad, p); return p;
}
const LIMIT = 1500;
function page(get, ad, ay, bugun = new Date()) {
  const p = parse(get, ad), sim = bugun.getFullYear() + '-' + p2(bugun.getMonth() + 1), son = new Date(Date.UTC(bugun.getFullYear(), bugun.getMonth() + 3, 1)).toISOString().slice(0, 7);
  const aylar = p.tarih ? [...new Set(p.rows.map(r => r.ay).filter(a => a && a <= son))] : []; if (!aylar.includes(ay)) ay = aylar.filter(a => a <= sim).at(-1) || aylar[0] || '';
  const all = p.rows.filter(r => p.tarih ? !r.ay || r.ay === ay : true), rows = all.slice(0, LIMIT), ix = new Map(rows.map((r, i) => [r.r, i])), skip = new Set(), span = new Map(), css = [], key = new Map();
  for (const m of p.merge) {
    const cs = p.cl.filter(c => c >= m.c && c <= m.c2), rs = []; for (let r = m.r; r <= m.r2; r++) if (ix.has(r)) rs.push(r); if (!rs.length) continue;
    const src = rows[ix.get(rs[0])].c.get(m.c), at = cs.length ? cs[0] : null; if (at === null) continue; if (src) rows[ix.get(rs[0])].c.get(at) || rows[ix.get(rs[0])].c.set(at, src);
    for (const r of rs) for (const c of cs) skip.add(r + ':' + c); skip.delete(rs[0] + ':' + at); span.set(rs[0] + ':' + at, [cs.length, rs.length]);
  }
  const stil = q => { const s = q.s, k = [s.bg, q.red ? '#b3262a' : s.fg, s.b ? 1 : 0, s.al || (q.n ? 'right' : ''), q.n ? 1 : 0].join('|'); if (!key.has(k)) { key.set(k, css.length); css.push(k.split('|')); } return key.get(k); };
  // Excel'deki gibi: sığmayan yazı yanındaki boş hücrelerin üstüne taşar.
  const en = c => Math.round(Math.min(p.w.get(c) || 9, 60) * 7.4 + 6);
  for (const r of rows) p.cl.forEach((c, i) => {
    const q = r.c.get(c), k = r.r + ':' + c; if (!q || !q.t || q.n || /center|right/.test(q.s.al) || skip.has(k) || span.has(k)) return;
    let w = en(c), n = 1; const ihtiyac = q.t.length * 7.2 + 14;
    while (w < ihtiyac && i + n < p.cl.length) { const d = p.cl[i + n], z = r.r + ':' + d; if (r.c.get(d)?.t || skip.has(z) || span.has(z)) break; w += en(d); n++; }
    if (n > 1) { span.set(k, [n, 1]); for (let j = 1; j < n; j++) skip.add(r.r + ':' + p.cl[i + j]); }
  });
  const bas = p.tarih ? rows.filter(r => !r.ay).at(-1)?.r : rows.filter(r => r.r <= p.don).at(-1)?.r;
  return { ad, aylar, ay, css, kesik: all.length > LIMIT, w: p.cl.map(en),
    rows: rows.map(r => ({ h: r.r === bas, c: p.cl.filter(c => !skip.has(r.r + ':' + c)).map(c => { const q = r.c.get(c), s = span.get(r.r + ':' + c); return q || s ? [q?.t || '', q ? stil(q) : -1, s?.[0] || 1, s?.[1] || 1] : 0; }) })) };
}
// Kutu ve düğmelerden oluşan sayfalar tablo olarak eksik görünür; listede belirtilir.
function list(get) {
  if (get.sekil) return get.book.names.map(ad => ({ ad, sekil: get.sekil.includes(ad) }));
  return get.book.names.map(ad => { const p = get.book.pathOf(ad), rel = get(p.replace(/([^/]+)$/, '_rels/$1.rels')); return { ad, sekil: [...rel.matchAll(/drawings\/(drawing\d+\.xml)/g)].some(m => get.size('xl/drawings/' + m[1]) > 1e5) }; });
}
module.exports = { list, page, format };

return module.exports})();
m['./bulut']=(()=>{const module={};
// Bilgisayardaki raporu telefona taşır. Veri gönderilmeden önce şifrelenir; anahtar yalnızca bağlantı kodundadır.
const excel = require('./excel'), sayfa = require('./sayfa');
const HOST = /^https:\/\/[a-z0-9-]+(\.firebaseio\.com|\.[a-z0-9-]+\.firebasedatabase\.app)$/;
const yerK = ek => ({ $id: { '.read': true, '.write': true, '.validate': "$id.length === 64 && newData.hasChildren(['v', 'd'])" + ek, v: { '.validate': 'newData.isNumber()' }, d: { '.validate': 'newData.isString() && newData.val().length < 8000000' }, $diger: { '.validate': false } } });
// Defterde sürüm yalnızca birer artabilir; iki cihaz aynı anda yazarsa ikincisi reddedilir ve yeniden birleştirir.
const KURAL = JSON.stringify({ rules: { rapor: yerK(''), defter: yerK(" && newData.child('v').val() === (data.exists() ? data.child('v').val() : 0) + 1") } }, null, 2);
const C = () => globalThis.crypto, hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); }, un64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const boru = async (u, t) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(t)).arrayBuffer());
function adres(s) { const m = String(s || '').trim().match(/https:\/\/[^\s"'\/]+/i), u = m ? m[0].toLowerCase() : ''; if (!HOST.test(u)) throw new Error('Veritabanı adresi doğru görünmüyor. “https://” ile başlayıp “firebaseio.com” ya da “firebasedatabase.app” ile bitmeli.'); return u; }
const kodYap = url => 'BEGONYA1|' + adres(url) + '|' + b64(C().getRandomValues(new Uint8Array(32)));
function kodOku(s, tur) { const p = String(s || '').trim().split('|'); if (tur === 'BEGONYA1' && p[0] === 'BEGONYA2') throw new Error('Bu kod yalnızca defterler için. Rapor için Telefon bağlantısı ekranındaki kodu kullanın.'); if (!['BEGONYA1', 'BEGONYA2'].includes(p[0]) || tur && p[0] !== tur || p.length !== 3 || !/^[A-Za-z0-9+/]{43}=$/.test(p[2])) throw new Error('Bağlantı kodu geçersiz.'); return { url: adres(p[1]), k: un64(p[2]), yer: p[0] === 'BEGONYA2' ? '/defter/' : '/rapor/' }; }
const cek = async k => { const h = await C().subtle.importKey('raw', k, 'HKDF', false, ['deriveBits']); return i => C().subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt: new Uint8Array(32), info: new TextEncoder().encode('begonya-' + i) }, h, 256); };
// Defter kodu rapor kodundan tek yönlü türetilir: defteri açan cihaz raporu açamaz.
async function defterKod(kod) { const { url, k } = kodOku(kod, 'BEGONYA1'); return 'BEGONYA2|' + url + '|' + b64(new Uint8Array(await (await cek(k))('defter'))); }
// Her ortak sayımın yeri ve anahtarı defter kodundan ayrı ayrı türetilir.
async function sayimKod(kod, id) { const { url, k } = kodOku(kod, 'BEGONYA2'); return 'BEGONYA2|' + url + '|' + b64(new Uint8Array(await (await cek(k))('sayim-' + id))); }
async function turet(kod, is) { const { url, k, yer } = kodOku(kod), al = await cek(k);
  return { yol: url + yer + hex(await al('yer')), key: await C().subtle.importKey('raw', await al('sifre'), 'AES-GCM', false, [is]) }; }
async function iste(f, u, o) {
  let r; try { r = await f(u, { cache: 'no-store', ...o }); } catch { const e = new Error('İnternet bağlantısı yok.'); e.ag = true; throw e; }
  if (r.status === 401 || r.status === 403) throw Object.assign(new Error('Firebase izin vermedi. Kurallar bölümünü kontrol edin.'), { izin: true }); if (r.status === 404) throw new Error('Veritabanı bulunamadı. Adresi kontrol edin.'); if (!r.ok) throw new Error('Firebase yanıt vermedi (' + r.status + ').');
  return r.json();
}
const ad = v => new TextEncoder().encode('v' + v);
async function gonder(f, kod, nesne, v = Date.now()) {
  const { yol, key } = await turet(kod, 'encrypt'), iv = C().getRandomValues(new Uint8Array(12)), ham = await boru(new TextEncoder().encode(JSON.stringify(nesne)), new CompressionStream('gzip'));
  const s = new Uint8Array(await C().subtle.encrypt({ name: 'AES-GCM', iv, additionalData: ad(v) }, key, ham)), t = new Uint8Array(12 + s.length); t.set(iv); t.set(s, 12);
  await iste(f, yol + '.json?print=silent', { method: 'PUT', body: JSON.stringify({ v, d: b64(t) }) }).catch(e => { if (e instanceof SyntaxError) return; throw e; }); return v;
}
const surum = async (f, kod) => iste(f, (await turet(kod, 'decrypt')).yol + '/v.json');
const indir = async (f, kod) => iste(f, (await turet(kod, 'decrypt')).yol + '.json');
async function coz(kod, p) {
  const { key } = await turet(kod, 'decrypt'), t = un64(p.d); let a; try { a = await C().subtle.decrypt({ name: 'AES-GCM', iv: t.subarray(0, 12), additionalData: ad(p.v) }, key, t.subarray(12)); } catch { throw new Error('Veri açılamadı. Cihazı yeniden bağlayın.'); }
  return JSON.parse(new TextDecoder().decode(await boru(new Uint8Array(a), new DecompressionStream('gzip'))));
}
const sil = async (f, kod) => iste(f, (await turet(kod, 'decrypt')).yol + '.json', { method: 'DELETE' });
// Yalnızca seçilen sayfaları içeren küçük bir paket. Diğer sayfaların yazıları pakete girmez.
function paketle(get, adlar, rapor, at, isler) {
  const var_ = adlar.filter(a => get.book.names.includes(a)), dosya = {}, kac = s => s.replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';'), kul = new Set(), sekil = sayfa.list(get).filter(s => s.sekil && var_.includes(s.ad)).map(s => s.ad);
  var_.forEach((a, i) => { const x = get(get.book.pathOf(a)); dosya['xl/worksheets/s' + i + '.xml'] = x.replace(/<f(?:\s[^>]*?)?(?:\/>|>[\s\S]*?<\/f>)/g, ''); for (const m of x.matchAll(/<c\s[^>]*t="s"[^>]*>[\s\S]*?<v>(\d+)<\/v>/g)) kul.add(+m[1]); });
  dosya['xl/workbook.xml'] = '<workbook><sheets>' + var_.map((a, i) => `<sheet name="${kac(a)}" r:id="r${i}"/>`).join('') + '</sheets></workbook>';
  dosya['xl/_rels/workbook.xml.rels'] = var_.map((a, i) => `<Relationship Id="r${i}" Target="worksheets/s${i}.xml"/>`).join('');
  dosya['xl/sharedStrings.xml'] = get.book.shared.map((s, i) => '<si><t>' + (kul.has(i) ? kac(s) : '') + '</t></si>').join('');
  if (var_.length) dosya['xl/styles.xml'] = get('xl/styles.xml');
  return { at, isler, rapor: adlar.includes('') ? rapor : null, sekil, dosya };
}
function ac(p) { const get = excel.from(p.dosya); get.rapor = p.rapor; get.isler = p.isler || null; get.sekil = p.sekil; return get; }
module.exports = { KURAL, defterKod, sayimKod, adres, kodYap, kodOku, gonder, surum, indir, coz, sil, paketle, ac };

return module.exports})();
m['./defter']=(()=>{const module={};
// Ortak defterler: kayıtlar cihazda durur; bağlantı kurulduysa şifreli olarak bütün cihazlarda eşitlenir.
const bulut = require('./bulut');
// Her defterin alanları: [ad, en çok uzunluk] ya da izin verilen değerler.
const TUR = {
  eksik: { ad: 100, barkod: 20, adet: 10, depo: ['', 'BEK', 'Selçuk'], durum: ['', 'verildi', 'yolda', 'geldi'], not: 200 },
  miat: { ad: 100, barkod: 20, adet: 10, tarih: 'ay', not: 200 },
  not: { ad: 1000 },
  gorev: { ad: 200, kisi: 60, tarih: 'gun', durum: ['', 'tamam'] },
  izin: { ad: 60, tur: ['İzin', 'Nöbet', 'Rapor'], tarih: 'gun', bitis: 'gun', not: 200 },
  emanet: { ad: 100, adet: 10, tur: ['Verdik', 'Aldık', 'Depoya iade'], kisi: 100, tarih: 'gun', durum: ['', 'tamam'], not: 200 },
  rehber: { ad: 100, tel: 30, not: 200 },
  site: { ad: 100, adres: 1000 },
  kasa: { ad: 40, tarih: 'gun', acilis: 20, nakit: 20, pos: 20, beklenen: 20, not: 200 },
  isi: { ad: 40, tarih: 'gun', vakit: ['Sabah', 'Akşam'], derece: 8, not: 200 },
  vardiya: { ad: 60, tarih: 'gun', g1: 24, g2: 24, g3: 24, g4: 24, g5: 24, g6: 24, g7: 24 },
  hazir: { ad: 120, tarih: 'gun', durum: ['', 'tamam'] },
  mesaj: { ad: 60, metin: 700 },
  veresiye: { ad: 100, tel: 30, tur: ['Borç', 'Ödeme'], tutar: 20, tarih: 'gun', not: 200 },
  iade: { ad: 100, barkod: 20, adet: 10, depo: ['', 'BEK', 'Selçuk'], neden: ['Miat', 'Hasarlı', 'Fazla ürün', 'Geri çekme', 'Yanlış ürün'], tarih: 'ay', gon: 'gun', durum: ['', 'gonderildi', 'kabul', 'red'], not: 200 },
  belge: { ad: 100, kurum: 100, tarih: 'gun', not: 200 },
  cihaz: { ad: 100, son: 'gun', ay: 4, firma: 100, not: 200 },
  kilavuz: { ad: 100, konu: ['Diğer', 'Depo ve ürün', 'Reçete', 'Kasa', 'Nöbet', 'Programlar'], adim: 4000, gizli: ['', '1'] },
  musteri: { ad: 100, barkod: 20, adet: 10, kisi: 60, tel: 30, tarih: 'gun', haber: 'gun', durum: ['', 'verildi', 'geldi', 'haber', 'teslim'], not: 200 },
  recete: { ad: 160, tur: ['Kesinti', 'Kural', 'Takip', 'Onay', 'Mesaj'], veri: 6000 },
  osayim: { ad: 60, tarih: 'gun' },
  duzen: { ad: 40, metin: 400 },
  iz: { ad: 160, defter: 12, tur: ['Ekledi', 'Değiştirdi', 'Sildi', 'Geri aldı'] }
};
// Silinen kayıt 30 gün çöp kutusunda bekler (s: silinme zamanı, sk: silen). Bunlar beklemeden silinir.
const COPGUN = 30 * 864e5, KALICI = ['iz', 'hazir', 'duzen', 'osayim'], receteSessiz = r => r.k === 'recete' && ['Onay', 'Mesaj'].includes(r.tur), mezar = (r, u) => ({ id: r.id, k: r.k, u, ilk: r.ilk, kim: r.kim, x: 1 });
const SAKLA = 180 * 864e5, metin = (v, n) => typeof v === 'string' ? v.replace(/[\u0000-\u0009\u000b-\u001f]/g, ' ').trim().slice(0, n) : '';
function temiz(r) {
  if (!r || typeof r !== 'object' || !/^[\w-]{8,64}$/.test(r.id) || !Object.hasOwn(TUR, r.k) || !Number.isFinite(r.u)) return null;
  const o = { id: r.id, k: r.k, u: r.u, kim: metin(r.kim, 80), ilk: Number.isFinite(r.ilk) ? r.ilk : r.u }; if (r.x) return { ...o, x: 1 };
  for (const [a, t] of Object.entries(TUR[r.k])) { const v = r[a];
    o[a] = Array.isArray(t) ? (t.includes(v) ? v : t[0]) : t === 'gun' ? (/^\d{4}-\d\d-\d\d$/.test(v) ? v : '') : t === 'ay' ? (/^\d{4}-\d\d$/.test(v) ? v : '') : metin(v, t); }
  if (Number.isFinite(r.s) && r.s > 0 && !KALICI.includes(r.k)) { o.s = r.s; o.sk = metin(r.sk, 80); }
  return o;
}
const IZ = 400, IZGUN = 120 * 864e5, bugun = (k = 0) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(Date.now() + k * 864e5);
const imza = l => JSON.stringify([...l].sort((a, b) => a.id < b.id ? -1 : 1));
// Aynı kaydın son değiştirileni kalır.
function birlestir(a, b) {
  const m = new Map(), eski = Date.now() - SAKLA;
  for (const h of [...a, ...b]) { let r = temiz(h); if (r?.s && r.s < Date.now() - COPGUN) r = mezar(r, r.u + 1); if (!r || r.x && r.u < eski) continue; const v = m.get(r.id); if (!v || r.u > v.u || r.u === v.u && JSON.stringify(r) > JSON.stringify(v)) m.set(r.id, r); }
  // İşlem geçmişinin yalnızca son bölümü tutulur.
  const hep = [...m.values()], iz = hep.filter(r => r.k === 'iz' && r.u > Date.now() - IZGUN).sort((a, b) => b.u - a.u || (a.id < b.id ? 1 : -1)).slice(0, IZ);
  const kal = hep.filter(r => r.k !== 'iz'), sil = kal.filter(r => r.x || r.s).sort((a, b) => b.u - a.u || (a.id < b.id ? 1 : -1)).slice(0, 4000);
  return [...kal.filter(r => !r.x && !r.s).slice(0, 5000 - IZ), ...sil, ...iz];
}
// disk: {read, write}  kod: {get, set}  f: ağ çağrısı
// hesap: { aktar, al } verilirse kullanıcı hesapları da aynı şifreli pakette taşınır.
function create({ disk, kod, f, user, hesap }) {
  let d = { kayit: [], v: 0 }, kirli = true, n = 0, son = 0, hata = '', is = null;
  try { const x = disk.read(); if (x && Array.isArray(x.kayit)) d = { kayit: birlestir(x.kayit, []), v: Number.isInteger(x.v) ? x.v : 0 }; } catch {}
  const yazDisk = () => disk.write(d), degis = () => { n++; kirli = true; yazDisk(); esitle(); };
  async function tur() {
    for (let i = 0; i < 5; i++) {
      const k = kod.get(); if (!k) return; const v = await bulut.surum(f, k); if (kod.get() !== k) return;
      if (v === null && d.v) { kod.set(''); d.v = 0; kirli = true; yazDisk(); throw new Error('Ortak bağlantı kesilmiş. Kayıtlar bu cihazda duruyor.'); }
      if (v !== null && v !== d.v) { const p = await bulut.indir(f, k); if (!p) continue; const pk = await bulut.coz(k, p), uzak = birlestir(pk.kayit || [], []); if (kod.get() !== k) return; d = { kayit: birlestir(d.kayit, uzak), v: p.v }; const hf = !!hesap && hesap.al(pk.hesap); kirli = hf || imza(d.kayit) !== imza(uzak); yazDisk(); }
      if (!kirli) { son = Date.now(); hata = ''; return; }
      const s = n, y = d.v + 1;
      // Başka bir cihaz araya girdiyse veritabanı kuralı yazmayı reddeder; yeniden okunup birleştirilir.
      try { await bulut.gonder(f, k, { kayit: d.kayit, hesap: hesap?.aktar() }, y); } catch (e) { if (e.izin && i < 4 && await bulut.surum(f, k) !== (d.v || null)) continue; throw e; }
      if (kod.get() !== k) return; d.v = y; kirli = n !== s; yazDisk(); if (!kirli) { son = Date.now(); hata = ''; return; }
    }
  }
  function esitle() { return is ||= tur().catch(e => { hata = e.message; }).finally(() => { is = null; }); }
  const sk = id => { giris(); const k = kod.get(); if (!k) throw new Error('Cihazlar henüz bağlanmamış.'); if (!/^[\w-]{8,60}$/.test(id)) throw new Error('Sayım bulunamadı.'); return bulut.sayimKod(k, id); };
  const giris = () => { const u = user(); if (!u) throw new Error('Önce giriş yapın.'); return u; }, yon = () => { if (!giris().admin) throw new Error('Bu işlem için yetkiniz yok.'); };
  // Görünürlük: kişi için gizlenen bölümler, misafir için açılanlar. Kayıt yoksa kişi her şeyi görür, misafir varsayılanı.
  const gorunum = id => { const x = d.kayit.find(r => r.id === 'gorunum-' + id && !r.x); return x ? x.metin.split(',').filter(Boolean) : null; }, gizli = () => { const u = user(); return u && !u.admin && !u.misafir && gorunum(u.id) || []; };
  const misafir = v => { const l = gorunum('misafir') || v; return l.some(k => k.startsWith('a-')) && !l.includes('arac') ? [...l, 'arac'] : l; };
  const saklimi = r => { const g = gizli(), m = user(); if (m?.misafir) { const a = m.acik; return r.k === 'recete' || !(r.k === 'osayim' ? a.includes('sayim') : r.k === 'mesaj' ? a.includes('a-mesaj') : r.id === 'duzen-sablonlar' || !KALICI.includes(r.k) && a.includes('defter') && a.includes('d-' + r.k)); } return r.id.startsWith('gorunum-') || (r.k === 'recete' ? g.includes('recete') : !KALICI.includes(r.k) && r.k !== 'mesaj' && (g.includes('defter') || g.includes('d-' + r.k))); };
  // İşlem geçmişini ve geçmiş kasa kayıtlarını yalnızca yetkili kişi görür.
  const gizle = r => r.k === 'iz' || r.k === 'kasa' && r.tarih < bugun(-1), gor = cop => { const l = d.kayit.filter(r => !r.x && !!r.s === !!cop), u = user(); return u?.admin ? l : l.filter(r => !gizle(r) && !saklimi(r)).map(r => r.kim === 'Yönetici' || r.sk === 'Yönetici' ? { ...r, kim: r.kim === 'Yönetici' ? 'Eczane' : r.kim, ...(r.s ? { sk: r.sk === 'Yönetici' ? 'Eczane' : r.sk } : {}) } : r); };
  const adi = u => u.full || (u.admin ? 'Yönetici' : u.name), izle = (u, tur, r) => { if (!['iz', 'hazir', 'duzen'].includes(r.k) && !receteSessiz(r)) d.kayit = birlestir(d.kayit, [{ id: globalThis.crypto.randomUUID(), k: 'iz', u: Date.now(), kim: adi(u), ad: r.ad || r.barkod || '', defter: r.k, tur }]); };
  const canli = () => d.kayit.filter(r => !r.x && !r.s && r.k !== 'iz').length;
  const durum = () => ({ kayit: gor(), cop: gor(true), bagli: !!kod.get(), son, hata, gizli: gizli() });
  async function bagla(k) {
    await is; const eski = [kod.get(), d.v]; kod.set(k); d.v = 0; kirli = true; hata = ''; await esitle(); if (hata) { const h = hata; kod.set(eski[0]); d.v = eski[1]; hata = ''; throw new Error(h); } yazDisk();
  }
  // Hesap değişikliğini hemen gönderir: '' bağlantı yok, 'tamam' gitti, 'bekliyor' internet gelince gidecek.
  async function hesapGonder() { if (!kod.get()) return ''; n++; kirli = true; const is2 = (async () => { for (let i = 0; i < 3 && kirli; i++) { await esitle(); if (hata) return; } })(); await Promise.race([is2, new Promise(r => setTimeout(r, 10000))]); return !kod.get() ? '' : kirli || hata ? 'bekliyor' : 'tamam'; }
  // Girişten önce kısa süre beklenir; başka cihazda değişen şifre burada da geçerli olsun.
  const tazele = () => kod.get() ? Promise.race([(async () => { await is; await esitle(); })(), new Promise(r => setTimeout(r, 6000))]) : null;
  return {
    // Ortak sayımlar: v, cihazın bildiği son sürümdür. Araya başka cihaz girdiyse yazma reddedilir.
    async sayimAl(id, v) { const k = await sk(id), s = await bulut.surum(f, k); if (s === null) return { v: 0 }; if (s === v) return { v, ayni: true }; const p = await bulut.indir(f, k); return p ? { v: p.v, d: await bulut.coz(k, p) } : { v: 0 }; },
    async sayimVer(id, nesne, v) { const k = await sk(id); try { await bulut.gonder(f, k, nesne, v + 1); return { v: v + 1 }; } catch (e) { if (e.izin && await bulut.surum(f, k) !== (v || null)) return { cakisma: true }; throw e; } },
    async sayimSil(id) { await bulut.sil(f, await sk(id)); return {}; },
    gizli, misafir, esitle, hesapGonder, tazele, bagla, get: () => { giris(); return durum(); }, bul: id => d.kayit.find(r => r.id === id && !r.x && !r.s),
    yaz(r) { const u = giris(), z = d.kayit.find(x => x.id === r?.id), e = z?.s ? mezar(z, z.u) : z, t = temiz({ ...r, k: e ? e.k : r?.k, u: Math.max(Date.now(), (e?.u || 0) + 1), ilk: e?.ilk || Date.now(), kim: e && !e.x && e.kim || adi(u), x: 0, s: 0 }); if (t?.k === 'iz') throw new Error('Geçmiş değiştirilemez.'); if (t?.k === 'duzen' && !u.admin) throw new Error('Bu işlem için yetkiniz yok.'); if (!t || !(t.ad || t.barkod)) throw new Error('Kayıt boş olamaz.');
      if (!u.admin && (gizle(t) || e && !e.x && gizle(e))) throw new Error('Yalnızca bugünün ve dünün kasası yazılabilir.');
      if (u.misafir && (saklimi(t) || e && !e.x && saklimi(e))) throw new Error('Bu bölüm giriş yapmadan açık değil.');
      if ((!e || e.x) && canli() >= 5000 - IZ) throw new Error('Defter dolu. Eski kayıtları silin.'); d.kayit = [...d.kayit.filter(x => x.id !== t.id), t]; izle(u, e && !e.x ? 'Değiştirdi' : 'Ekledi', t); degis(); return durum(); },
    // Çöp kutusundaki kaydı yalnızca yetkili kişi bekletmeden silebilir. tasi: aynı kayıt başka güne yazıldı, eskisi çöpe düşmez.
    geriAl(id) { const u = giris(), e = d.kayit.find(x => x.id === id && !x.x && x.s); if (!e || !u.admin && (gizle(e) || saklimi(e))) throw new Error('Bu kayıt artık çöp kutusunda değil.'); if (canli() >= 5000 - IZ) throw new Error('Defter dolu. Eski kayıtları silin.'); const { s, sk, ...r } = e; d.kayit = [...d.kayit.filter(x => x !== e), { ...r, u: Math.max(Date.now(), e.u + 1) }]; izle(u, 'Geri aldı', e); degis(); return durum(); },
    copSil(id) { yon(); const e = d.kayit.find(x => x.id === id && !x.x && x.s); if (e) { d.kayit = [...d.kayit.filter(x => x !== e), mezar(e, Math.max(Date.now(), e.u + 1))]; degis(); } return durum(); },
    // Yedek: yalnızca kişinin görebildiği kayıtlar. Geri yüklerken duran kayıtlara dokunulmaz, eksik olanlar eklenir.
    yedek: () => { giris(); return gor().filter(r => !KALICI.includes(r.k)); },
    yukle(l) { const u = giris(); let n = 0; const m = new Map(d.kayit.map(r => [r.id, r])); let c = canli(); for (const h of Array.isArray(l) ? l : []) { const r = temiz(h); if (!r || r.x || r.s || KALICI.includes(r.k) || !u.admin && gizle(r)) continue; const e = m.get(r.id); if (e && !e.x && !e.s) continue; if (c >= 5000 - IZ) break; m.set(r.id, { ...r, u: Math.max(Date.now(), (e?.u || 0) + 1) }); n++; c++; }
      if (n) { d.kayit = [...m.values()]; izle(u, 'Ekledi', { k: 'yedek', ad: n + ' kayıt yedekten yüklendi' }); degis(); } return { ...durum(), n }; },
    sil(id, tasi) { const s = giris(), e = d.kayit.find(x => x.id === id && !x.x && !x.s); if (e && !s.admin && (gizle(e) || saklimi(e))) throw new Error('Kayıt bulunamadı.'); if (e?.k === 'iz') throw new Error('Geçmiş silinemez.'); if (e?.k === 'duzen' && !s.admin) throw new Error('Bu işlem için yetkiniz yok.'); if (e) { d.kayit = [...d.kayit.filter(x => x !== e), KALICI.includes(e.k) || receteSessiz(e) || tasi && ['kasa', 'isi'].includes(e.k) ? mezar(e, Math.max(Date.now(), e.u + 1)) : { ...e, u: Math.max(Date.now(), e.u + 1), s: Date.now(), sk: adi(s) }]; izle(s, 'Sildi', e); degis(); } return durum(); },
    async katil(k) { yon(); k = String(k || '').trim(); bulut.kodOku(k, 'BEGONYA2'); if (await bulut.surum(f, k) === null) throw new Error('Bu kodla kurulmuş bir bağlantı bulunamadı.'); await bagla(k); return durum(); },
    kodu() { yon(); return kod.get(); },
    async birak(sil) { await is; const k = kod.get(); if (sil && k) await bulut.sil(f, k); kod.set(''); d.v = 0; kirli = true; hata = ''; yazDisk(); return durum(); }
  };
}
module.exports = { create, birlestir, temiz, TUR };

return module.exports})();
m['./raporlar']=(()=>{const module={};
// Raporlar: dosyayı ve sayfaları yalnızca yönetici seçer; diğerleri yalnızca izin verilen sayfaları görür.
const excel = require('./excel'), sayfa = require('./sayfa'), bulut = require('./bulut');
// izin: { kullanıcı kimliği: [sayfa adları] }; '' grafik özetidir, '*' kaydı olmayan herkes içindir.
// disk: {read, write}  user: () => giriş yapan kişi  source(path): {key, at, read() -> Excel içeriği}
function create({ disk, user, source, gizli = () => false }) {
  const cfg = () => { let c = {}; try { c = disk.read() || {}; } catch {} const izin = {}, temiz = a => [...new Set(a.filter(x => typeof x === 'string'))].slice(0, 100);
    if (c.izin && typeof c.izin === 'object') { for (const [k, a] of Object.entries(c.izin)) if (Array.isArray(a)) izin[k] = temiz(a); } else if (c.all === true) izin['*'] = [''];
    return { path: typeof c.path === 'string' ? c.path : '', izin, duzenli: (Array.isArray(c.duzenli) ? c.duzenli : []).filter(x => x && typeof x.ad === 'string' && x.ad.trim() && x.gun >= 1 && x.gun <= 31).slice(0, 100).map(x => ({ ad: x.ad.trim().slice(0, 80), gun: Math.round(x.gun), v: Number.isFinite(x.v) && x.v > 0 ? x.v : 0 })), sahip: typeof c.sahip === 'string' ? c.sahip : '' }; };
  const admin = () => !!user()?.admin, need = ok => { if (!ok) throw new Error('Bu işlem için yetkiniz yok.'); };
  // Yöneticinin kendi listesi yoksa yalnızca grafikler açılır.
  const seen = c => { const u = user(); if (u && !u.admin && gizli()) return []; const l = u ? c.izin[u.id] || (u.admin ? [''] : !u.misafir && c.izin['*'] || []) : []; return u?.admin && !l.includes('#is') ? ['#is', ...l] : l; }, can = () => { const c = cfg(); return admin() || (!!c.path && seen(c).length > 0); };
  let last = null;
  async function scan(path) {
    const s = await source(path); if (last?.key === s.key) return;
    const get = await s.read(), n = { key: s.key, path, at: s.at, get, data: null, err: '' }; if (get.rapor !== undefined) n.data = get.rapor; else try { n.data = excel.report(get); } catch (e) { n.err = e.message; } n.is = get.isler !== undefined ? get.isler : { ...excel.isler(get) }; last = n;
  }
  async function fresh(c) {
    let e = null; try { await scan(c.path); } catch (x) { e = x; if (x.kesik) last = null; } const l = last?.path === c.path ? last : null; if (!e) return [l, ''];
    return [l, (e.code === 'ENOENT' ? 'Excel dosyası yerinde bulunamadı. Taşındıysa ya da adı değiştiyse yeniden seçilmesi gerekir.' : e.code ? 'Excel dosyasına şu an ulaşılamıyor, yeniden denenecek.' : e.message) + (l ? ' Gösterilen rakamlar son okunanlardır.' : '')];
  }
  async function get() {
    need(can()); const c = cfg(), graf = seen(c).includes(''), out = { admin: admin(), graf, name: c.path ? c.path.split(/[\\/]/).pop() : '', at: 0, data: null, warn: '', sheets: seen(c).filter(x => x && x !== '#is'), is: null, isv: seen(c).includes('#is') }; if (!c.path) return out;
    // Excel o an kaydediyorsa ya da dosyaya ulaşılamıyorsa son okunan rakamlar ekranda kalır.
    const [l, w] = await fresh(c); out.warn = w; if (l) { out.at = l.at; if (out.isv && l.is) out.is = { duzenli: c.duzenli, ...l.is }; if (graf) { out.data = l.data; if (!w && !l.data) out.warn = l.err; } } return out;
  }
  return {
    can, get,
    async setFile(path) { need(admin()); await scan(path); disk.write({ ...cfg(), path, sahip: user().id }); return get(); },
    // Telefona gidecek içerik: yöneticinin kendisi için seçtiği sayfalar.
    async paket() { const c = cfg(), [l, w] = await fresh(c); if (!l || w) return null; const adlar = c.izin[c.sahip] || ['']; return { key: l.key + JSON.stringify([adlar, c.duzenli]), yap: () => bulut.paketle(l.get, adlar, l.data, l.at, { ...l.is, duzenli: c.duzenli }) }; },
    // Kira, vergi gibi her ay aynı gün yinelenen ödemeler.
    async duzen(l) { need(admin()); disk.write({ ...cfg(), duzenli: l }); disk.write(cfg()); return get(); },
    birak() { need(admin()); last = null; disk.write({ ...cfg(), path: '' }); },
    async list() { need(admin()); const c = cfg(), [l, w] = await fresh(c); if (!l) throw new Error(w || 'Önce Raporlar sekmesinden Excel dosyasını seçin.'); return { izin: c.izin, ben: user().id, sheets: sayfa.list(l.get) }; },
    async choose(izin) { need(admin()); disk.write({ ...cfg(), sahip: user().id, izin: izin && typeof izin === 'object' ? izin : {} }); disk.write(cfg()); return get(); },
    async page(ad, ay) { const c = cfg(); need(ad && ad !== '#is' && can() && seen(c).includes(ad)); const [l, w] = await fresh(c); if (!l) throw new Error(w); return { ...sayfa.page(l.get, ad, ay), at: l.at }; }
  };
}
module.exports = { create };

return module.exports})();window.BegonyaExcel=m['./excel'];window.BegonyaBulut=m['./bulut'];window.BegonyaDefter=m['./defter'];window.BegonyaRaporlar=m['./raporlar']})();
