// app/ klasöründen telefon sürümünü (docs/) üretir: node telefon.js
const fs = require('fs'), path = require('path'), { version } = require('./package.json');
const a = f => fs.readFileSync(path.join('app', f), 'utf8'), t = f => fs.readFileSync(path.join('telefon', f), 'utf8');
fs.rmSync('docs', { recursive: true, force: true }); fs.mkdirSync('docs/bg', { recursive: true });
for (const f of ['qrcode.js', 'ui.js', 'rapor.js', 'defterler.js', 'araclar.js', 'imsakiye.js', 'aylik.js', 'osayim.js', 'sayim.js', 'mesaj.js', 'kilavuz.js', 'oneri.js', 'kapi.js', 'recete-kap.js', 'kurlar.js', 'zxing.js', 'zxing.wasm', 'pdf.min.js', 'pdf.worker.min.js', 'lisanslar.txt', 'style.css', 'logo.png']) fs.copyFileSync('app/' + f, 'docs/' + f);
for (const f of fs.readdirSync('app/bg')) fs.copyFileSync('app/bg/' + f, 'docs/bg/' + f);
for (const k of ['afis', 'yazi', 'recete']) fs.cpSync('app/' + k, 'docs/' + k, { recursive: true });
for (const f of ['web.js', 'jsqr.js', 'telefon.css', 'simge-180.png', 'simge-512.png']) fs.copyFileSync('telefon/' + f, 'docs/' + f);
// Reçete bölümü kendi adresinden açılmaz; yalnız panelin içinde, girişten sonra çalışır.
fs.writeFileSync('docs/recete/ortak.js', "if (window.parent === window) { location.replace('../'); throw new Error('Panelden açın.'); }\n" + a('recete/ortak.js'));
fs.writeFileSync('docs/store.js', `window.BEGONYA_SURUM=${JSON.stringify(version)};window.BegonyaStore=(()=>{const abs=p=>/^([a-z]:[\\\\/]|\\\\\\\\)/i.test(p);const require=n=>({fs:{},path:{win32:{isAbsolute:abs},isAbsolute:p=>p.startsWith('/')},crypto:self.crypto})[n],module={};\n${a('store.js')}\nreturn module.exports})();\n`);
fs.writeFileSync('docs/auth.js', `window.BegonyaAuth=(()=>{const module={};\n${a('auth.js')}\nreturn module.exports})();\n`);
fs.writeFileSync('docs/nobet.js', `window.BegonyaNobet=(()=>{const module={};\n${a('nobet.js')}\nreturn module.exports})();\n`);
fs.writeFileSync('docs/kur.js', `window.BegonyaKur=(()=>{const module={};\n${a('kur.js')}\nreturn module.exports})();\n`);
fs.writeFileSync('docs/excel.js', `(()=>{const m={};const require=n=>m[n];${['excel', 'sayfa', 'bulut', 'defter', 'raporlar'].map(n => `m['./${n}']=(()=>{const module={};\n${a(n + '.js')}\nreturn module.exports})();`).join('\n')}window.BegonyaExcel=m['./excel'];window.BegonyaBulut=m['./bulut'];window.BegonyaDefter=m['./defter'];window.BegonyaRaporlar=m['./raporlar']})();\n`);
const sub = (s, x, y) => { if (s.split(x).length !== 2) throw Error('Bulunamadı: ' + x); return s.replace(x, () => y); };
let h = a('index.html');
h = sub(h, "img-src 'self' file: data: blob:; connect-src 'self' file:; worker-src 'self' file: blob:;", "img-src 'self' data: blob:; connect-src 'self' https://raw.githubusercontent.com https://finans.truncgil.com https://*.firebaseio.com https://*.firebasedatabase.app; manifest-src 'self'; worker-src 'self';");
h = sub(h, '<link rel="stylesheet" href="style.css">', '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Begonya"><meta name="apple-mobile-web-app-status-bar-style" content="default"><meta name="theme-color" content="#fdf3ec"><link rel="manifest" href="manifest.json"><link rel="icon" href="simge-180.png"><link rel="apple-touch-icon" href="simge-180.png"><link rel="stylesheet" href="style.css"><link rel="stylesheet" href="telefon.css">');
h = sub(h, 'Ara (Ctrl+F)', 'Ara');
h = sub(h, '<script src="qrcode.js"></script><script src="rapor.js">', '<div id="kur" class="kur" hidden><p><b>Önce ana ekrana ekleyin.</b><br>Safari’de Paylaş simgesi, sonra Ana Ekrana Ekle.</p><button>Tamam</button></div><script src="store.js"></script><script src="auth.js"></script><script src="nobet.js"></script><script src="kur.js"></script><script src="excel.js"></script><script src="web.js"></script><script src="qrcode.js"></script><script src="rapor.js">');
fs.writeFileSync('docs/index.html', h);
fs.writeFileSync('docs/manifest.json', JSON.stringify({ name: 'Begonya Eczanesi', short_name: 'Begonya', lang: 'tr', start_url: './', scope: './', display: 'standalone', background_color: '#fdf3ec', theme_color: '#fdf3ec', icons: [180, 512].map(n => ({ src: `simge-${n}.png`, sizes: `${n}x${n}`, type: 'image/png' })) }, null, 2));
fs.writeFileSync('docs/.nojekyll', ''); fs.writeFileSync('docs/surum.json', JSON.stringify({ version }));
const files = ['./', ...fs.readdirSync('docs').filter(f => f !== '.nojekyll' && f !== 'bg' && f !== 'afis' && f !== 'yazi' && f !== 'recete' && !/^pdf\.|^lisans/.test(f)), ...fs.readdirSync('docs/bg').map(f => 'bg/' + f), ...fs.readdirSync('docs/afis').filter(f => /-k\.jpg$/.test(f)).map(f => 'afis/' + f), ...fs.readdirSync('docs/yazi').map(f => 'yazi/' + f), ...fs.readdirSync('docs/recete').map(f => 'recete/' + f)];
fs.writeFileSync('docs/sw.js', t('sw.js').replace('SURUM', version).replace('DOSYALAR', JSON.stringify(files)));
console.log('docs/ hazır', version);
