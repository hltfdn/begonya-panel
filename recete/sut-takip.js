// Tebliğ değişmiş mi? node recete/sut-takip.js  (pdftotext gerekir). Sonuç: 0 aynı, 2 değişmiş, 1 bakılamadı.
// --kaydet: kurallar yeni metne göre güncellendikten sonra parmak izini yeniler.
// Takip edilen: Mevzuat'taki ana metin. EK listeleri orada yok; metindeki son Resmî Gazete tarihi yenilenince onlara elle bakılmalı.
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process'), ozet = require('crypto');
const ADRES = 'https://www.mevzuat.gov.tr/MevzuatMetin/yonetmelik/9.5.17229.pdf', IZ = path.join(__dirname, 'sut-iz.json');
const izle = yazi => {
  const m = {}; let ad = null;
  for (const s of yazi.split('\n')) { const b = s.match(/^\s*(4\.[12](?:\.(?:\d{1,2}|[A-ZÇĞİÖŞÜ]))*(?:-\d{1,2})?)(?:\.\d{1,2})?\s*\.?\s*[-–(]/); if (b) ad = b[1]; else if (/^\s*4\.3\s*[-–]/.test(s)) ad = null; if (ad && !/^\s*\d{1,3}\s*$/.test(s)) m[ad] = (m[ad] || '') + s; }
  const tarih = [...yazi.matchAll(/RG\s*-\s*(\d{1,2})\/(\d{1,2})\/(\d{4})/g)].map(x => `${x[3]}-${x[2].padStart(2, '0')}-${x[1].padStart(2, '0')}`).sort().at(-1);
  return { son: tarih, madde: Object.fromEntries(Object.entries(m).map(([k, v]) => [k, ozet.createHash('sha256').update(v.replace(/[\s\f]+/g, '')).digest('hex').slice(0, 16)])) };
};
const fark = (a, b) => [...new Set([...Object.keys(a.madde), ...Object.keys(b.madde)])].filter(k => a.madde[k] !== b.madde[k]);
if (require.main === module) (async () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'sut-')), f = path.join(d, 's.pdf');
  try {
    const c = process.argv.find(x => x.endsWith('.pdf')); if (c) fs.copyFileSync(c, f); else execFileSync('curl', ['-sfL', '-m', '90', '--retry', '2', '-A', 'Mozilla/5.0', ADRES, '-o', f]);
    const yeni = izle(execFileSync('pdftotext', ['-layout', f, '-'], { maxBuffer: 5e7 }).toString()), n = Object.keys(yeni.madde).length;
    if (n < 100 || !yeni.son) throw Error('Metin tanınmadı, ' + n + ' madde bulundu. Sayfanın biçimi değişmiş olabilir.');
    if (process.argv.includes('--kaydet')) { fs.writeFileSync(IZ, JSON.stringify(yeni, null, 1) + '\n'); return console.log('Kaydedildi: ' + n + ' madde, son değişiklik ' + yeni.son); }
    const eski = JSON.parse(fs.readFileSync(IZ)), l = fark(eski, yeni);
    if (!l.length && eski.son === yeni.son) return console.log('Değişiklik yok. ' + n + ' madde, son değişiklik ' + yeni.son);
    console.log('DEĞİŞMİŞ. Son Resmî Gazete: ' + eski.son + ' -> ' + yeni.son + '\nMaddeler: ' + (l.join(', ') || 'ana metinde yok, EK listelerine bakın')); process.exitCode = 2;
  } catch (e) { console.error('BAKILAMADI: ' + e.message.split('\n')[0]); process.exitCode = 1; } finally { fs.rmSync(d, { recursive: true, force: true }); }
})();
module.exports = { izle, fark };
