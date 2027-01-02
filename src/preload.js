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
  restore: (pid) => ipcRenderer.invoke('apps:restore', pid),
  mkdir: (dir, name) => ipcRenderer.invoke('files:mkdir', dir, name),
  rename: (file, name) => ipcRenderer.invoke('files:rename', file, name),
  trash: (file) => ipcRenderer.invoke('files:trash', file),
  paste: (from, dir, move) => ipcRenderer.invoke('files:paste', from, dir, move),
  write: (file, text) => ipcRenderer.invoke('files:write', file, text),
  info: (dir) => ipcRenderer.invoke('files:info', dir),
  newFile: (dir, name) => ipcRenderer.invoke('files:newfile', dir, name),
  status: () => ipcRenderer.invoke('watcher:status'),
  report: (text) => ipcRenderer.send('watcher:erro', text),
  check: () => ipcRenderer.invoke('repair:check'),
  clearLogs: () => ipcRenderer.invoke('repair:limpar'),
  backupSave: (data) => ipcRenderer.invoke('backup:save', data),
  backupList: () => ipcRenderer.invoke('backup:list'),
  backupRead: (name) => ipcRenderer.invoke('backup:read', name)
});
