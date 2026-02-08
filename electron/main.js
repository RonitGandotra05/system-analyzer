const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const systemInfo = require('./systemInfo');

// Handle creating/removing shortcuts on Windows when installing/uninstalling.
if (require('electron-squirrel-startup')) app.quit();

let mainWindow;

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1200,
        height: 800,
        minWidth: 900,
        minHeight: 600,
        titleBarStyle: 'hiddenInset',
        trafficLightPosition: { x: 15, y: 15 },
        backgroundColor: '#0a0a0f',
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false
        }
    });

    // In development, load from Vite dev server
    if (process.env.NODE_ENV !== 'production') {
        mainWindow.loadURL('http://localhost:5173');
        // Open DevTools in development
        // mainWindow.webContents.openDevTools();
    } else {
        mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
    }
}

app.whenReady().then(() => {
    createWindow();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

// IPC Handlers for system information
ipcMain.handle('get-system-info', async () => {
    return await systemInfo.getSystemInfo();
});

ipcMain.handle('get-memory-info', async () => {
    return await systemInfo.getMemoryInfo();
});

ipcMain.handle('get-storage-info', async () => {
    return await systemInfo.getStorageInfo();
});

ipcMain.handle('get-cpu-info', async () => {
    return await systemInfo.getCpuInfo();
});

ipcMain.handle('get-process-list', async () => {
    return await systemInfo.getProcessList();
});
