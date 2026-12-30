// Birlikte sayım: her cihazın okuması ayrı izlenir, birleştirme sırası sonucu değiştirmez.
// Karekodlu kutu kimliğiyle bir kez sayılır. Adetli üründe her cihaz yalnızca kendi payını yazar, paylar toplanır.
const OrtakSayim = (() => {
  const AY = /^(20\d\d-(0[1-9]|1[0-2]))?$/, KOD = b => typeof b === 'string' && b.length > 3 && b.length < 201 && !/[\u0000-\u0008\u000a-\u001c\u001e-\u001f]/.test(b) && !['__proto__', 'constructor', 'prototype'].includes(b), metin = (s, n) => typeof s === 'string' ? s.slice(0, n) : '', nesne = x => x && typeof x === 'object' && !Array.isArray(x) ? x : {};
  const ALAN = ['ust', 'ad', 'no', 'parcali', 'basla', 'bitti', 'silindi'], bos = () => ({ k: {}, n: {}, kim: {}, m: {}, mu: 0 }), meta = s => ({ ust: s.ust || '', ad: s.ad, no: s.no || 0, parcali: !!s.parcali, basla: s.basla, bitti: s.bitti || 0, silindi: s.silindi || 0 });
  const ham = h => Object.values(h || {}).reduce((a, q) => a + q[0], 0);
  function gorunum(o) {
    const say = {}, al = b => say[b] ||= { k: [], n: {}, u: 0 };
    for (const [id, [b, t, u, x]] of Object.entries(o.k).sort((a, b) => a[1][2] - b[1][2] || (a[0] < b[0] ? -1 : 1))) if (!x) { const y = al(b); y.k.push([id, t]); y.u = Math.max(y.u, u); }
    for (const [b, m] of Object.entries(o.n)) for (const [t, h] of Object.entries(m)) { const n = ham(h); if (n > 0) { const y = al(b); y.n[t] = n; y.u = Math.max(y.u, ...Object.values(h).map(q => q[1])); } }
    return say;
  }
  // Ekranda yapılan değişikliği ize çevirir. Değişiklik varsa true.
  function yakala(s, cihaz, adi, t = Date.now()) {
    const o = s.o ||= bos(), e = gorunum(o); let d = false, m = meta(s);
    for (const b of new Set([...Object.keys(s.say || {}), ...Object.keys(e)])) {
      const y = s.say[b] || { k: [], n: {} }, z = e[b] || { k: [], n: {} }, yk = new Map(y.k), zk = new Set(z.k.map(q => q[0]));
      for (const [id, skt] of yk) if (!zk.has(id)) { const v = o.k[id]; if (v && !v[3]) continue; o.k[id] = [b, skt || '', Math.max(t, (v?.[2] || 0) + 1), 0]; d = true; }
      for (const id of zk) if (!yk.has(id)) { const v = o.k[id]; o.k[id] = [v[0], v[1], Math.max(t, v[2] + 1), 1]; d = true; }
      for (const a of new Set([...Object.keys(y.n), ...Object.keys(z.n)])) { const yeni = y.n[a] || 0; if (yeni === (z.n[a] || 0)) continue; const h = (o.n[b] ||= {})[a] ||= {}, c = h[cihaz] || [0, 0]; h[cihaz] = [c[0] + yeni - ham(h), Math.max(t, c[1] + 1)]; d = true; }
    }
    if (d && adi) o.kim[cihaz] = adi;
    if (JSON.stringify(m) !== JSON.stringify(o.m)) { o.m = m; o.mu = Math.max(t, o.mu + 1); d = true; }
    return d;
  }
  const buyuk = (a, b, i) => !a || b[i] > a[i] || b[i] === a[i] && JSON.stringify(b) > JSON.stringify(a);
  function birlestir(a, b) {
    const o = { k: { ...a.k }, n: {}, kim: { ...a.kim }, m: a.m, mu: a.mu };
    for (const [id, v] of Object.entries(b.k)) if (buyuk(o.k[id], v, 2)) o.k[id] = v;
    for (const x of [a.n, b.n]) for (const [k, m] of Object.entries(x)) for (const [t, h] of Object.entries(m)) { const y = (o.n[k] ||= {})[t] ||= {}; for (const [c, v] of Object.entries(h)) if (buyuk(y[c], v, 1)) y[c] = v; }
    for (const [c, v] of Object.entries(b.kim)) if (!o.kim[c] || v > o.kim[c]) o.kim[c] = v;
    if (b.mu > a.mu || b.mu === a.mu && JSON.stringify(b.m) > JSON.stringify(a.m)) { o.m = b.m; o.mu = b.mu; } return o;
  }
  // Dışarıdan gelen paket denetlenir.
  function temiz(p) {
    const o = bos(), z = Date.now() + 864e5, sayi = (n, a = 0, b = z) => Number.isInteger(n) && n >= a && n <= b; p = nesne(p);
    for (const [id, v] of Object.entries(nesne(p.k))) if (KOD(id) && Array.isArray(v) && KOD(v[0]) && AY.test(v[1]) && sayi(v[2])) o.k[id] = [v[0], v[1], v[2], v[3] ? 1 : 0];
    for (const [b, m] of Object.entries(nesne(p.n))) if (KOD(b)) for (const [t, h] of Object.entries(nesne(m))) if (AY.test(t)) for (const [c, v] of Object.entries(nesne(h))) if (/^[\w-]{8,64}$/.test(c) && Array.isArray(v) && sayi(v[0], -1e6, 1e6) && sayi(v[1])) ((o.n[b] ||= {})[t] ||= {})[c] = [v[0], v[1]];
    for (const [c, v] of Object.entries(nesne(p.kim))) if (/^[\w-]{8,64}$/.test(c)) o.kim[c] = metin(v, 80);
    const m = nesne(p.m); o.m = { ust: /^[\w-]{8,64}$/.test(m.ust) ? m.ust : '', ad: metin(m.ad, 60) || 'Sayım', no: sayi(m.no, 0, 1e4) ? m.no : 0, parcali: !!m.parcali, basla: sayi(m.basla) ? m.basla : Date.now(), bitti: sayi(m.bitti) ? m.bitti : 0, silindi: sayi(m.silindi) ? m.silindi : 0 }; o.mu = sayi(p.mu) ? p.mu : 0; return o;
  }
  // İzi ekrandaki kayda yazar.
  function uygula(s, o) { s.o = o; for (const a of ALAN) { const v = o.m[a]; if (a === 'ust') { if (v) s.ust = v; } else s[a] = v; } s.say = gorunum(o); s.kim = [...new Set(Object.values(o.kim).filter(Boolean))].join(', '); return s; }
  return { bos, yakala, birlestir, temiz, uygula, gorunum };
})();
if (typeof module !== 'undefined') module.exports = OrtakSayim;
