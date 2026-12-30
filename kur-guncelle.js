// GitHub'da düzenli çalışır: banka ve Merkez Bankası kurlarını telefonların okuyacağı kur.json dosyasına yazar. Alınamayan kaynağın eski kopyası kalır.
const fs = require('fs'), k = require('./app/kur.js');
const al = (u, f) => fetch(u, { signal: AbortSignal.timeout(25000) }).then(r => { if (!r.ok) throw new Error('yanıt ' + r.status); return r.text(); }).then(f).catch(e => { console.warn(u.slice(0, 40), e.message, e.cause?.code || ''); return null; });
(async () => {
  const [b, t, eski] = await Promise.all([al(k.BANKA, k.banka), al(k.TCMB, k.tcmb), fetch(k.VERI).then(r => r.ok ? r.json() : {}).catch(() => ({}))]);
  if (!b && !t) throw new Error('Hiçbir kur alınamadı.');
  fs.writeFileSync(process.argv[2], JSON.stringify({ b: b || eski.b || null, t: t || eski.t || null })); console.log('Banka:', b ? new Date(b.zaman).toISOString() : 'yok', 'Merkez Bankası:', t?.gun || 'yok');
})().catch(e => { console.error(e.message); process.exit(1); });
