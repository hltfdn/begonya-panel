// Güncelleme: GitHub'daki surum.json okunur, paket indirilir, SHA-256 özeti doğrulanır, yeniden açılışta kullanılır.
const { app, net } = require('electron');
const fs = require('original-fs'), path = require('path'), crypto = require('crypto');
const pkg = require('../package.json');
const base = () => (!app.isPackaged && process.env.BEGONYA_GUNCELLEME) || pkg.guncelleme || '';
const dir = () => path.join(app.getPath('userData'), 'guncelleme'), rec = () => path.join(dir(), 'durum.json');
const VER = /^\d{1,4}\.\d{1,4}\.\d{1,4}$/, sha = b => crypto.createHash('sha256').update(b).digest('hex');
const newer = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i]; return false; };
const get = () => { try { return JSON.parse(fs.readFileSync(rec(), 'utf8')) || {}; } catch { return {}; } };
const put = d => { fs.mkdirSync(dir(), { recursive: true }); fs.writeFileSync(rec() + '.tmp', JSON.stringify(d)); fs.renameSync(rec() + '.tmp', rec()); };
const file = v => path.join(dir(), `app-${v}.asar`);

function choose() {
  const d = get(), a = d.aktif; if (!a) return null;
  const drop = bad => { put({ atla: bad ? a.version : d.atla }); fs.rmSync(file(a.version), { force: true }); return null; };
  if (!VER.test(a.version)) { put({}); return null; }
  if (!newer(a.version, pkg.version)) return drop(false);
  if (!fs.existsSync(file(a.version)) || sha(fs.readFileSync(file(a.version))) !== a.sha256) return drop(false);
  if ((d.deneme || 0) >= 2) return drop(true);
  put({ ...d, deneme: (d.deneme || 0) + 1 });
  return path.join(file(a.version), 'app', 'main.js');
}
// Arayüz sorunsuz açılınca çağrılır.
const healthy = () => { const d = get(); if (d.deneme) put({ ...d, deneme: 0 }); };

async function fetchBuf(name, max) {
  const u = base() + name; if (app.isPackaged && !u.startsWith('https://')) throw new Error('Güncelleme adresi ayarlı değil.');
  const r = await net.fetch(u, { cache: 'no-store', signal: AbortSignal.timeout(max > 1e6 ? 300000 : 20000) });
  if (!r.ok) throw new Error('Güncelleme sunucusu yanıt vermedi (' + r.status + ').');
  const b = Buffer.from(await r.arrayBuffer()); if (b.length > max) throw new Error('Güncelleme dosyası beklenenden büyük.'); return b;
}
async function check() {
  const m = JSON.parse((await fetchBuf('surum.json', 1e5)).toString('utf8'));
  if (!VER.test(m.version) || !/^[0-9a-f]{64}$/.test(m.sha256)) throw new Error('Güncelleme bilgisi geçersiz.');
  if (!newer(m.version, pkg.version) || get().atla === m.version) return null;
  const notes = (Array.isArray(m.notlar) ? m.notlar : []).slice(0, 20).map(n => String(n).slice(0, 200));
  return { version: m.version, sha256: m.sha256, notes, ready: get().aktif?.version === m.version, full: Number(process.versions.electron.split('.')[0]) < Number(m.motor || 0) };
}
async function install() {
  const m = await check(); if (!m) throw new Error('Yeni sürüm bulunamadı.'); if (m.ready) return m.version; if (m.full) throw new Error('Bu sürüm için kurulum dosyasını yeniden kurmanız gerekir.');
  const b = await fetchBuf(`app-${m.version}.asar`, 1e8);
  if (sha(b) !== m.sha256) throw new Error('İndirilen dosya doğrulanamadı. Biraz sonra yeniden deneyin.');
  fs.mkdirSync(dir(), { recursive: true }); fs.writeFileSync(file(m.version), b);
  put({ aktif: { version: m.version, sha256: m.sha256 }, deneme: 0 }); return m.version;
}
module.exports = { choose, healthy, check, install, version: pkg.version };
