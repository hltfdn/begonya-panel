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
