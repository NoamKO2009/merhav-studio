'use strict';
const {contextBridge, ipcRenderer} = require('electron');
// גשר בין האפליקציה לקבצים במחשב. השמירה סינכרונית, כמו localStorage,
// והתהליך הראשי כותב לדיסק ברקע.
contextBridge.exposeInMainWorld('merhavDesktop', {
  get: k => ipcRenderer.sendSync('st:get', String(k)),
  set: (k, v) => ipcRenderer.sendSync('st:set', String(k), String(v)),
  del: k => ipcRenderer.sendSync('st:del', String(k)),
  info: () => ipcRenderer.sendSync('info'),
  pdf: name => ipcRenderer.invoke('pdf', String(name || '')),
  openFolder: () => ipcRenderer.invoke('open-folder'),
  ready: () => ipcRenderer.send('app:ready'),
  onUpdate: cb => { ipcRenderer.on('upd', (e, d) => { try { cb(d); } catch (err) {} }); },
});
