// Ara dosyadan ilac-liste.js üretir: node ilac-yap.js ara.json
const fs = require('fs'), path = require('path'), K = require('../app/recete/kurallar'), v = JSON.parse(fs.readFileSync(process.argv[2]));
const tr = K.tr, taniyor = e => !!K.bul(K.hazirla({}, { etken: e }));
const duz = e => tr(e).replace(/\[[^\]]*\]/g, ' ').replace(/\([^()]*\)/g, ' ').replace(/[()]/g, ' ').replace(/(\d),(\d)/g, '$1.$2').split(/\s*(?:[,;+&/]| ve | and )\s*/).map(x => x.replace(/\s+/g, ' ').trim()).filter(Boolean);
const tek = e => { const l = [...new Set(duz(e))]; return l.length > 6 ? l.slice(0, 6).join(' + ') + ' + diğer' : l.join(' + '); };
// İngilizce yazılmış tek etken maddeyi aynı ATC kodundaki Türkçe karşılığına çevir. Yalnız yazılışı da benziyorsa.
const benzer = (a, b) => { const s = x => tr(x).split(' ')[0].replace(/ph/g, 'f').replace(/th/g, 't').replace(/c(?=[eiy])/g, 's').replace(/[cq]/g, 'k').replace(/x/g, 'ks').replace(/y/g, 'i').replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/[ae]$/, '').replace(/(.)\1/g, '$1'); return s(a) === s(b); };
const atc = new Map(); for (const [, e, a] of Object.values(v.R)) { const q = tek(e); if (a.length >= 7 && q && !q.includes('+') && taniyor(q)) { const m = atc.get(a.slice(0, 7)) || atc.set(a.slice(0, 7), new Map()).get(a.slice(0, 7)); m.set(q, (m.get(q) || 0) + 1); } }
const cevir = (e, a) => { if (!e || e.includes('+') || / with |combin|excl/.test(e) || taniyor(e)) return e; return [...(atc.get((a || '').slice(0, 7)) || [])].sort((x, y) => y[1] - x[1]).find(([q]) => benzer(q, e))?.[0] || e; };
// Kutudaki adet: yalnız tablet ve kapsülde, adların hepsi aynı sayıyı veriyorsa
const KATI = /tablet|\btb\b|\bftb\b|tab\b|kaps|\bkap\b|draje/, DEGIL = /enj|flakon|şurup|surup|süsp|susp|damla|krem|ampul|inhal|saşe|sase|efervesan.*toz|paket/;
const adet = a => { a = tr(a); if (!KATI.test(a) || DEGIL.test(a)) return null; const s = new Set(); for (const m of a.matchAll(/(?<![\d.,x/+]\s?)\b(\d{1,3})\s*(?:adet|(?:(?:film|enterik|kapli|kap|uzatilmis|uzatilmiş|salimli|sert|yumuşak|yumusak|çiğneme|cigneme|efervesan|ağizda|agizda|dağilan|dagilan|mikropellet|kontrollu|kontrollü|gecikmeli|degistirilmis|değiştirilmiş|divitab)\s+)*(?:tablet|tb|ftb|kaps[uü]l|kap|draje|tab)\b)/g)) s.add(+m[1]); return s.size === 1 && [...s][0] >= 4 ? [...s][0] : s.size ? 0 : null; };
const RENK = { kirmizi: 'K', yeşil: 'Y', turuncu: 'T', mor: 'M' }, renk = s => { const k = tr(s || ''); if (!k) return ''; for (const [a, b] of Object.entries(RENK)) if (k.includes(a)) return b; return k === 'normal' ? '' : 'D'; };
const YENI = '2026-06-01', E = [], ek = new Map(), satir = [], say = {}; const no = e => { if (!ek.has(e)) { ek.set(e, E.length); E.push(e); } return ek.get(e); };
for (const b of new Set([...Object.keys(v.E), ...Object.keys(v.S).filter(k => v.S[k][4] === 'A')])) {
  const r = v.R[b], s = v.S[b], g = v.E[b], ad = (g?.[0] || s?.[0] || r?.[0]).replace(/[|]/g, ' '), e = cevir(tek(r?.[1] || s?.[2] || ''), r?.[2] || s?.[1]);
  const l = [g?.[0], s?.[0], r?.[0]].filter(Boolean).map(adet).filter(x => x !== null), n = l.length && l.every(x => x && x === l[0]) ? l[0] : '';
  let d = '-'; if (g) { const [, gir, ak, ps, , yeni] = g; d = ps && ps > ak ? 'P' + ps : yeni ? 'E' + gir : 'A' + ([gir, ak].filter(x => x >= YENI).sort().at(-1) || ''); }
  say[d[0]] = (say[d[0]] || 0) + 1; satir.push([b, ad, e ? no(e) : '', n, renk(s?.[3]), d, (g?.[4] || []).join(' ')].join('|').replace(/\|+$/, ''));
}
satir.sort((a, b) => a.split('|')[1].localeCompare(b.split('|')[1], 'tr'));
fs.writeFileSync(path.join(__dirname, '../app/recete/ilac-liste.js'), '// Kendiliğinden üretildi, elle değiştirmeyin: ilac-yap.js. Kaynak: SGK EK-4/A, TİTCK ruhsatlı ürünler ve e-reçete listesi.\nconst IlacVeri = ' + JSON.stringify({ gun: v.gun, etken: E, satir: satir.join('\n') }) + ';\nif (typeof module !== \'undefined\') module.exports = IlacVeri;\n');
const et = satir.map(x => x.split('|')); console.log(satir.length, 'ilaç,', E.length, 'etken madde, durum', say, 'adet bilinen', et.filter(x => x[3]).length, 'kuralı olan', et.filter(x => x[2] && taniyor(E[x[2]])).length);
