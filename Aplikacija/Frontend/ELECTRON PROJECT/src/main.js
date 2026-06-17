import { app, BrowserWindow } from 'electron';
import path from 'node:path';
import started from 'electron-squirrel-startup';

// Handle creating/removing shortcuts on Windows when installing/uninstalling.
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
      webSecurity: false, // Dozvoljava učitavanje lokalnih fajlova (samo za dev fazu!)
      partition: "persist:app"
    },
    });

  // and load the index.html of the app.
  if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(MAIN_WINDOW_VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(path.join(__dirname, `../renderer/${MAIN_WINDOW_VITE_NAME}/index.html`));
  }

  // Open the DevTools.
  mainWindow.webContents.openDevTools();
  
  const ses = mainWindow.webContents.session;

  // TEST: Proveravaj kolačiće za tvoj API server, a ne za file://
  setInterval(async () => {
    // Filtriraj po URL-u tvog servera da vidiš šta je stiglo sa backenda
    const cookies = await ses.cookies.get({ url: 'https://192.168.1.30:3000' });
    console.log("API SERVER COOKIES:", cookies);
  }, 5000);

  // NE MOŽEŠ setovati kolačiće na file://. 
  // Koristi backend URL ako želiš da testiraš perzistenciju sesije:
  ses.cookies.set({
    url: 'https://192.168.1.30:3000', 
    name: 'electron_test_cookie',
    value: 'working_fine',
    expirationDate: Math.floor(Date.now() / 1000) + 3600 
  }).then(() => {
    console.log('Test cookie set for API origin.');
  }).catch((error) => {
    console.error('Error setting test cookie:', error);
  });
};



// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.whenReady().then(() => {
  createWindow();

  // On OS X it's common to re-create a window in the app when the
  // dock icon is clicked and there are no other windows open.
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// In this file you can include the rest of your app's specific main process
// code. You can also put them in separate files and import them here.
