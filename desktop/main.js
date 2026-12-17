const { app, BrowserWindow, ipcMain, Menu, dialog, shell } = require('electron');
const path = require('path');
const fs = require('fs');

const DATA_DIR = path.join(app.getPath('documents'), 'TekstilERP-Veri');
const DATA_FILE = path.join(DATA_DIR, 'erp_data.json');
const BACKUP_DIR = path.join(DATA_DIR, 'yedekler');

function ensureDirs() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(BACKUP_DIR)) fs.mkdirSync(BACKUP_DIR, { recursive: true });
}

function createBackup(rawJson) {
  try {
    ensureDirs();
    const stamp = new Date().toISOString().slice(0, 10);
    const backupFile = path.join(BACKUP_DIR, `tekstil_erp_yedek_${stamp}.json`);
    fs.writeFileSync(backupFile, rawJson, 'utf-8');
  } catch (err) {
    console.error('Yedekleme hatasi:', err);
  }
}

let mainWindow;

function createWindow() {
  ensureDirs();
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1024,
    minHeight: 680,
    title: 'TekstilERP Pro — Hazır Giyim & Konfeksiyon ERP/MRP',
    icon: path.join(__dirname, 'assets', 'icon.png'),
    backgroundColor: '#f8fafc',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  });

  mainWindow.loadFile(path.join(__dirname, 'renderer', 'index.html'));

  const menuTemplate = [
    {
      label: 'Dosya',
      submenu: [
        {
          label: 'Veri Klasörünü Aç',
          click: () => { ensureDirs(); shell.openPath(DATA_DIR); }
        },
        {
          label: 'Yedek Al (JSON)',
          accelerator: 'CmdOrCtrl+S',
          click: async () => {
            if (!fs.existsSync(DATA_FILE)) return;
            const { filePath } = await dialog.showSaveDialog(mainWindow, {
              title: 'TekstilERP Yedek Kaydet',
              defaultPath: `tekstil_erp_yedek_${new Date().toISOString().slice(0, 10)}.json`,
              filters: [{ name: 'JSON Dosyası', extensions: ['json'] }]
            });
            if (filePath) fs.copyFileSync(DATA_FILE, filePath);
          }
        },
        {
          label: 'PDF Olarak Yazdır / Kaydet',
          accelerator: 'CmdOrCtrl+P',
          click: async () => {
            const { filePath } = await dialog.showSaveDialog(mainWindow, {
              title: 'Ekranı PDF Kaydet',
              defaultPath: `TekstilERP_Rapor_${new Date().toISOString().slice(0, 10)}.pdf`,
              filters: [{ name: 'PDF', extensions: ['pdf'] }]
            });
            if (filePath) {
              const pdfData = await mainWindow.webContents.printToPDF({ printBackground: true, landscape: true });
              fs.writeFileSync(filePath, pdfData);
            }
          }
        },
        { type: 'separator' },
        { label: 'Çıkış', role: 'quit' }
      ]
    },
    {
      label: 'Görünüm',
      submenu: [
        { label: 'Yenile', role: 'reload' },
        { label: 'Tam Ekran', role: 'togglefullscreen' },
        { type: 'separator' },
        { label: 'Yakınlaştır', role: 'zoomIn' },
        { label: 'Uzaklaştır', role: 'zoomOut' },
        { label: 'Varsayılan Boyut', role: 'resetZoom' }
      ]
    },
    {
      label: 'Yardım',
      submenu: [
        {
          label: 'TekstilERP Pro Hakkında',
          click: () => {
            dialog.showMessageBox(mainWindow, {
              type: 'info',
              title: 'TekstilERP Pro Masaüstü',
              message: 'TekstilERP Pro v1.0.0',
              detail: `Verileriniz yerel diskinizde güvenle saklanır:\n${DATA_FILE}`
            });
          }
        }
      ]
    }
  ];

  Menu.setApplicationMenu(Menu.buildFromTemplate(menuTemplate));
}

ipcMain.on('erp:read-sync', (event) => {
  try {
    ensureDirs();
    event.returnValue = fs.existsSync(DATA_FILE) ? fs.readFileSync(DATA_FILE, 'utf-8') : null;
  } catch (e) {
    event.returnValue = null;
  }
});

ipcMain.on('erp:save', (_event, rawJson) => {
  try {
    ensureDirs();
    fs.writeFileSync(DATA_FILE, rawJson, 'utf-8');
    createBackup(rawJson);
  } catch (e) {
    console.error('Kaydetme hatasi:', e);
  }
});

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
