const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('phui', {
  roots: () => ipcRenderer.invoke('fs:roots'),
  list: (dir) => ipcRenderer.invoke('fs:list', dir),
  open: (file) => ipcRenderer.invoke('fs:open', file),
  run: (file) => ipcRenderer.invoke('fs:run', file),
  installed: () => ipcRenderer.invoke('apps:installed'),
  icon: (file) => ipcRenderer.invoke('apps:icon', file)
});
