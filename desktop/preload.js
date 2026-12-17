const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('tekstilDesktop', {
  readSync: () => ipcRenderer.sendSync('erp:read-sync'),
  save: (rawJson) => ipcRenderer.send('erp:save', rawJson)
});
