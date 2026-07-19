import { app, BrowserWindow, ipcMain } from 'electron'; 
import path from 'node:path';
import started from 'electron-squirrel-startup';
import installExtension, { REACT_DEVELOPER_TOOLS, REDUX_DEVTOOLS } from "electron-devtools-installer";
import Store from 'electron-store'; 

const store = new Store();

if (started) {
  app.quit();
}

app.commandLine.appendSwitch('ignore-certificate-errors', 'true');

const createWindow = () => {
  // Create the browser window.
  const mainWindow = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false, 
      webSecurity: false, 
    },
    });


  if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(MAIN_WINDOW_VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(path.join(__dirname, `../renderer/${MAIN_WINDOW_VITE_NAME}/index.html`));
  }

  mainWindow.webContents.openDevTools();
  
  const ses = mainWindow.webContents.session;

  setInterval(async () => {
    const cookies = await ses.cookies.get({
      url: 'https://groove-wired-ensnare.ngrok-free.dev'
    });
  }, 5000);


  ses.cookies.set({
    url: 'https://groove-wired-ensnare.ngrok-free.dev', 
    name: 'electron_test_cookie',
    value: 'working_fine',
    expirationDate: Math.floor(Date.now() / 1000) + 3600 
  }).then(() => {
  }).catch((error) => {
    console.error('Error setting test cookie:', error);
  });
};


app.whenReady().then(async () => {


  ipcMain.handle('get-language', () => {
    return store.get('language') || 'en'; 
  });


  ipcMain.handle('set-language', (event, lang) => {
    store.set('language', lang);
  });
  // --------------------------------------


  if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
    try {
      const names = await installExtension([REACT_DEVELOPER_TOOLS, REDUX_DEVTOOLS]);
      console.log(`Added extension: ${names}`);
    } catch (err) {
      console.error("An error occurred while installing React DevTools: ", err);
    }
  }

  createWindow();

  app.on("activate", () => {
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