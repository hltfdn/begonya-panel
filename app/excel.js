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
module.exports = { load, from, report, text, attr, runs, col };
