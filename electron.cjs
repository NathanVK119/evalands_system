const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

// Path ng System Folders
const DATA_FOLDER = path.join(app.getPath('documents'), 'MySystemData');
const UPLOADS_FOLDER = path.join(DATA_FOLDER, 'uploads');

// Siguraduhing umiiral ang mga folder
[DATA_FOLDER, UPLOADS_FOLDER].forEach(folder => {
  if (!fs.existsSync(folder)) {
    fs.mkdirSync(folder, { recursive: true });
  }
});

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    title: 'Evalands System',
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
    },
  });

  const isDev = process.env.NODE_ENV === 'development';
  if (isDev) {
    win.loadURL('http://localhost:5173/login.html');
  } else {
    win.loadFile(path.join(__dirname, 'dist', 'login.html'));
  }
}

app.whenReady().then(() => {
  createWindow();
});

// IPC HANDLERS

ipcMain.handle('save-json', async (event, data) => {
  const filePath = path.join(DATA_FOLDER, 'data.json');
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
  return true;
});

ipcMain.handle('load-json', async () => {
  const filePath = path.join(DATA_FOLDER, 'data.json');
  if (fs.existsSync(filePath)) {
    return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  }
  return null;
});

ipcMain.handle('save-file', async (event, { name, buffer }) => {
  const filePath = path.join(UPLOADS_FOLDER, name);
  fs.writeFileSync(filePath, Buffer.from(buffer));
  return filePath;
});

// Permanentely burahin ang file mula sa hard drive kapag dninelete sa app
ipcMain.handle('delete-file-permanently', async (event, filePath) => {
  if (!filePath) return false;
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      return true;
    }
  } catch (err) {
    console.error('Error deleting file:', err);
  }
  return false;
});