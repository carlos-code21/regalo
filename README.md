# Regalo Mágico

Aplicación de escritorio para Windows con carta, crucigrama y trivia del mundo mágico. Está construida con Electron, Node.js y `better-sqlite3`; el renderer conserva el frontend HTML/CSS/JavaScript y nunca recibe acceso directo a Node.

## Desarrollo

Requisitos: Node.js 20 o superior para desarrollar y Windows para generar el paquete.

```powershell
npm install
npm start
```

La ventana usa 1280 x 860, título `TE AMO ❤️`, fondo `#140d22`, `contextIsolation: true` y `nodeIntegration: false`. La API segura está disponible como `window.api`.

## Datos y persistencia

Las bases `crucigrama.db`, `trivia.db` y `visitas.txt` se guardan en `app.getPath('userData')`. Al iniciar, las bases empaquetadas se copian allí solo si aún no existen y las semillas se insertan con `INSERT OR IGNORE`. El progreso del crucigrama se reinicia al pulsar “Jugar otra ronda”; el tablero comunica ese comportamiento mediante su mensaje de estado.

## Crear el instalador para compartir

```cmd
npm install
npm run installer
```

El instalador se crea en `dist/RegaloMagico Setup 1.0.0.exe`. Puedes copiar ese único archivo a otra PC y ejecutarlo. El equipo destino no necesita Node.js, npm, Python ni dependencias adicionales: Electron, Chromium y `better-sqlite3` se incluyen en el instalador.

La instalación permite elegir la carpeta y crea accesos directos en el escritorio y el menú Inicio. Los datos guardados se almacenan por usuario en la carpeta de datos de Electron.

Para generar solo una versión portable:

```cmd
npm run build
```

El ejecutable portable queda en `dist/win-unpacked/RegaloMagico.exe`.

## Estructura

```text
main.js                 # Ventana e IPC
preload.js              # Puente contextBridge seguro
src/db/index.js         # better-sqlite3 y persistencia
src/db/seeds.js         # Bancos en español
web/                    # Interfaz reutilizada y mejorada
seeds/fixed_puzzle.json # Referencia del tablero fijo
build/                  # Recursos de electron-builder
```
