const { app, BrowserWindow, ipcMain, dialog, shell, Menu, net } = require('electron');
const fs = require('fs'), path = require('path'), os = require('os');
const store = require('./store'), { pathToFileURL } = require('url');
const up = require('./updater');
const auth = require('./auth'), nobet = require('./nobet'), chrome = require('./chrome'), excel = require('./excel');
let win, state, au, duty;
const file = () => path.join(app.getPath('userData'), 'ayarlar.json');
const pc = os.hostname();

// Tek pencere kilidini boot.js alır.
{
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.whenReady().then(() => {
    app.setAppUserModelId('tr.begonyaeczanesi.panel');
    Menu.setApplicationMenu(null);
    state = store.read(file(), pc);
    if (!state) { state = store.defaults(pc); store.write(file(), state); }
    const hf = path.join(app.getPath('userData'), 'hesap.json');
    au = auth.create({ read: () => JSON.parse(fs.readFileSync(hf, 'utf8')), write: d => { fs.writeFileSync(hf + '.tmp', JSON.stringify(d)); fs.renameSync(hf + '.tmp', hf); } });
    const nf = path.join(app.getPath('userData'), 'nobet.json');
    duty = nobet.create({ read: () => JSON.parse(fs.readFileSync(nf, 'utf8')), write: d => fs.writeFileSync(nf, JSON.stringify(d)), fetcher: (u, o) => net.fetch(u, o), direct: true });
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
const handle = (n, f, open) => ipcMain.handle(n, async (_e, ...a) => { try { if (!open && !au.active()) throw new Error('Önce giriş yapın.'); return await f(...a); } catch (e) { return { error: e.message }; } });

handle('status', () => (up.healthy(), { user: au.view(), last: au.last(), theme: state.settings.theme, bg: state.settings.bg, photo: photo(), version: up.version }), true);
handle('guest', () => ({ state: store.guest(state), photo: photo(), colors: store.COLORS, version: up.version }), true);
handle('login', async (n, p) => ({ user: await au.login(n, p) }), true);
handle('logout', () => { au.logout(); return {}; }, true);
handle('passwd', async (o, n) => ({ user: await au.change(o, n) }));
handle('setFull', v => ({ user: au.setFull(v) }));
handle('users', () => ({ users: au.users() }));
handle('userAdd', async (n, p, f) => { await au.add(n, p, f); return {}; });
handle('userReset', async (i, p) => { await au.reset(i, p); return {}; });
handle('userDel', i => { au.remove(i); return {}; });
handle('load', () => ({ report: canReport(), state, photo: photo(), pc, version: up.version, autostart: auto(), colors: store.COLORS, user: au.view() }));
handle('save', d => { const c = store.clean(d, pc); if (!c) return { error: 'Ayarlar geçersiz.' }; store.write(file(), c); state = c; try { win.setTitleBarOverlay(overlay()); } catch {} return { state, photo: photo() }; });
handle('normUrl', v => store.safeUrl(v));
handle('open', async id => {
  const x = (au.active() ? state : store.guest(state)).items.find(i => i.id === id); if (!x) return { error: 'Kayıt bulunamadı.' };
  if (x.type === 'site') return chrome.open(x.target);
  if (!fs.existsSync(x.target)) return { error: 'Dosya bulunamadı. Taşınmış, silinmiş ya da ağ bağlantısı kapalı olabilir.' };
  const e = await shell.openPath(x.target); return e ? { error: 'Dosya açılamadı: ' + e } : {};
}, true);
handle('upCheck', async () => ({ update: await up.check() }), true);
handle('upInstall', async () => { await up.install(); return {}; }, true);
handle('upRestart', () => { setTimeout(() => { app.relaunch(); app.quit(); }, 600); return {}; }, true);
handle('duty', () => { if (!au.active() && !state.settings.pubDuty) throw new Error('Önce giriş yapın.'); return duty(); }, true);
handle('map', async u => { if (!/^https:\/\/www\.google\.com\/maps\?q=[\d.]+,[\d.]+$/.test(u) && u !== 'https://www.beo.org.tr/nobetci-eczaneler') throw new Error('Geçersiz adres.'); return chrome.open(u); }, true);
// Raporlar: dosyayı yalnızca yönetici seçer; diğer kullanıcılar ancak yönetici izin verirse görür.
const rf = () => path.join(app.getPath('userData'), 'rapor.json');
const repCfg = () => { try { const c = JSON.parse(fs.readFileSync(rf(), 'utf8')); return { path: typeof c.path === 'string' ? c.path : '', all: c.all === true }; } catch { return { path: '', all: false }; } };
const isAdmin = () => !!au.view()?.admin, canReport = () => { const c = repCfg(); return isAdmin() || (au.active() && c.all && !!c.path); };
const repSet = c => { if (!isAdmin()) throw new Error('Bu işlem için yetkiniz yok.'); fs.writeFileSync(rf() + '.tmp', JSON.stringify(c)); fs.renameSync(rf() + '.tmp', rf()); };
let rep = null;
async function readReport(p) {
  const s = await fs.promises.stat(p), key = p + '|' + s.mtimeMs + '|' + s.size;
  if (rep?.key !== key) { if (s.size > 60e6) throw new Error('Dosya çok büyük.'); rep = { key, path: p, at: s.mtimeMs, data: excel.report(await fs.promises.readFile(p)) }; }
  return rep;
}
async function getReport() {
  if (!canReport()) throw new Error('Bu işlem için yetkiniz yok.');
  const c = repCfg(), out = { admin: isAdmin(), all: c.all, name: c.path ? path.basename(c.path) : '', at: 0, data: null, warn: '' }; if (!c.path) return out;
  let e = null; try { await readReport(c.path); } catch (x) { e = x; }
  // Excel o an kaydediyorsa ya da dosyaya ulaşılamıyorsa son okunan rakamlar ekranda kalır.
  if (rep?.path === c.path) { out.at = rep.at; out.data = rep.data; }
  if (e) out.warn = (e.code === 'ENOENT' ? 'Excel dosyası yerinde bulunamadı. Taşındıysa ya da adı değiştiyse yeniden seçilmesi gerekir.' : e.code ? 'Excel dosyasına şu an ulaşılamıyor, yeniden denenecek.' : e.message) + (out.data ? ' Gösterilen rakamlar son okunanlardır.' : '');
  return out;
}
handle('reportGet', getReport);
handle('reportAll', v => { repSet({ ...repCfg(), all: v === true }); return getReport(); });
handle('reportPick', async () => {
  if (!isAdmin()) throw new Error('Bu işlem için yetkiniz yok.');
  const r = await dialog.showOpenDialog(win, { title: 'Gelir gider dosyasını seçin', defaultPath: app.getPath('desktop'), properties: ['openFile'], filters: [{ name: 'Excel dosyası', extensions: ['xlsm', 'xlsx'] }] });
  if (r.canceled) return { canceled: true }; await readReport(r.filePaths[0]); repSet({ ...repCfg(), path: r.filePaths[0] }); return getReport();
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
handle('export', async () => {
  const r = await dialog.showSaveDialog(win, { title: 'Ayarları yedekle', defaultPath: path.join(app.getPath('documents'), 'begonya-ayarlar.json'), filters: [{ name: 'Ayar dosyası', extensions: ['json'] }] });
  if (r.canceled) return { canceled: true }; fs.writeFileSync(r.filePath, JSON.stringify(state, null, 2)); return {};
});
handle('import', async () => {
  const r = await dialog.showOpenDialog(win, { title: 'Yedekten yükle', properties: ['openFile'], filters: [{ name: 'Ayar dosyası', extensions: ['json'] }] });
  if (r.canceled) return { canceled: true };
  let c = null; try { c = store.clean(JSON.parse(fs.readFileSync(r.filePaths[0], 'utf8')), pc); } catch {}
  if (!c) return { error: 'Bu dosya geçerli bir ayar yedeği değil.' };
  Object.assign(c.settings, { pcName: state.settings.pcName, bg: state.settings.bg, photo: state.settings.photo }); store.write(file(), c); state = c; return { state };
});
handle('autostart', on => { if (process.platform === 'win32' && app.isPackaged) app.setLoginItemSettings({ openAtLogin: !!on }); return auto(); });
