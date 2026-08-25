const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');

let mainWindow = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 380,
    height: 380,
    minWidth: 320,
    minHeight: 320,
    frame: false,
    transparent: false,
    backgroundColor: '#0d0e12',
    hasShadow: true,
    center: true,
    title: 'Free Word',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: false
    }
  });

  // Load from local Vite dev server if running, or built dist files
  const isDev = !app.isPackaged && process.env.NODE_ENV !== 'production';
  if (isDev) {
    mainWindow.loadURL('http://localhost:3000');
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  // Window resize events from renderer
  ipcMain.on('window-expand', () => {
    if (!mainWindow) return;
    const [currentWidth, currentHeight] = mainWindow.getSize();
    if (currentWidth < 800) {
      mainWindow.setSize(920, 850, true);
      mainWindow.center();
    }
  });

  ipcMain.on('window-collapse', () => {
    if (!mainWindow) return;
    mainWindow.setSize(380, 380, true);
    mainWindow.center();
  });

  ipcMain.on('window-close', () => {
    if (mainWindow) mainWindow.close();
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
