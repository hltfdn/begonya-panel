const { contextBridge, ipcRenderer, webUtils } = require('electron');
const api = {};
for (const n of ['load', 'save', 'normUrl', 'open', 'reveal', 'missing', 'pick', 'photo', 'upCheck', 'upInstall', 'export', 'import', 'autostart']) api[n] = (...a) => ipcRenderer.invoke(n, ...a);
api.pathOf = f => webUtils.getPathForFile(f);
contextBridge.exposeInMainWorld('api', api);
