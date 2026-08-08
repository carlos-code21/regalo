const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');
const { crucigrama, trivia } = require('./seeds');
const sinTildes = texto => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '');

function normalizarBanco(database, table, column) {
  const rows = database.prepare(`SELECT id, ${column} FROM ${table}`).all();
  const update = database.prepare(`UPDATE ${table} SET ${column} = ? WHERE id = ?`);
  const normalizar = database.transaction(items => items.forEach(row => update.run(sinTildes(row[column]), row.id)));
  normalizar(rows);
}

function ensureDatabase(userDataDir, resourceBase, name, schema, rows, columns) {
  fs.mkdirSync(userDataDir, { recursive: true });
  const target = path.join(userDataDir, name);
  const bundled = path.join(resourceBase, 'db', name);
  if (!fs.existsSync(target) && fs.existsSync(bundled)) fs.copyFileSync(bundled, target);
  const database = new Database(target);
  database.pragma('journal_mode = WAL');
  database.exec(schema);
  const insert = database.prepare(`INSERT OR IGNORE INTO ${columns.table} (${columns.names}) VALUES (${columns.values})`);
  const seed = database.transaction(items => items.forEach(item => insert.run(...item)));
  seed(rows);
  return database;
}

function createApiState(userDataDir, resourceBase) {
  const crosswordDb = ensureDatabase(userDataDir, resourceBase, 'crucigrama.db', `
    CREATE TABLE IF NOT EXISTS banco_crucigrama (id INTEGER PRIMARY KEY AUTOINCREMENT, palabra TEXT NOT NULL UNIQUE, pista TEXT NOT NULL, categoria TEXT DEFAULT 'Harry Potter');
    CREATE TABLE IF NOT EXISTS progreso_crucigrama (id INTEGER PRIMARY KEY AUTOINCREMENT, fecha DATETIME DEFAULT CURRENT_TIMESTAMP, palabras_completadas INTEGER NOT NULL, tiempo_segundos INTEGER DEFAULT 0);`, crucigrama, { table: 'banco_crucigrama', names: 'palabra,pista,categoria', values: '?,?,?' });
  crosswordDb.prepare("DELETE FROM banco_crucigrama WHERE palabra IN ('FIREBOLT','PORTKEY','PIXIE','GALLETA','WAND','SPELL','POTION','GHOST','CLOAK','SPELLBOOK','BASILISK','PHOENIX','MANDRAKE','CAULDRON','OWLERY','DIARY','GOBLET','PHIAL','HERBLORE','RUNIC','ENCHANT','TROLLS','MUGGLEBORN','SAETADEFUEGO','LIBRODEHECHIZOS')").run();
  const triviaDb = ensureDatabase(userDataDir, resourceBase, 'trivia.db', `
    CREATE TABLE IF NOT EXISTS banco_trivia (id INTEGER PRIMARY KEY AUTOINCREMENT, pregunta TEXT NOT NULL, opcion_a TEXT NOT NULL, opcion_b TEXT NOT NULL, opcion_c TEXT NOT NULL, correcta INTEGER NOT NULL, categoria TEXT DEFAULT 'General');
    CREATE TABLE IF NOT EXISTS progreso_trivia (id INTEGER PRIMARY KEY AUTOINCREMENT, fecha DATETIME DEFAULT CURRENT_TIMESTAMP, preguntas_respondidas INTEGER NOT NULL, aciertos INTEGER NOT NULL, racha_maxima INTEGER NOT NULL);`, trivia, { table: 'banco_trivia', names: 'pregunta,opcion_a,opcion_b,opcion_c,correcta,categoria', values: '?,?,?,?,?,?' });
  const traduccionesTrivia = [
    ['opcion_b', 'Gobstones', 'Snap Explosivo'],
    ['opcion_c', 'Wizard Chess', 'Ajedrez Magico'],
    ['opcion_a', "Marauder's Map", 'Mapa del Merodeador'],
    ['opcion_c', 'Room of Requirement', 'Sala de los Menesteres'],
    ['opcion_c', 'Invisibility Cloak', 'Capa de Invisibilidad'],
    ['opcion_a', "Philosopher's Stone", 'Piedra Filosofal'],
    ['opcion_c', 'Elder Wand', 'Varita de Sauco'],
    ['opcion_b', 'Horcrux', 'Horrocrux'],
    ['opcion_a', 'Firebolt', 'Saeta de Fuego']
  ];
  const migrarTrivia = triviaDb.transaction(items => items.forEach(([columna, antiguo, nuevo]) => triviaDb.prepare(`UPDATE banco_trivia SET ${columna} = ? WHERE ${columna} = ?`).run(nuevo, antiguo)));
  migrarTrivia(traduccionesTrivia);
  normalizarBanco(crosswordDb, 'banco_crucigrama', 'palabra');
  const visitasPath = path.join(userDataDir, 'visitas.txt');
  const increment = Number.parseInt(fs.existsSync(visitasPath) ? fs.readFileSync(visitasPath, 'utf8') : '0', 10) || 0;
  fs.writeFileSync(visitasPath, String(increment + 1), 'utf8');
  let recentTrivia = [];
  let recentCrossword = [];
  const select = (database, sql, params) => database.prepare(sql).all(...params);
  const exclude = ids => ids.length ? ` AND id NOT IN (${ids.map(() => '?').join(',')})` : '';
  return {
    obtenerVisitas: () => Number.parseInt(fs.readFileSync(visitasPath, 'utf8'), 10) || 1,
    obtenerTrivia: cantidad => { let rows = select(triviaDb, `SELECT id,pregunta,opcion_a,opcion_b,opcion_c,correcta,categoria FROM banco_trivia WHERE 1=1${exclude(recentTrivia)} ORDER BY RANDOM() LIMIT ?`, [...recentTrivia, cantidad]); if (rows.length < cantidad) rows = select(triviaDb, 'SELECT id,pregunta,opcion_a,opcion_b,opcion_c,correcta,categoria FROM banco_trivia ORDER BY RANDOM() LIMIT ?', [cantidad]); recentTrivia = rows.map(row => row.id); return rows; },
    guardarTrivia: (respondidas, aciertos, racha) => Boolean(triviaDb.prepare('INSERT INTO progreso_trivia (preguntas_respondidas,aciertos,racha_maxima) VALUES (?,?,?)').run(respondidas, aciertos, racha)),
    obtenerCrucigramaDatos: cantidad => { let rows = select(crosswordDb, `SELECT id,palabra,pista,categoria FROM banco_crucigrama WHERE 1=1${exclude(recentCrossword)} ORDER BY RANDOM() LIMIT ?`, [...recentCrossword, cantidad]); if (rows.length < cantidad) rows = select(crosswordDb, 'SELECT id,palabra,pista,categoria FROM banco_crucigrama ORDER BY RANDOM() LIMIT ?', [cantidad]); recentCrossword = rows.map(row => row.id); return rows; },
    obtenerCrucigramaPalabra: (longitud, condiciones = {}) => { const rows = queryWords(longitud, condiciones, recentCrossword); if (!rows.length) return null; recentCrossword.push(rows[0].id); return rows[0]; },
    obtenerPalabras: (longitud, condiciones = {}, excluirIds = []) => queryWords(longitud, condiciones, excluirIds),
    obtenerTodasLasPalabras: () => {
      let rows = select(crosswordDb, `SELECT id,palabra,pista,categoria FROM banco_crucigrama WHERE 1=1${exclude(recentCrossword)} ORDER BY RANDOM()`, recentCrossword);
      if (!rows.length) rows = select(crosswordDb, 'SELECT id,palabra,pista,categoria FROM banco_crucigrama ORDER BY RANDOM()', []);
      recentCrossword = rows.map(row => row.id);
      return rows;
    },
    obtenerCrucigramaFijo: () => { const file = path.join(resourceBase, 'seeds', 'fixed_puzzle.json'); return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null; },
    guardarCrucigrama: (completadas, tiempo) => Boolean(crosswordDb.prepare('INSERT INTO progreso_crucigrama (palabras_completadas,tiempo_segundos) VALUES (?,?)').run(completadas, tiempo || 0))
  };
  function queryWords(longitud, condiciones, ids) { const filters = Object.entries(condiciones || {}).sort(([a], [b]) => Number(a) - Number(b)).map(([index, letter]) => `SUBSTR(palabra,${Number(index) + 1},1)=?`); const params = [longitud, ...Object.entries(condiciones || {}).sort(([a], [b]) => Number(a) - Number(b)).map(([, letter]) => letter), ...ids]; return select(crosswordDb, `SELECT id,palabra,pista,categoria FROM banco_crucigrama WHERE LENGTH(palabra)=?${filters.length ? ` AND ${filters.join(' AND ')}` : ''}${exclude(ids)} ORDER BY RANDOM() LIMIT 20`, params); }
}

module.exports = { createApiState };