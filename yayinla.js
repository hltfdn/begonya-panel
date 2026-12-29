// Küçük güncelleme paketi: node yayinla.js "Yenilik 1" "Yenilik 2"  (önce package.json sürümünü artırın)
const fs = require('fs'), os = require('os'), path = require('path'), crypto = require('crypto');
(async () => {
  const asar = await import('@electron/asar'), pkg = require('./package.json'), out = process.env.CIKTI || path.join(__dirname, 'guncelleme');
  const t = fs.mkdtempSync(path.join(os.tmpdir(), 'bgn-')); fs.cpSync(path.join(__dirname, 'app'), path.join(t, 'app'), { recursive: true });
  fs.writeFileSync(path.join(t, 'package.json'), JSON.stringify({ name: pkg.name, version: pkg.version, main: pkg.main, guncelleme: pkg.guncelleme }));
  fs.mkdirSync(out, { recursive: true }); for (const f of fs.readdirSync(out)) if (/^app-.*\.asar$/.test(f)) fs.rmSync(path.join(out, f));
  const f = path.join(out, `app-${pkg.version}.asar`); await asar.createPackage(t, f); fs.rmSync(t, { recursive: true });
  const sha256 = crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
  fs.writeFileSync(path.join(out, 'surum.json'), JSON.stringify({ version: pkg.version, sha256, motor: Number(pkg.devDependencies.electron.replace(/\D*(\d+).*/, '$1')), notlar: process.argv.slice(2) }, null, 2));
  console.log(pkg.version, sha256, fs.statSync(f).size);
})();
