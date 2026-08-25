const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  expandWindow: () => ipcRenderer.send('window-expand'),
  collapseWindow: () => ipcRenderer.send('window-collapse'),
  closeWindow: () => ipcRenderer.send('window-close')
});
