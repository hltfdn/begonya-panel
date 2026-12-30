const { contextBridge, ipcRenderer, webUtils } = require('electron');
const api = {};
for (const n of ['status', 'guest', 'login', 'logout', 'passwd', 'setFull', 'users', 'userAdd', 'userSifre', 'userReset', 'userDel', 'load', 'save', 'normUrl', 'open', 'reveal', 'missing', 'pick', 'photo', 'upCheck', 'upInstall', 'upRestart', 'duty', 'kur', 'reportGet', 'reportPick', 'reportList', 'reportChoose', 'reportPage', 'bulut', 'bulutKur', 'bulutKes', 'firebase', 'kopyala', 'yazdir', 'pdf', 'wa', 'dosya', 'resimKopyala', 'tabloOku', 'reportDuzen', 'sayimAl', 'sayimVer', 'sayimSil', 'defterGet', 'defterYaz', 'defterSil', 'defterGeri', 'defterCopSil', 'yedekYukle', 'defterAc', 'defterKatil', 'defterKodu', 'defterAyril', 'map', 'export', 'import', 'autostart']) api[n] = (...a) => ipcRenderer.invoke(n, ...a);
api.pathOf = f => webUtils.getPathForFile(f);
contextBridge.exposeInMainWorld('api', api);
