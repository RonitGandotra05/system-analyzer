const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
    getSystemInfo: () => ipcRenderer.invoke('get-system-info'),
    getMemoryInfo: () => ipcRenderer.invoke('get-memory-info'),
    getStorageInfo: () => ipcRenderer.invoke('get-storage-info'),
    getCpuInfo: () => ipcRenderer.invoke('get-cpu-info'),
    getProcessList: () => ipcRenderer.invoke('get-process-list')
});
