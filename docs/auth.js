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
const tidy = v => String(v || '').replace(/\s+/g, ' ').trim().slice(0, 80);
const okRec = u => u && typeof u.id === 'string' && ['admin', 'user'].includes(u.role) && /^[0-9a-f]{64}$/.test(u.hash) && typeof u.salt === 'string';
// disk: { read() -> nesne|null, write(nesne) }
function create(disk) {
  let d = null, me = null, busy = false;
  try { d = disk.read(); } catch {}
  if (!d || !Array.isArray(d.users) || !d.users.every(okRec) || !d.users.some(u => u.role === 'admin')) d = { users: INITIAL.map(u => ({ ...u })), fail: 0, until: 0, last: '' };
  const u0 = u => typeof u.full !== 'string';
  const save = () => disk.write(d), self = () => d.users.find(u => u.id === me);
  const admin = () => { if (self()?.role !== 'admin') throw new Error('Bu işlem için yetkiniz yok.'); };
  const good = p => { if (typeof p !== 'string' || p.length < MIN || p.length > 100) throw new Error('Şifre en az ' + MIN + ' karakter olmalı.'); };
  const view = () => { const u = self(); return u ? { id: u.id, name: u.name, full: u.full || '', admin: u.role === 'admin', initial: !!u.initial } : null; };
  return {
    active: () => !!self(), view, last: () => d.last || '',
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
        d.fail = 0; d.until = 0; if (hit.role === 'user') d.last = hit.name; save(); me = hit.id; return view();
      } finally { busy = false; }
    },
    setFull(v) { const u = self(); if (!u) throw new Error('Önce giriş yapın.'); u.full = tidy(v); save(); return view(); },
    logout() { me = null; },
    async change(old, pass) {
      const u = self(); if (!u) throw new Error('Önce giriş yapın.'); if (await derive(u.name, String(old), u.salt) !== u.hash) throw new Error('Mevcut şifre hatalı.');
      good(pass); if (old === pass) throw new Error('Yeni şifre eskisinden farklı olmalı.'); const s = salt(), h = await derive(u.name, pass, s); Object.assign(u, { salt: s, hash: h, initial: false }); save(); return view();
    },
    users() { admin(); return d.users.map(u => ({ id: u.id, name: u.name || '', admin: u.role === 'admin', initial: !!u.initial })); },
    async add(name, pass, full) {
      admin(); name = String(name || '').trim().slice(0, 60); if (!fold(name)) throw new Error('Kullanıcı adı yazın.'); good(pass);
      if (d.users.some(u => u.name && fold(u.name) === fold(name))) throw new Error('Bu kullanıcı zaten var.');
      const s = salt(); d.users.push({ id: globalThis.crypto.randomUUID(), name, full: tidy(full), role: 'user', salt: s, hash: await derive(name, pass, s), initial: true }); save();
    },
    async reset(id, pass) { admin(); good(pass); const u = d.users.find(x => x.id === id && x.name && x.role === 'user'); if (!u) throw new Error('Kullanıcı bulunamadı.'); const s = salt(); Object.assign(u, { hash: await derive(u.name, pass, s), salt: s, initial: true }); save(); },
    remove(id) { admin(); const u = d.users.find(x => x.id === id); if (!u || u.role === 'admin') throw new Error('Bu kullanıcı silinemez.'); d.users = d.users.filter(x => x !== u); if (d.last === u.name) d.last = ''; save(); }
  };
}
module.exports = { seal, create, derive, salt };

return module.exports})();
