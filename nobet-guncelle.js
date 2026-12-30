// GitHub Actions her gün çalıştırır; sonucu "veri" dalına yazar (telefon sürümü buradan okur).
const fs = require('fs'), n = require('./app/nobet.js');
n.collect(fetch, true).then(d => { if (!d.gunler[n.today()].length) throw new Error('Bugünün listesi boş.'); fs.writeFileSync(process.argv[2], JSON.stringify(d, null, 1)); for (const [g, l] of Object.entries(d.gunler)) console.log(g, l.map(e => e.ilce + ': ' + e.ad).join(' | ')); }).catch(e => { console.error(e); process.exit(1); });
