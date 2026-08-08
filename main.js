const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const db = require('./src/db');

let apiState;

function createWindow() {
  const window = new BrowserWindow({
    width: 1280,
    height: 860,
    minWidth: 1024,
    minHeight: 720,
    title: 'TE AMO ❤️',
    backgroundColor: '#140d22',
    resizable: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });
  window.loadFile(path.join(__dirname, 'web', 'index.html'));
}

function registerApi() {
  const resourceBase = app.isPackaged ? process.resourcesPath : __dirname;
  apiState = db.createApiState(app.getPath('userData'), resourceBase);
  const handlers = {
    obtener_visitas: () => apiState.obtenerVisitas(),
    obtener_trivia: (_event, cantidad) => apiState.obtenerTrivia(cantidad),
    guardar_trivia: (_event, respondidas, aciertos, racha) => apiState.guardarTrivia(respondidas, aciertos, racha),
    obtener_crucigrama_datos: (_event, cantidad) => apiState.obtenerCrucigramaDatos(cantidad),
    obtener_crucigrama_palabra: (_event, longitud, condiciones) => apiState.obtenerCrucigramaPalabra(longitud, condiciones),
    obtener_palabras_crucigrama_por_longitud_y_condiciones: (_event, longitud, condiciones, excluirIds) => apiState.obtenerPalabras(longitud, condiciones, excluirIds),
    obtener_palabras_crucigrama_todas: () => apiState.obtenerTodasLasPalabras(),
    obtener_crucigrama_fijo: () => apiState.obtenerCrucigramaFijo(),
    guardar_crucigrama: (_event, completadas, tiempo) => apiState.guardarCrucigrama(completadas, tiempo)
  };
  Object.entries(handlers).forEach(([name, handler]) => ipcMain.handle(name, handler));
}

app.whenReady().then(() => {
  registerApi();
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});

app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });