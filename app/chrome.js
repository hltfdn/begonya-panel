// Siteleri Google Chrome'da açar. Chrome kurulu değilse varsayılan tarayıcı kullanılır.
const { app, shell } = require('electron'), { spawn } = require('child_process'), fs = require('fs'), path = require('path');
function find(env = process.env, exists = fs.existsSync) {
  if (!app.isPackaged && env.BEGONYA_CHROME) return env.BEGONYA_CHROME;
  return [env.ProgramFiles, env.ProgramW6432, env['ProgramFiles(x86)'], env.LOCALAPPDATA].filter(Boolean).map(d => path.win32.join(d, 'Google', 'Chrome', 'Application', 'chrome.exe')).find(p => exists(p)) || null;
}
async function open(url) {
  if (!/^https?:\/\//i.test(url)) throw new Error('Geçersiz adres.');
  const exe = find();
  if (exe) try {
    await new Promise((ok, no) => { const c = spawn(exe, [url], { detached: true, stdio: 'ignore' }); c.once('error', no); c.once('spawn', () => { c.unref(); ok(); }); });
    return {};
  } catch (e) { console.warn('Chrome:', e.message); }
  await shell.openExternal(url); return { note: 'Google Chrome bulunamadı, varsayılan tarayıcıda açıldı.' };
}
module.exports = { find, open };
