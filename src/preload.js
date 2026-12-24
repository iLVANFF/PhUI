const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('phui', {
  roots: () => ipcRenderer.invoke('fs:roots'),
  list: (dir) => ipcRenderer.invoke('fs:list', dir),
  open: (file) => ipcRenderer.invoke('fs:open', file),
  run: (file) => ipcRenderer.invoke('apps:run', file),
  installed: () => ipcRenderer.invoke('apps:installed'),
  icon: (file) => ipcRenderer.invoke('apps:icon', file),
  running: () => ipcRenderer.invoke('apps:running'),
  close: (pid) => ipcRenderer.invoke('apps:close', pid),
  restore: (pid) => ipcRenderer.invoke('apps:restore', pid)
});
