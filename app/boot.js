// Açılış: kurulu sürümle indirilmiş güncellemeden yeni olanı çalıştırır.
// Bozuk ya da iki kez açılamayan güncelleme atılır, kurulu sürüme dönülür.
const { app } = require('electron'), path = require('path');
if (process.env.BEGONYA_DATA && !app.isPackaged) app.setPath('userData', process.env.BEGONYA_DATA);
if (!app.requestSingleInstanceLock()) app.quit();
else {
  let main = path.join(__dirname, 'main.js');
  try { main = require('./updater').choose() || main; } catch (e) { console.error(e); }
  require(main);
}
