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
