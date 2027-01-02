const { ClipboardItem, app, BrowserWindow, ipcMain, dialog, shell, Menu, net, safeStorage, clipboard, nativeImage, Notification } = require('electron');
const fs = require('fs'), path = require('path'), os = require('os');
const store = require('./store'), { pathToFileURL } = require('url');
const up = require('./updater');
const auth = require('./auth'), nobet = require('./nobet'), kurlar = require('./kur'), chrome = require('./chrome'), excel = require('./excel'), raporlar = require('./raporlar'), bulut = require('./bulut'), defter = require('./defter'), qrcode = require('./qrcode'), zlib = require('zlib');
let win, state, au, duty;
const file = () => path.join(app.getPath('userData'), 'ayarlar.json');
const pc = os.hostname();

// Tek pencere kilidini boot.js alır.
{
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.commandLine.appendSwitch('lang', 'tr'); // tarih kutuları Türkçe
  app.whenReady().then(() => {
    app.setAppUserModelId('tr.begonyaeczanesi.panel');
    Menu.setApplicationMenu(null);
    state = store.read(file(), pc);
    if (!state) { state = store.defaults(pc); store.write(file(), state); }
    const hf = path.join(app.getPath('userData'), 'hesap.json');
    au = auth.create({ read: () => JSON.parse(fs.readFileSync(hf, 'utf8')), write: d => { fs.writeFileSync(hf + '.tmp', JSON.stringify(d)); fs.renameSync(hf + '.tmp', hf); } });
    const nf = path.join(app.getPath('userData'), 'nobet.json');
    duty = nobet.create({ read: () => JSON.parse(fs.readFileSync(nf, 'utf8')), write: d => fs.writeFileSync(nf, JSON.stringify(d)), fetcher: (u, o) => net.fetch(u, o), direct: true });
    const kf = path.join(app.getPath('userData'), 'kur.json');
    kur = kurlar.create({ read: () => JSON.parse(fs.readFileSync(kf, 'utf8')), write: d => fs.writeFileSync(kf, JSON.stringify(d)), fetcher: (u, o) => net.fetch(u, o), direct: true });
    win = new BrowserWindow({ width: 1280, height: 820, minWidth: 820, minHeight: 560, title: 'Begonya Eczanesi', icon: path.join(__dirname, 'icon.png'),
      backgroundColor: state.settings.theme === 'dark' ? '#1b1918' : '#f6f6f5', titleBarStyle: 'hidden', titleBarOverlay: overlay(), webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false } });
    win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
    win.webContents.on('will-navigate', e => e.preventDefault());
    win.loadFile(path.join(__dirname, 'index.html'));
  });
  app.on('window-all-closed', () => app.quit());
}
// Pencere düğmelerinin rengi arka plana uyar (açık zeminde koyu, koyu zeminde beyaz).
const overlay = () => ({ color: '#00000000', symbolColor: ['botanik', 'adacayi'].includes(state.settings.bg) ? '#3a2a28' : '#ffffff', height: 36 });
const photo = () => { const n = state.settings.photo, p = n && path.join(app.getPath('userData'), n); return p && fs.existsSync(p) ? pathToFileURL(p).href : ''; };
const auto = () => process.platform === 'win32' && app.isPackaged ? app.getLoginItemSettings().openAtLogin : false;
// Giriş yapılmadan yalnızca "open" işaretli çağrılar çalışır.
// Açılma işareti. Bütün bilgisayarları yeniden kapatmak için adın sonundaki sayı artırılır.
const cf = () => path.join(app.getPath('userData'), 'cihaz-2.json'), kilitli = () => store.KILIT && !(!app.isPackaged && process.env.BEGONYA_ACIK) && !fs.existsSync(cf());
const handle = (n, f, open) => ipcMain.handle(n, async (_e, ...a) => { try { if (kilitli() && !store.KAPALIYKEN.includes(n)) throw new Error(store.KAPALI); if (!open && !au.active() && !store.misafirApi(n, acik())) throw new Error('Önce giriş yapın.'); return await f(...a); } catch (e) { return { error: e.message }; } });

handle('status', () => (up.healthy(), { kilitli: kilitli(), user: au.view(), last: kilitli() ? '' : au.last(), users: kilitli() ? [] : au.adlar(), theme: state.settings.theme, bg: state.settings.bg, photo: photo(), version: up.version }), true);
const acik = () => dfr().misafir(store.acikVar(state.settings));
// Giriş yapan kişi; yoksa bir bölüm açıldıysa misafir.
const kisi = () => au.view() || store.misafirKisi(acik()), raporGizli = () => { const k = kisi(); return !!k && (k.misafir ? !k.acik.includes('report') : dfr().gizli().includes('report')); };
handle('guest', () => ({ acik: acik(), report: rep.can(), state: store.guest(state, acik()), photo: photo(), colors: store.COLORS, version: up.version }), true);
const ortak = async r => ({ ...r, ortak: await dfr().hesapGonder() });
handle('login', async (n, p) => { await dfr().tazele(); const user = await au.login(n, p); if (kilitli()) { if (!user.admin) { au.logout(); throw new Error(store.KAPALI); } fs.writeFileSync(cf(), JSON.stringify({ acildi: Date.now() })); } return { user }; }, true);
handle('logout', () => { au.logout(); return {}; }, true);
handle('passwd', async (o, n) => ortak({ user: await au.change(o, n) }));
handle('setFull', v => { const r = { user: au.setFull(v) }; dfr().hesapGonder(); return r; });
handle('users', () => ({ users: au.users() }));
handle('userSifre', async i => ({ sifre: await au.sifre(i) }));
handle('userAdd', async (n, p, f) => { await au.add(n, p, f); return ortak({}); });
handle('userReset', async (i, p) => { await au.reset(i, p); return ortak({}); });
handle('userDel', i => { au.remove(i); return ortak({}); });
handle('load', () => ({ gizli: dfr().gizli(), report: rep.can(), state, photo: photo(), pc, version: up.version, autostart: auto(), colors: store.COLORS, user: au.view() }));
handle('save', d => { const c = store.clean(d, pc); if (!c) return { error: 'Ayarlar geçersiz.' }; store.write(file(), c); state = c; try { win.setTitleBarOverlay(overlay()); } catch {} return { state, photo: photo() }; });
handle('normUrl', v => store.safeUrl(v));
handle('open', async id => {
  const x = (au.active() ? state : store.guest(state, acik())).items.find(i => i.id === id); if (!x) return { error: 'Kayıt bulunamadı.' };
  if (x.type === 'site') return chrome.open(x.target);
  if (!fs.existsSync(x.target)) return { error: 'Dosya bulunamadı. Taşınmış, silinmiş ya da ağ bağlantısı kapalı olabilir.' };
  const e = await shell.openPath(x.target); return e ? { error: 'Dosya açılamadı: ' + e } : {};
}, true);
handle('upCheck', async () => ({ update: await up.check() }), true);
handle('upInstall', async () => { await up.install(); return {}; }, true);
handle('upRestart', () => { setTimeout(() => { app.relaunch(); app.quit(); }, 600); return {}; }, true);
handle('duty', () => { if (!au.active() && !acik().includes('duty')) throw new Error('Önce giriş yapın.'); return duty(); }, true);
let kur = null; handle('kur', z => { if (!au.active() && !acik().includes('kur')) throw new Error('Önce giriş yapın.'); return kur(z); }, true);
handle('map', async u => { if (!/^https:\/\/www\.google\.com\/maps\?q=[\d.]+,[\d.]+$/.test(u) && !['https://www.beo.org.tr/nobetci-eczaneler', 'https://www.haremaltin.com/', 'http://ygckiymetlimadenler.com/'].includes(u)) throw new Error('Geçersiz adres.'); return chrome.open(u); }, true);
// Raporlar
const rf = () => path.join(app.getPath('userData'), 'rapor.json');
const rep = raporlar.create({
  disk: { read: () => JSON.parse(fs.readFileSync(rf(), 'utf8')), write: c => { fs.writeFileSync(rf() + '.tmp', JSON.stringify(c)); fs.renameSync(rf() + '.tmp', rf()); } }, user: () => kisi(), gizli: () => raporGizli(),
  source: async p => { const s = await fs.promises.stat(p); if (s.size > 60e6) throw new Error('Dosya çok büyük.'); return { key: p + '|' + s.mtimeMs + '|' + s.size, at: s.mtimeMs, read: async () => excel.load(await fs.promises.readFile(p), d => zlib.inflateRawSync(d, { maxOutputLength: 200e6 })) }; }
});
// Telefon bağlantısı: kod Windows'un korumalı alanında saklanır, dosya değiştikçe rapor şifreli gönderilir.
const bf = () => path.join(app.getPath('userData'), 'bulut.json');
let bc = null, bs = { son: 0, hata: '' }, bk = '', bg = false;
const bfetch = (u, o) => net.fetch(!app.isPackaged && process.env.BEGONYA_BULUT ? u.replace(/^https:\/\/[^/]+/, process.env.BEGONYA_BULUT) : u, { ...o, signal: AbortSignal.timeout(60000) });
const bKod = () => { if (bc === null) { bc = ''; try { const j = JSON.parse(fs.readFileSync(bf(), 'utf8')); bc = j.g ? safeStorage.decryptString(Buffer.from(j.g, 'base64')) : j.a || ''; } catch {} } return bc; };
const bYaz = k => { bc = k; if (!k) return fs.rmSync(bf(), { force: true }); fs.writeFileSync(bf(), JSON.stringify(safeStorage.isEncryptionAvailable() ? { g: safeStorage.encryptString(k).toString('base64') } : { a: k })); };
async function bGonder() {
  const kod = bKod(); if (!kod || bg) return; bg = true;
  try { const p = await rep.paket(); if (p && p.key !== bk) { await bulut.gonder(bfetch, kod, p.yap()); if (bKod() === kod) { bk = p.key; bs = { son: Date.now(), hata: '' }; } else await bulut.sil(bfetch, kod); } else if (p) bs.hata = ''; } catch (e) { bs.hata = e.message; } finally { bg = false; }
}
setInterval(bGonder, 15000);
// Ortak defterler: kodu ayrıdır, raporu açmaz.
const gizli = ad => { const p = () => path.join(app.getPath('userData'), ad); let v = null; return { get() { if (v === null) { v = ''; try { const j = JSON.parse(fs.readFileSync(p(), 'utf8')); v = j.g ? safeStorage.decryptString(Buffer.from(j.g, 'base64')) : j.a || ''; } catch {} } return v; }, set(k) { v = k; if (!k) return fs.rmSync(p(), { force: true }); fs.writeFileSync(p(), JSON.stringify(safeStorage.isEncryptionAvailable() ? { g: safeStorage.encryptString(k).toString('base64') } : { a: k })); } }; };
let df = null; const dff = () => path.join(app.getPath('userData'), 'defter.json');
const dfr = () => df ||= defter.create({ disk: { read: () => { for (const f of [dff(), dff() + '.yedek']) try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch {} return null; }, write: d => { fs.writeFileSync(dff() + '.tmp', JSON.stringify(d)); try { fs.copyFileSync(dff(), dff() + '.yedek'); } catch {} fs.renameSync(dff() + '.tmp', dff()); } }, kod: gizli('defter-kod.json'), f: bfetch, user: () => kisi(), hesap: au });
// Nöbetten 7, 3 ve 1 gün önce ve nöbet günü Windows bildirimi. Her biri bir kez gösterilir.
async function nobetHatirlat() {
  if (!Notification.isSupported() || !duty || kilitli()) return; const h = nobet.hatirlat((await duty()).duty); if (!h) return;
  const p = path.join(app.getPath('userData'), 'hatirlatma.json'), a = h.g + '/' + h.k; try { if (JSON.parse(fs.readFileSync(p, 'utf8')) === a) return; } catch {} fs.writeFileSync(p, JSON.stringify(a));
  const n = new Notification({ title: 'Begonya Eczanesi', body: h.yazi + ' Hazırlık listesi için tıklayın.', icon: path.join(__dirname, 'icon.png') }); n.on('click', () => { if (win.isMinimized()) win.restore(); win.show(); win.focus(); }); n.show();
}
app.whenReady().then(() => { const b = () => nobetHatirlat().catch(() => {}); setTimeout(b, 40000); setInterval(b, 1800e3); });
app.whenReady().then(() => { dfr().esitle(); setInterval(() => dfr().esitle(), 15000); });
handle('defterGet', () => dfr().get());
handle('defterYaz', r => dfr().yaz(r));
handle('defterSil', (id, tasi) => dfr().sil(id, tasi));
handle('defterGeri', id => dfr().geriAl(id));
handle('defterCopSil', id => dfr().copSil(id));
handle('sayimAl', (id, v) => dfr().sayimAl(id, v));
handle('sayimVer', (id, d, v) => dfr().sayimVer(id, d, v));
handle('sayimSil', id => dfr().sayimSil(id));
handle('defterAc', id => { const r = dfr().bul(id), u = r?.k === 'site' && store.safeUrl(r.adres); if (!u) throw new Error('Kayıt bulunamadı.'); return chrome.open(u); });
handle('defterKatil', k => dfr().katil(k));
handle('defterKodu', () => ({ kod: dfr().kodu() }));
handle('defterAyril', () => { yon(); return dfr().birak(false); });
handle('reportDuzen', l => rep.duzen(l));
const yon = () => { if (!au.view()?.admin) throw new Error('Bu işlem için yetkiniz yok.'); };
const bDurum = () => { const kod = bKod(); if (!kod) return { bagli: false, kural: bulut.KURAL }; const q = qrcode(0, 'M'); q.addData(kod); q.make(); const n = q.getModuleCount(); return { bagli: true, kod, qr: Array.from({ length: n }, (_, y) => Array.from({ length: n }, (_, x) => q.isDark(y, x) ? 1 : 0).join('')), ...bs }; };
handle('bulut', () => { yon(); return bDurum(); });
handle('bulutKur', async url => {
  yon(); if (bKod()) throw new Error('Telefon bağlantısı zaten kurulu.'); const kod = bulut.kodYap(url), p = await rep.paket(); if (!p) throw new Error('Önce Excel dosyasını seçin.');
  await bulut.gonder(bfetch, kod, p.yap()); await bulut.coz(kod, await bulut.indir(bfetch, kod));
  try { await dfr().bagla(await bulut.defterKod(kod)); } catch (e) { await bulut.sil(bfetch, kod).catch(() => {}); throw e; } bYaz(kod); bk = p.key; bs = { son: Date.now(), hata: '' }; return bDurum();
});
handle('bulutKes', async () => { yon(); const kod = bKod(); if (kod) { await bulut.sil(bfetch, kod); if (dfr().kodu() === await bulut.defterKod(kod)) await dfr().birak(true); } bYaz(''); bk = ''; bs = { son: 0, hata: '' }; return bDurum(); });
handle('firebase', () => { yon(); return chrome.open('https://console.firebase.google.com/'); });
handle('wa', (t, m) => chrome.open(store.waAdres(t, m)));
handle('kopyala', async t => { await clipboard.writeText(String(t).slice(0, 50000)); return {}; });
handle('resimKopyala', async u => { const b = Buffer.from(u); if (b.length > 30e6) throw new Error('Resim çok büyük.'); if (nativeImage.createFromBuffer(b).isEmpty()) throw new Error('Resim kopyalanamadı.'); await clipboard.write([new ClipboardItem({ 'image/png': new Blob([b], { type: 'image/png' }) })]); return {}; });
handle('yazdir', () => new Promise(ok => win.webContents.print({ printBackground: true, landscape: false, pageSize: 'A4', margins: { marginType: 'none' } }, (t, n) => ok(t || /cancel/i.test(n || '') ? {} : { error: 'Yazdırılamadı. Yazıcının açık ve bağlı olduğunu kontrol edin.' }))), true);
handle('pdf', async (u, ad) => {
  const b = Buffer.from(u); if (b.length > 30e6 || b.subarray(0, 5).toString() !== '%PDF-') throw new Error('PDF hazırlanamadı.');
  const r = await dialog.showSaveDialog(win, { title: 'PDF olarak kaydet', defaultPath: path.join(app.getPath('downloads'), String(ad).replace(/[^\w-]/g, '').slice(0, 60) + '.pdf'), filters: [{ name: 'PDF dosyası', extensions: ['pdf'] }] });
  if (r.canceled) return { canceled: true }; await fs.promises.writeFile(r.filePath, b); shell.openPath(r.filePath); return {};
}, true);
handle('dosya', async (u, ad) => {
  const b = Buffer.from(u), t = { xlsx: 'Excel dosyası', docx: 'Word belgesi', txt: 'Metin dosyası', jpg: 'Resim' }, uz = String(ad).split('.').pop(); if (!t[uz] || b.length > 60e6) throw new Error('Dosya hazırlanamadı.');
  const r = await dialog.showSaveDialog(win, { title: 'Kaydet', defaultPath: path.join(app.getPath('downloads'), String(ad).slice(0, -uz.length - 1).replace(/[^\w-]/g, '').slice(0, 60) + '.' + uz), filters: [{ name: t[uz], extensions: [uz] }] });
  if (r.canceled) return { canceled: true }; await fs.promises.writeFile(r.filePath, b); return {};
});
handle('tabloOku', async (u, ad, sayfa) => ({ satir: await excel.tablo(new Uint8Array(u), String(ad), d => zlib.inflateRawSync(d), sayfa) }));
handle('reportGet', () => rep.get());
handle('reportList', () => rep.list());
handle('reportChoose', v => rep.choose(v));
handle('reportPage', (ad, ay) => rep.page(ad, ay));
handle('reportPick', async () => {
  if (!au.view()?.admin) throw new Error('Bu işlem için yetkiniz yok.');
  const r = await dialog.showOpenDialog(win, { title: 'Gelir gider dosyasını seçin', defaultPath: app.getPath('desktop'), properties: ['openFile'], filters: [{ name: 'Excel dosyası', extensions: ['xlsm', 'xlsx'] }] });
  return r.canceled ? { canceled: true } : rep.setFile(r.filePaths[0]);
});
handle('reveal', id => { const x = state.items.find(i => i.id === id && i.type === 'file'); if (x) shell.showItemInFolder(x.target); return {}; });
handle('missing', async () => {
  const r = await Promise.all(state.items.filter(i => i.type === 'file').map(i => fs.promises.access(i.target).then(() => null, () => i.id)));
  return r.filter(Boolean);
});
handle('pick', async multi => {
  const r = await dialog.showOpenDialog(win, { title: 'Dosya seçin', properties: multi ? ['openFile', 'multiSelections'] : ['openFile'],
    filters: [{ name: 'Excel dosyaları', extensions: ['xlsx', 'xls', 'xlsm', 'xlsb', 'csv'] }, { name: 'Tüm dosyalar ve programlar', extensions: ['*'] }] });
  return r.canceled ? [] : r.filePaths;
});
handle('photo', async () => {
  const r = await dialog.showOpenDialog(win, { title: 'Arka plan fotoğrafı seçin', properties: ['openFile'], filters: [{ name: 'Fotoğraflar', extensions: ['jpg', 'jpeg', 'png', 'webp'] }] });
  if (r.canceled) return { canceled: true };
  const e = path.extname(r.filePaths[0]).toLowerCase(); if (!/^\.(jpe?g|png|webp)$/.test(e)) return { error: 'JPG, PNG veya WEBP fotoğraf seçin.' };
  const n = 'arkaplan-' + Date.now() + e, to = path.join(app.getPath('userData'), n); fs.copyFileSync(r.filePaths[0], to); return { name: n, url: pathToFileURL(to).href };
});
handle('export', async sayim => {
  const r = await dialog.showSaveDialog(win, { title: 'Yedek al', defaultPath: path.join(app.getPath('documents'), 'begonya-yedek-' + new Date().toLocaleDateString('en-CA') + '.json'), filters: [{ name: 'Begonya yedeği', extensions: ['json'] }] });
  if (r.canceled) return { canceled: true }; await fs.promises.writeFile(r.filePath, store.yedekYap(state, dfr().yedek(), sayim)); return {};
});
handle('import', async () => {
  const r = await dialog.showOpenDialog(win, { title: 'Yedekten yükle', properties: ['openFile'], filters: [{ name: 'Begonya yedeği', extensions: ['json'] }] });
  if (r.canceled) return { canceled: true }; const yedek = store.yedekOku(await fs.promises.readFile(r.filePaths[0], 'utf8'), pc);
  return yedek ? { yedek } : { error: 'Bu dosya geçerli bir yedek değil.' };
});
handle('yedekYukle', y => {
  let n = 0; if (y.defter) n = dfr().yukle(y.defter).n;
  if (y.ayar) { const c = store.clean(y.ayar, pc); if (!c) throw new Error('Site listesi okunamadı.'); Object.assign(c.settings, { pcName: state.settings.pcName, bg: state.settings.bg, photo: state.settings.photo }); store.write(file(), c); state = c; }
  return { state, n };
});
handle('autostart', on => { if (process.platform === 'win32' && app.isPackaged) app.setLoginItemSettings({ openAtLogin: !!on }); return auto(); });
