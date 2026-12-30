window.BegonyaAuth=(()=>{const module={};
// Kullanıcı girişi. Şifre saklanmaz; ad ve şifrenin tuzlu PBKDF2 özeti saklanır. Masaüstü ve telefon aynı kodu kullanır.
const ITER = 600000, MIN = 4, INITIAL = [{"id":"ilk-1","name":"","role":"admin","salt":"1ae3a332690800d052e3c71a22692d75","hash":"53c17d866be91a30788ac3ddaf09766c6ca95c536020b534749cf355e12e9ff5","initial":true},{"id":"ilk-2","name":"","role":"user","salt":"975d1a7b4e44a3dc10a98dbcefe64c46","hash":"3393681d631b3dad758afe079a183a91c08f2bac21d2e4cd03393005ee4f0662","initial":true}];
// Bilinen ad soyadlar, kullanıcı adından türetilen anahtarla şifreli durur; açık yazılmaz.
const NAMES = [{"s":"4a7e886d6737b82dd883c8618822b4e8","iv":"30aaedcbb17b87a2a1a5ec6b","d":"d6c71525c832d74f0eca8a596d44afdc24ff609548f1d6e14ee2de5df616752589c051a9"}];
const fold = s => String(s || '').trim().toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i').slice(0, 60);
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const salt = () => hex(globalThis.crypto.getRandomValues(new Uint8Array(16)));
async function derive(name, pass, s) {
  const e = new TextEncoder(), k = await globalThis.crypto.subtle.importKey('raw', e.encode(fold(name) + '\0' + pass), 'PBKDF2', false, ['deriveBits']);
  return hex(await globalThis.crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: e.encode(s), iterations: ITER }, k, 256));
}
const unhex = h => new Uint8Array(h.match(/../g).map(x => parseInt(x, 16)));
async function nameKey(name, s) {
  const e = new TextEncoder(), k = await globalThis.crypto.subtle.importKey('raw', e.encode('ad\0' + fold(name)), 'PBKDF2', false, ['deriveKey']);
  return globalThis.crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: e.encode(s), iterations: ITER }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function seal(name, full) { const s = salt(), iv = salt().slice(0, 24); return { s, iv, d: hex(await globalThis.crypto.subtle.encrypt({ name: 'AES-GCM', iv: unhex(iv) }, await nameKey(name, s), new TextEncoder().encode(full))) }; }
async function known(name) { for (const n of NAMES) try { return new TextDecoder().decode(await globalThis.crypto.subtle.decrypt({ name: 'AES-GCM', iv: unhex(n.iv) }, await nameKey(name, n.s), unhex(n.d))); } catch {} return ''; }
// Yönetici, kullanıcıların şifresini görebilir. Şifre açık yazılmaz: yalnızca yöneticinin kendi şifresiyle açılan bir anahtarla şifrelenir.
const RSA = { name: 'RSA-OAEP', hash: 'SHA-256' }, hexMi = (v, a, b) => typeof v === 'string' && v.length >= a && v.length <= b && /^([0-9a-f]{2})+$/.test(v);
async function kilitKey(name, pass, s) {
  const e = new TextEncoder(), k = await globalThis.crypto.subtle.importKey('raw', e.encode('kilit\0' + fold(name) + '\0' + pass), 'PBKDF2', false, ['deriveKey']);
  return globalThis.crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: e.encode(s), iterations: ITER }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function kilitSar(name, pass, ham) { const s = salt(), iv = salt().slice(0, 24); return { s, iv, d: hex(await globalThis.crypto.subtle.encrypt({ name: 'AES-GCM', iv: unhex(iv) }, await kilitKey(name, pass, s), ham)), u: Date.now() }; }
const okKilit = k => k && /^[\w-]{8,64}$/.test(k.id) && hexMi(k.pub, 200, 2000) && hexMi(k.d, 200, 8000) && hexMi(k.s, 32, 32) && hexMi(k.iv, 24, 24) && Number.isFinite(k.u);
const okG = g => g && typeof g === 'object' && !Array.isArray(g) && Object.keys(g).length <= 5 && Object.entries(g).every(([i, v]) => /^[\w-]{8,64}$/.test(i) && hexMi(v, 200, 1100)) ? g : null;
const tidy = v => String(v || '').replace(/\s+/g, ' ').trim().slice(0, 80);
const okRec = u => u && typeof u.id === 'string' && ['admin', 'user'].includes(u.role) && /^[0-9a-f]{64}$/.test(u.hash) && typeof u.salt === 'string';
// disk: { read() -> nesne|null, write(nesne) }
function create(disk) {
  let d = null, me = null, busy = false;
  try { d = disk.read(); } catch {}
  if (!d || !Array.isArray(d.users) || !d.users.every(okRec) || !d.users.some(u => u.role === 'admin')) d = { users: INITIAL.map(u => ({ ...u })), fail: 0, until: 0, last: '' };
  // u: şifrenin, uf: ad soyadın son değiştirildiği an. İlk şifresi duran hesapta u sıfırdır ve başka cihaza gönderilmez.
  d.kilit = Array.isArray(d.kilit) ? d.kilit.filter(okKilit) : []; const ozel = new Map();
  // Yönetici girince anahtar açılır, yoksa üretilir; çıkınca bellekten silinir.
  async function kilitAc(name, pass) {
    const c = globalThis.crypto.subtle; ozel.clear();
    for (const k of d.kilit) try { const ham = await c.decrypt({ name: 'AES-GCM', iv: unhex(k.iv) }, await kilitKey(name, pass, k.s), unhex(k.d)); ozel.set(k.id, { ham, key: await c.importKey('pkcs8', ham, RSA, false, ['decrypt']) }); } catch {}
    if (ozel.size) return; const p = await c.generateKey({ ...RSA, modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]) }, true, ['encrypt', 'decrypt']), ham = await c.exportKey('pkcs8', p.privateKey), id = globalThis.crypto.randomUUID();
    d.kilit = [...d.kilit, { id, pub: hex(await c.exportKey('spki', p.publicKey)), ...await kilitSar(name, pass, ham) }].slice(-5); ozel.set(id, { ham, key: p.privateKey });
  }
  async function muhurle(pass) { const g = {}, c = globalThis.crypto.subtle; for (const k of d.kilit) try { g[k.id] = hex(await c.encrypt(RSA, await c.importKey('spki', unhex(k.pub), RSA, false, ['encrypt']), new TextEncoder().encode(pass))); } catch {} return Object.keys(g).length ? g : null; }
  d.sil = Array.isArray(d.sil) ? d.sil : []; for (const u of d.users) { if (!Number.isFinite(u.u)) u.u = INITIAL.some(i => i.salt === u.salt) ? 0 : 1; if (!Number.isFinite(u.uf)) u.uf = 0; }
  const an = u => Math.max(Date.now(), (u?.u || 0) + 1), cikar = (u, z) => { d.users = d.users.filter(x => x !== u); d.sil = [...d.sil.filter(x => x.id !== u.id), { id: u.id, u: z }].slice(-200); if (d.last === u.name) d.last = ''; };
  const aktar = () => JSON.stringify([d.users.filter(u => u.u && u.name).map(u => ({ id: u.id, name: u.name, full: u.full || '', role: u.role, salt: u.salt, hash: u.hash, initial: !!u.initial, u: u.u, uf: u.uf, ...(okG(u.g) ? { g: u.g } : {}) })), d.sil, d.kilit].map(l => [...l].sort((a, b) => a.id < b.id ? -1 : 1)));
  const u0 = u => typeof u.full !== 'string';
  const save = () => disk.write(d), self = () => d.users.find(u => u.id === me);
  const admin = () => { if (self()?.role !== 'admin') throw new Error('Bu işlem için yetkiniz yok.'); };
  const good = p => { if (typeof p !== 'string' || p.length < MIN || p.length > 100) throw new Error('Şifre en az ' + MIN + ' karakter olmalı.'); };
  const view = () => { const u = self(); return u ? { id: u.id, name: u.name, full: u.full || '', admin: u.role === 'admin', initial: !!u.initial } : null; };
  return {
    active: () => !!self(), view, adlar: () => d.users.filter(u => u.role === 'user' && u.name).map(u => u.name), last: () => d.last || '',
    async login(name, pass) {
      if (busy) throw new Error('Lütfen bekleyin.');
      const w = Math.ceil((d.until - Date.now()) / 1000); if (w > 0) throw new Error('Çok fazla hatalı deneme. ' + w + ' saniye sonra yeniden deneyin.');
      busy = true;
      try {
        const n = fold(name), named = d.users.filter(u => u.name && fold(u.name) === n), list = named.length ? named : d.users.filter(u => !u.name); let hit = null;
        for (const u of list) if (await derive(name, String(pass), u.salt) === u.hash) hit = u;
        if (!list.length) await derive(name, String(pass), 'yok');
        if (!hit) { d.fail = (d.fail || 0) + 1; if (d.fail >= 5) d.until = Date.now() + Math.min(300, 30 * 2 ** (d.fail - 5)) * 1000; save(); throw new Error('Kullanıcı adı veya şifre hatalı.'); }
        if (!hit.name) hit.name = String(name).trim().slice(0, 60);
        if (u0(hit)) hit.full = await known(hit.name);
        d.fail = 0; d.until = 0; if (hit.role === 'user') d.last = hit.name; else await kilitAc(hit.name, String(pass)).catch(() => {}); save(); me = hit.id; return view();
      } finally { busy = false; }
    },
    setFull(v) { const u = self(); if (!u) throw new Error('Önce giriş yapın.'); u.full = tidy(v); u.uf = Math.max(Date.now(), u.uf + 1); save(); return view(); },
    logout() { me = null; ozel.clear(); },
    async change(old, pass) {
      const u = self(); if (!u) throw new Error('Önce giriş yapın.'); if (await derive(u.name, String(old), u.salt) !== u.hash) throw new Error('Mevcut şifre hatalı.');
      good(pass); if (old === pass) throw new Error('Yeni şifre eskisinden farklı olmalı.'); const s = salt(), h = await derive(u.name, pass, s); 
      if (u.role === 'admin') for (const [id, o] of ozel) { const y = await kilitSar(u.name, pass, o.ham); d.kilit = d.kilit.map(k => k.id === id ? { ...k, ...y } : k); }
      Object.assign(u, { salt: s, hash: h, initial: false, u: an(u), g: u.role === 'admin' ? null : await muhurle(pass) }); save(); return view();
    },
    users() { admin(); return d.users.map(u => ({ id: u.id, name: u.name || '', full: u.full || '', admin: u.role === 'admin', initial: !!u.initial })); },
    // Yalnızca bu özellikten sonra belirlenen şifreler okunabilir; eskiler geri çevrilemez özet olarak durur.
    async sifre(id) {
      admin(); const u = d.users.find(x => x.id === id && x.role === 'user'); if (!u) throw new Error('Kullanıcı bulunamadı.');
      for (const [k, v] of Object.entries(okG(u.g) || {})) if (ozel.has(k)) try { return new TextDecoder().decode(await globalThis.crypto.subtle.decrypt(RSA, ozel.get(k).key, unhex(v))); } catch {} return '';
    },
    async add(name, pass, full) {
      admin(); name = String(name || '').trim().slice(0, 60); if (!fold(name)) throw new Error('Kullanıcı adı yazın.'); good(pass);
      if (d.users.some(u => u.name && fold(u.name) === fold(name))) throw new Error('Bu kullanıcı zaten var.');
      const s = salt(), g = await muhurle(pass); d.users.push({ g, id: globalThis.crypto.randomUUID(), name, full: tidy(full), role: 'user', salt: s, hash: await derive(name, pass, s), initial: true, u: Date.now(), uf: Date.now() }); save();
    },
    async reset(id, pass) { admin(); good(pass); const u = d.users.find(x => x.id === id && x.name && x.role === 'user'); if (!u) throw new Error('Kullanıcı bulunamadı.'); const s = salt(), g = await muhurle(pass); Object.assign(u, { g, hash: await derive(u.name, pass, s), salt: s, initial: true, u: an(u) }); save(); },
    remove(id) { admin(); const u = d.users.find(x => x.id === id); if (!u || u.role === 'admin') throw new Error('Bu kullanıcı silinemez.'); cikar(u, an(u)); save(); },
    // Ortak bağlantı: hesaplar (şifrenin yalnızca özeti) diğer cihazlarla birleştirilir. Son değiştirilen geçerlidir, eşitlikte ortak kayıt.
    aktar: () => JSON.parse(aktar()),
    al(uzak) {
      const once = aktar(), [ul, sl, kl] = Array.isArray(uzak) ? uzak : [], say = n => Number.isFinite(n) && n > 0;
      for (const s of Array.isArray(sl) ? sl.slice(0, 200) : []) { if (!s || typeof s.id !== 'string' || !say(s.u)) continue; const u = d.users.find(x => x.id === s.id), z = d.sil.find(x => x.id === s.id); if (u?.role === 'admin' || u && u.u > s.u) continue; if (u) cikar(u, s.u); else if (!z || z.u < s.u) d.sil = [...d.sil.filter(x => x !== z), { id: s.id, u: s.u }]; }
      for (const k of Array.isArray(kl) ? kl.slice(0, 5) : []) { if (!okKilit(k)) continue; const z = d.kilit.find(x => x.id === k.id); if (!z || z.u < k.u) d.kilit = [...d.kilit.filter(x => x !== z), { id: k.id, pub: k.pub, s: k.s, iv: k.iv, d: k.d, u: k.u }].sort((a, b) => a.u - b.u || (a.id < b.id ? -1 : 1)).slice(-5); }
      for (const r of Array.isArray(ul) ? ul.slice(0, 200) : []) {
        if (!okRec(r) || !/^[\w-]{3,64}$/.test(r.id) || !/^[0-9a-f]{32}$/.test(r.salt) || !say(r.u) || typeof r.name !== 'string' || !fold(r.name)) continue;
        const z = d.sil.find(x => x.id === r.id); if (z && z.u >= r.u) continue; let u = d.users.find(x => x.id === r.id);
        // Yönetici hesabı dışarıdan eklenemez, bir hesabın yetkisi değişmez.
        if (u ? u.role !== r.role : r.role !== 'user') continue; const yeni = !u; if (yeni) { u = { id: r.id, role: 'user', u: 0, uf: 0 }; d.users.push(u); d.sil = d.sil.filter(x => x !== z); }
        if (r.u >= u.u) Object.assign(u, { name: r.name.trim().slice(0, 60), salt: r.salt, hash: r.hash, initial: !!r.initial, u: r.u, g: r.role === 'user' ? okG(r.g) : null });
        const uf = say(r.uf) ? r.uf : 0; if (uf > u.uf || yeni || uf === u.uf && r.full) { u.full = tidy(r.full); u.uf = uf; }
        // Aynı kişi iki cihazda ayrı ayrı eklenmişse son şifresi olan kalır.
        if (u.role === 'user') for (const e of d.users.filter(x => x !== u && x.role === 'user' && x.name && fold(x.name) === fold(u.name))) { const g = e.u > u.u ? u : e; cikar(g, Math.max(g.u, 1)); if (g === u) break; }
      }
      const son = aktar(); if (son !== once) save(); return son !== JSON.stringify(uzak);
    }
  };
}
module.exports = { seal, create, derive, salt };

return module.exports})();
