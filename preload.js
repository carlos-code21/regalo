const { contextBridge, ipcRenderer } = require('electron');

const methods = [
  'obtener_visitas', 'obtener_trivia', 'guardar_trivia',
  'obtener_crucigrama_datos', 'obtener_crucigrama_palabra',
  'obtener_palabras_crucigrama_por_longitud_y_condiciones',
  'obtener_palabras_crucigrama_todas', 'obtener_crucigrama_fijo',
  'guardar_crucigrama'
];

contextBridge.exposeInMainWorld('api', Object.fromEntries(
  methods.map(name => [name, (...args) => ipcRenderer.invoke(name, ...args)])
));