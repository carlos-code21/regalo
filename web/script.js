/**
 * script.js - Navegación, Trivia y Crucigrama Dinámico Entrelazado
 */

function shuffleArray(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/* ===================== NAVEGACIÓN ===================== */
const Navegacion = {
  init() {
    document.querySelectorAll('.nav-btn').forEach(btn => {
      btn.addEventListener('click', () => this.cambiarSeccion(btn.dataset.section));
    });
  },
  cambiarSeccion(seccionId) {
    document.querySelectorAll('.panel-section').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    document.getElementById(`seccion-${seccionId}`)?.classList.add('active');
    document.getElementById(`nav-${seccionId}`)?.classList.add('active');
  }
};

/* ===================== MODAL ===================== */
const Modal = {
  mostrar(titulo, mensaje) {
    document.getElementById('modal-titulo').innerText = titulo;
    document.getElementById('modal-mensaje').innerText = mensaje;
    document.getElementById('modal-celebracion').classList.remove('hidden');
  },
  init() {
    document.getElementById('btn-cerrar-modal')?.addEventListener('click', () => {
      document.getElementById('modal-celebracion').classList.add('hidden');
    });
  }
};

/* ===================== TRIVIA ===================== */
const Trivia = {
  preguntas: [],
  indiceActual: 0,
  aciertos: 0,
  racha: 0,
  rachaMax: 0,

  async inicializar() {
    document.getElementById('btn-reiniciar-trivia')?.addEventListener('click', () => this.cargarNuevaPartida());
    document.getElementById('btn-actualizar-trivia')?.addEventListener('click', () => this.cargarNuevaPartida());
    await this.cargarNuevaPartida();
  },

  async cargarNuevaPartida() {
    const status = document.getElementById('trivia-status');
    const controls = document.getElementById('trivia-controls');
    if (status) status.innerText = "Consultando la varita magica...";
    if (controls) controls.classList.add('hidden');

    this.indiceActual = 0;
    this.aciertos = 0;
    this.racha = 0;
    this.rachaMax = 0;

    try {
      const cantidadTrivia = 20;
      let crudas;
      const preguntasFallback = [
        { pregunta: "Que hechizo se utiliza para abrir puertas cerradas?", opcion_a: "Alohomora", opcion_b: "Lumos", opcion_c: "Expelliarmus", correcta: 0 },
        { pregunta: "Como se llama la lechuza de Harry?", opcion_a: "Errol", opcion_b: "Hedwig", opcion_c: "Pigwidgeon", correcta: 1 },
        { pregunta: "Cual es el nombre de la escuela de magia de Harry?", opcion_a: "Beauxbatons", opcion_b: "Ilvermorny", opcion_c: "Hogwarts", correcta: 2 },
        { pregunta: "Que deporte magico se juega en escobas?", opcion_a: "Quidditch", opcion_b: "Snap Explosivo", opcion_c: "Ajedrez Magico", correcta: 0 },
        { pregunta: "Quien es el padrino de Harry?", opcion_a: "Sirius Black", opcion_b: "Severus Snape", opcion_c: "Albus Dumbledore", correcta: 0 },
        { pregunta: "Que criatura se esconde en la Camara de los Secretos?", opcion_a: "Dragon", opcion_b: "Basilisco", opcion_c: "Trol", correcta: 1 },
        { pregunta: "Que hechizo se usa para desarmar?", opcion_a: "Riddikulus", opcion_b: "Expelliarmus", opcion_c: "Stupefy", correcta: 1 },
        { pregunta: "Como se llama el mapa magico de Hogwarts?", opcion_a: "Mapa del Merodeador", opcion_b: "Pensadero", opcion_c: "Sala de los Menesteres", correcta: 0 },
        { pregunta: "Cual es el verdadero nombre de Lord Voldemort?", opcion_a: "Tom Riddle", opcion_b: "Lucius Malfoy", opcion_c: "Gellert Grindelwald", correcta: 0 },
        { pregunta: "Que conjuro protege contra los Dementores?", opcion_a: "Patronus", opcion_b: "Horrocrux", opcion_c: "Capa de Invisibilidad", correcta: 0 },
        { pregunta: "Cual es la casa de Harry en Hogwarts?", opcion_a: "Gryffindor", opcion_b: "Slytherin", opcion_c: "Hufflepuff", correcta: 0 },
        { pregunta: "Quien es la bibliotecaria de Hogwarts?", opcion_a: "Madame Pince", opcion_b: "Madam Pomfrey", opcion_c: "Profesora McGonagall", correcta: 0 },
        { pregunta: "Que hechizo produce luz en la punta de la varita?", opcion_a: "Nox", opcion_b: "Lumos", opcion_c: "Accio", correcta: 1 },
        { pregunta: "Que objeto protege contra los Dementores?", opcion_a: "Patronus", opcion_b: "Horrocrux", opcion_c: "Capa de Invisibilidad", correcta: 0 },
        { pregunta: "Que familia es famosa por su casa verde?", opcion_a: "Slytherin", opcion_b: "Ravenclaw", opcion_c: "Gryffindor", correcta: 0 },
        { pregunta: "Quien tiene cicatriz en forma de rayo?", opcion_a: "Harry Potter", opcion_b: "Neville Longbottom", opcion_c: "Draco Malfoy", correcta: 0 },
        { pregunta: "Que personaje es un elfo domestico libre?", opcion_a: "Kreacher", opcion_b: "Dobby", opcion_c: "Winky", correcta: 1 },
        { pregunta: "Cual es el nombre del profesor de Pociones?", opcion_a: "Severus Snape", opcion_b: "Remus Lupin", opcion_c: "Minerva McGonagall", correcta: 0 },
        { pregunta: "Cual es la piedra que concede la inmortalidad?", opcion_a: "Piedra Filosofal", opcion_b: "Piedra de la Resurreccion", opcion_c: "Varita de Sauco", correcta: 0 },
        { pregunta: "Quien dijo la frase 'Siempre'?", opcion_a: "Dumbledore", opcion_b: "Snape", opcion_c: "Sirius", correcta: 1 }
      ];

      if (window.api) {
        crudas = await window.api.obtener_trivia(cantidadTrivia);
      } else {
        crudas = preguntasFallback;
      }

      if (!Array.isArray(crudas)) {
        crudas = preguntasFallback;
      }
      if (crudas.length < cantidadTrivia) {
        const extras = preguntasFallback.filter(p => !crudas.some(q => q.pregunta === p.pregunta));
        crudas = crudas.concat(extras).slice(0, cantidadTrivia);
      }

      this.preguntas = crudas.map(q => this.mezclarOpciones(q));
      if (status) status.innerText = "";
      this.mostrarPregunta();
    } catch (e) {
      console.error("Error cargando trivia:", e);
      if (status) status.innerText = "No se pudo cargar la trivia.";
    }
  },

  mezclarOpciones(q) {
    const opciones = [
      { texto: q.opcion_a, esCorrecta: q.correcta === 0 },
      { texto: q.opcion_b, esCorrecta: q.correcta === 1 },
      { texto: q.opcion_c, esCorrecta: q.correcta === 2 }
    ];
    const mezcladas = shuffleArray(opciones);
    return {
      pregunta: q.pregunta,
      opciones: mezcladas.map(m => m.texto),
      correcta: mezcladas.findIndex(m => m.esCorrecta)
    };
  },

  mostrarPregunta() {
    const progreso = document.getElementById('question-progress');
    const pregunta = document.getElementById('question-display');
    const contenedorOpciones = document.getElementById('options-grid');
    if (!pregunta || !contenedorOpciones) return;

    const q = this.preguntas[this.indiceActual];
    if (progreso) progreso.innerText = `Pregunta ${this.indiceActual + 1} de ${this.preguntas.length}`;
    pregunta.innerText = q.pregunta;
    contenedorOpciones.innerHTML = "";

    q.opciones.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.className = 'option-btn';
      btn.setAttribute('aria-label', `Opción ${idx + 1}: ${opt}`);
      btn.innerText = opt;
      btn.addEventListener('click', () => this.verificarRespuesta(idx));
      contenedorOpciones.appendChild(btn);
    });
  },

  async verificarRespuesta(seleccionada) {
    const status = document.getElementById('trivia-status');
    const q = this.preguntas[this.indiceActual];
    const botones = document.querySelectorAll('.option-btn');

    botones.forEach((b, idx) => {
      b.disabled = true;
      if (idx === q.correcta) b.classList.add('correcta');
      if (idx === seleccionada && seleccionada !== q.correcta) b.classList.add('incorrecta');
    });

    if (seleccionada === q.correcta) {
      this.aciertos++;
      this.racha++;
      if (this.racha > this.rachaMax) this.rachaMax = this.racha;
      if (status) status.innerText = "¡Correcto! ⚡";
    } else {
      this.racha = 0;
      if (status) status.innerText = "Un duendecillo confundio tu respuesta 🧙‍♂️";
    }

    this.indiceActual++;

    setTimeout(async () => {
      if (this.indiceActual < this.preguntas.length) {
        this.mostrarPregunta();
        if (status) status.innerText = "";
      } else {
        await this.finalizar();
      }
    }, 1200);
  },

  async finalizar() {
    const status = document.getElementById('trivia-status');
    const total = this.preguntas.length;

    let mensaje;
    if (this.aciertos === total) mensaje = "¡Perfecto! Eres un mago o bruja de honor. ⚡✨";
    else if (this.aciertos >= total / 2) mensaje = "¡Muy bien! Conoces bastante el mundo magico. 🪄";
    else mensaje = "¡Buen intento! Toca repasar un poco. 📖";

    if (status) status.innerText = `Aciertos: ${this.aciertos}/${total}`;
    document.getElementById('trivia-controls')?.classList.remove('hidden');

    if (window.api) {
      await window.api.guardar_trivia(total, this.aciertos, this.rachaMax);
    }

    Modal.mostrar("¡Partida Completada! 🔮", `${mensaje} Obtuviste ${this.aciertos} de ${total} con una racha maxima de ${this.rachaMax}.`);
  }
};


const Crucigrama = {
  layout: null,
  timerInterval: null,
  segundos: 0,
  palabraActiva: null,
  pistasUsadas: 0,
  maxPistas: 3,

  async inicializar() {
    document.getElementById('btn-verificar-crucigrama')?.addEventListener('click', () => this.verificar());
    document.getElementById('btn-pista-crucigrama')?.addEventListener('click', () => this.revelarPista());
    document.getElementById('btn-reiniciar-crucigrama')?.addEventListener('click', () => this.cargarPartida());
    await this.cargarPartida();
  },

  async cargarPartida() {
    const status = document.getElementById('crucigrama-status');
    if (status) status.innerText = "Preparando el tablero magico...";
    console.log('[Crucigrama] iniciar cargarPartida');

    let layout = null;
    try {
      layout = await this.generarLayoutDinamico();
    } catch (error) {
      console.error('Error generando crucigrama dinamico:', error);
    }

    if (!layout) {
      console.warn('Fallo la generación dinámica del crucigrama.');
      if (status) status.innerText = "No se pudo preparar el crucigrama. Intenta comenzar otra ronda.";
      return;
    }

    this.layout = layout;
    this.palabraActiva = null;
    this.pistasUsadas = 0;
    this.render();
    if (status) status.innerText = "El progreso se reinicia al comenzar otra ronda.";
    this.iniciarTimer();
  },

  obtenerPosiciones(slot) {
    return Array.from({ length: slot.longitud }, (_, i) => ({
      row: slot.orientacion === 'H' ? slot.fila : slot.fila + i,
      col: slot.orientacion === 'H' ? slot.columna + i : slot.columna,
      index: i
    }));
  },

  async generarLayoutDinamico() {
    const banco = await this.obtenerBancoCrucigrama();
    if (banco.length < 12) throw new Error('El banco no tiene suficientes palabras');

    let mejor = null;
    for (let intento = 0; intento < 10; intento++) {
      const layout = this.crearIntentoLayout(shuffleArray(banco));
      if (!mejor || layout.palabras.length > mejor.palabras.length ||
        (layout.palabras.length === mejor.palabras.length && layout.intersecciones > mejor.intersecciones)) {
        mejor = layout;
      }
      if (mejor.palabras.length >= 16 && mejor.intersecciones >= 18) break;
    }
    if (!mejor || mejor.palabras.length < 12) throw new Error('No se pudo construir una malla suficiente');
    return mejor;
  },

  async obtenerBancoCrucigrama() {
    let banco = [];
    if (window.api?.obtener_palabras_crucigrama_todas) banco = await window.api.obtener_palabras_crucigrama_todas();
    return (Array.isArray(banco) ? banco : []).map(p => ({
      ...p,
      palabra: p.palabra.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase()
    })).filter(p => p.palabra.length >= 3 && p.palabra.length <= 10);
  },

  crearIntentoLayout(banco) {
    const filas = 14;
    const cols = 20;
    const palabras = [];
    const ocupadas = new Map();
    const ordenadas = shuffleArray(banco).sort((a, b) => b.palabra.length - a.palabra.length);
    const primera = ordenadas[0];
    this.colocarPalabra(primera, 6, Math.max(0, Math.floor((cols - primera.palabra.length) / 2)), 'H', palabras, ocupadas);

    for (const candidata of ordenadas.slice(1)) {
      if (palabras.some(p => p.id === candidata.id)) continue;
      const opciones = this.buscarColocaciones(candidata, palabras, ocupadas, filas, cols);
      if (!opciones.length) continue;
      opciones.sort((a, b) => b.puntuacion - a.puntuacion);
      const elegida = opciones[Math.floor(Math.random() * Math.min(3, opciones.length))];
      this.colocarPalabra(candidata, elegida.fila, elegida.columna, elegida.orientacion, palabras, ocupadas);
      if (palabras.length === 16) break;
    }

    return { grid: this.construirGrid(palabras, filas, cols), palabras, filas, cols, intersecciones: this.contarCruces(palabras) };
  },

  buscarColocaciones(candidata, palabras, ocupadas, filas, cols) {
    const opciones = [];
    const vistas = new Set();
    for (const existente of palabras) {
      for (const [indiceExistente, letraExistente] of [...existente.palabra].entries()) {
        for (const [indiceNueva, letraNueva] of [...candidata.palabra].entries()) {
          if (letraExistente !== letraNueva) continue;
          const orientacion = existente.orientacion === 'H' ? 'V' : 'H';
          const fila = orientacion === 'H' ? existente.fila + indiceExistente : existente.fila - indiceNueva;
          const columna = orientacion === 'H' ? existente.columna - indiceNueva : existente.columna + indiceExistente;
          const clave = `${fila},${columna},${orientacion}`;
          if (!vistas.has(clave) && this.esColocacionValida(candidata, fila, columna, orientacion, ocupadas, filas, cols)) {
            vistas.add(clave);
            const cruces = this.contarCrucesColocacion(candidata, fila, columna, orientacion, ocupadas);
            const distancia = Math.abs(fila - 6) + Math.abs(columna - 7);
            opciones.push({ fila, columna, orientacion, puntuacion: cruces * 20 - distancia + Math.random() });
          }
        }
      }
    }
    return opciones;
  },

  esColocacionValida(palabra, fila, columna, orientacion, ocupadas, filas, cols) {
    const posiciones = Array.from({ length: palabra.palabra.length }, (_, i) => ({
      row: orientacion === 'H' ? fila : fila + i,
      col: orientacion === 'H' ? columna + i : columna,
      letra: palabra.palabra[i]
    }));
    if (posiciones.some(pos => pos.row < 0 || pos.row >= filas || pos.col < 0 || pos.col >= cols)) return false;
    let cruces = 0;
    for (const pos of posiciones) {
      const ocupada = ocupadas.get(`${pos.row},${pos.col}`);
      if (ocupada && ocupada.letra !== pos.letra) return false;
      if (ocupada) {
        cruces++;
        continue;
      }
      const lateral = orientacion === 'H' ? [[pos.row - 1, pos.col], [pos.row + 1, pos.col]] : [[pos.row, pos.col - 1], [pos.row, pos.col + 1]];
      if (lateral.some(([row, col]) => ocupadas.has(`${row},${col}`))) return false;
    }
    const antes = orientacion === 'H' ? [fila, columna - 1] : [fila - 1, columna];
    const despues = orientacion === 'H' ? [fila, columna + palabra.palabra.length] : [fila + palabra.palabra.length, columna];
    if (ocupadas.has(`${antes[0]},${antes[1]}`) || ocupadas.has(`${despues[0]},${despues[1]}`)) return false;
    return cruces > 0;
  },

  colocarPalabra(palabra, fila, columna, orientacion, palabras, ocupadas) {
    const slot = { ...palabra, id: `${palabra.id}-${orientacion}-${palabras.length}`, fila, columna, orientacion, longitud: palabra.palabra.length };
    palabras.push(slot);
    this.obtenerPosiciones(slot).forEach(pos => ocupadas.set(`${pos.row},${pos.col}`, { letra: slot.palabra[pos.index] }));
  },

  contarCrucesColocacion(palabra, fila, columna, orientacion, ocupadas) {
    return this.obtenerPosiciones({ palabra: palabra.palabra, fila, columna, orientacion, longitud: palabra.palabra.length })
      .filter(pos => ocupadas.has(`${pos.row},${pos.col}`)).length;
  },

  contarCruces(palabras) {
    const celdas = new Map();
    palabras.forEach(p => this.obtenerPosiciones(p).forEach(pos => {
      const clave = `${pos.row},${pos.col}`;
      celdas.set(clave, (celdas.get(clave) || 0) + 1);
    }));
    return [...celdas.values()].filter(cantidad => cantidad > 1).length;
  },

  construirGrid(palabrasAsignadas, filas, cols) {
    const grid = Array.from({ length: filas }, () => Array.from({ length: cols }, () => ''));
    palabrasAsignadas.forEach(slot => {
      for (let i = 0; i < slot.palabra.length; i++) {
        const row = slot.orientacion === 'H' ? slot.fila : slot.fila + i;
        const col = slot.orientacion === 'H' ? slot.columna + i : slot.columna;
        grid[row][col] = slot.palabra[i];
      }
    });
    return grid;
  },

  render() {
    const contenedor = document.getElementById('crossword-grid');
    const clueH = document.getElementById('clues-horizontal');
    const clueV = document.getElementById('clues-vertical');
    if (!contenedor || !clueH || !clueV || !this.layout) return;

    contenedor.innerHTML = "";
    clueH.innerHTML = "";
    clueV.innerHTML = "";
    this.actualizarProgreso();
    this.actualizarBotonPista();
    contenedor.style.gridTemplateColumns = `repeat(${this.layout.cols}, var(--cw-cell-size))`;
    contenedor.style.gridTemplateRows = `repeat(${this.layout.filas}, var(--cw-cell-size))`;

    const ordenLectura = [...this.layout.palabras].sort((a, b) => a.fila - b.fila || a.columna - b.columna || a.orientacion.localeCompare(b.orientacion));
    const mapaNumeros = {};
    let contador = 1;
    ordenLectura.forEach(p => {
      const key = `${p.fila},${p.columna}`;
      if (!mapaNumeros[key]) mapaNumeros[key] = contador++;
      p.numero = mapaNumeros[key];
    });

    for (let r = 0; r < this.layout.filas; r++) {
      for (let c = 0; c < this.layout.cols; c++) {
        const letra = this.layout.grid[r][c];
        const celda = document.createElement('div');
        celda.className = 'cw-cell';

        if (letra === '') {
          celda.classList.add('blocked');
        } else {
          celda.classList.add('filled');
          const key = `${r},${c}`;
          if (mapaNumeros[key]) {
            const num = document.createElement('span');
            num.className = 'cell-number';
            num.innerText = mapaNumeros[key];
            celda.appendChild(num);
          }
          const input = document.createElement('input');
          input.maxLength = 1;
          input.dataset.fila = r;
          input.dataset.col = c;
          input.dataset.correcta = letra;
          input.tabIndex = r * this.layout.cols + c + 1;
          input.addEventListener('keydown', e => this.manejarTeclado(e, r, c));
          input.addEventListener('input', e => this.manejarInput(e, r, c));
          input.addEventListener('focus', () => this.resaltar(r, c));
          input.addEventListener('click', () => this.resaltar(r, c, true));
          celda.appendChild(input);
        }
        contenedor.appendChild(celda);
      }
    }

    ordenLectura.forEach(p => {
      const li = document.createElement('li');
      li.id = `clue-${p.id}-${p.orientacion}`;
      li.className = 'clue-item';
      li.innerText = `${p.numero}. ${p.pista}`;
      (p.orientacion === 'H' ? clueH : clueV).appendChild(li);
    });
  },

  resaltar(fila, col, alternar = false) {
    const candidatos = this.layout.palabras.filter(p => this.obtenerPosiciones(p).some(pos => pos.row === fila && pos.col === col));
    if (!candidatos.length) return;
    let siguiente = candidatos.find(p => p.orientacion === 'H') || candidatos[0];
    const activa = this.palabraActiva && candidatos.find(p => p.id === this.palabraActiva.id && p.orientacion === this.palabraActiva.orientacion);
    if (activa && !alternar) siguiente = activa;
    if (activa && alternar) siguiente = candidatos[(candidatos.indexOf(activa) + 1) % candidatos.length];
    this.palabraActiva = { id: siguiente.id, orientacion: siguiente.orientacion };
    document.querySelectorAll('.cw-cell').forEach(c => c.classList.remove('highlight'));
    document.querySelectorAll('.cw-cell').forEach(c => c.classList.remove('active-cell'));
    document.querySelectorAll('.clue-item').forEach(li => li.classList.remove('active'));

    this.obtenerPosiciones(siguiente).forEach(pos => document.querySelector(`.cw-cell input[data-fila="${pos.row}"][data-col="${pos.col}"]`)?.parentElement.classList.add('highlight'));
    document.querySelector(`.cw-cell input[data-fila="${fila}"][data-col="${col}"]`)?.parentElement.classList.add('active-cell');
    document.getElementById(`clue-${siguiente.id}-${siguiente.orientacion}`)?.classList.add('active');
  },

  manejarTeclado(e, r, c) {
    if (e.key.length === 1 && !/^[a-zA-ZñÑ]$/.test(e.key)) {
      e.preventDefault();
      return;
    }
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
      e.preventDefault();
      const delta = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
      this.resaltar(r, c);
      document.querySelector(`.cw-cell input[data-fila="${r + delta[0]}"][data-col="${c + delta[1]}"]`)?.focus();
      return;
    }
    if (e.key === 'Tab' || e.key === 'Enter') {
      e.preventDefault();
      this.siguientePalabra();
      return;
    }
    if (e.key === 'Backspace') {
      e.preventDefault();
      if (e.target.value) e.target.value = '';
      else this.navegar(r, c, -1);
    }
  },

  manejarInput(e, r, c) {
    e.target.value = e.target.value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
    this.marcarPalabraCompleta(r, c);
    this.actualizarProgreso();
    if (e.target.value.length === 1) this.navegar(r, c, 1);
  },

  navegar(r, c, direccion) {
    const p = this.layout.palabras.find(slot => slot.id === this.palabraActiva?.id && slot.orientacion === this.palabraActiva?.orientacion);
    if (!p) return;
    const indice = this.obtenerPosiciones(p).findIndex(pos => pos.row === r && pos.col === c);
    const nuevoIndice = indice + direccion;
    if (nuevoIndice >= 0 && nuevoIndice < p.palabra.length) {
      const siguiente = this.obtenerPosiciones(p)[nuevoIndice];
      document.querySelector(`.cw-cell input[data-fila="${siguiente.row}"][data-col="${siguiente.col}"]`)?.focus();
    } else if (direccion > 0) {
      this.siguientePalabra();
    }
  },

  siguientePalabra() {
    const palabras = [...this.layout.palabras].sort((a, b) => a.fila - b.fila || a.columna - b.columna || a.orientacion.localeCompare(b.orientacion));
    const indiceActual = palabras.findIndex(p => p.id === this.palabraActiva?.id && p.orientacion === this.palabraActiva?.orientacion);
    const siguiente = palabras[(indiceActual + 1 + palabras.length) % palabras.length];
    const vacia = this.obtenerPosiciones(siguiente).find(pos => {
      const input = document.querySelector(`.cw-cell input[data-fila="${pos.row}"][data-col="${pos.col}"]`);
      return !input?.value;
    }) || this.obtenerPosiciones(siguiente)[0];
    this.resaltar(vacia.row, vacia.col);
    document.querySelector(`.cw-cell input[data-fila="${vacia.row}"][data-col="${vacia.col}"]`)?.focus();
  },

  marcarPalabraCompleta(fila, col) {
    this.layout.palabras
      .filter(p => this.obtenerPosiciones(p).some(pos => pos.row === fila && pos.col === col))
      .forEach(p => {
        const completa = this.obtenerPosiciones(p).every(pos => {
          const input = document.querySelector(`.cw-cell input[data-fila="${pos.row}"][data-col="${pos.col}"]`);
          return input?.value === p.palabra[pos.index];
        });
        this.obtenerPosiciones(p).forEach(pos => {
          document.querySelector(`.cw-cell input[data-fila="${pos.row}"][data-col="${pos.col}"]`)?.parentElement.classList.toggle('correct', completa);
        });
      });
  },

  actualizarProgreso() {
    if (!this.layout) return;
    const completas = this.layout.palabras.filter(p => this.obtenerPosiciones(p).every(pos => {
      const input = document.querySelector(`.cw-cell input[data-fila="${pos.row}"][data-col="${pos.col}"]`);
      return input?.value === p.palabra[pos.index];
    })).length;
    const progreso = document.getElementById('crucigrama-progreso');
    if (progreso) progreso.innerText = `${completas} / ${this.layout.palabras.length} palabras`;
  },

  actualizarBotonPista() {
    const boton = document.getElementById('btn-pista-crucigrama');
    if (!boton) return;
    const restantes = this.maxPistas - this.pistasUsadas;
    boton.disabled = restantes === 0;
    boton.innerText = restantes ? `Revelar letra (${restantes})` : 'Sin pistas';
  },

  revelarPista() {
    if (!this.layout || this.pistasUsadas >= this.maxPistas) return;
    const candidatas = this.palabraActiva ? [this.layout.palabras.find(p => p.id === this.palabraActiva.id && p.orientacion === this.palabraActiva.orientacion)] : [];
    const palabras = [...candidatas.filter(Boolean), ...this.layout.palabras];
    const palabra = palabras.find(p => this.obtenerPosiciones(p).some(pos => {
      const input = document.querySelector(`.cw-cell input[data-fila="${pos.row}"][data-col="${pos.col}"]`);
      return !input?.value;
    }));
    if (!palabra) return;
    const posicion = this.obtenerPosiciones(palabra).find(pos => !document.querySelector(`.cw-cell input[data-fila="${pos.row}"][data-col="${pos.col}"]`)?.value);
    const input = document.querySelector(`.cw-cell input[data-fila="${posicion.row}"][data-col="${posicion.col}"]`);
    if (!input) return;
    input.value = palabra.palabra[posicion.index];
    this.pistasUsadas++;
    this.marcarPalabraCompleta(posicion.row, posicion.col);
    this.actualizarProgreso();
    this.actualizarBotonPista();
    input.focus();
  },

  iniciarTimer() {
    clearInterval(this.timerInterval);
    this.segundos = 0;
    this.timerInterval = setInterval(() => {
      this.segundos++;
      const m = String(Math.floor(this.segundos / 60)).padStart(2, '0');
      const s = String(this.segundos % 60).padStart(2, '0');
      const el = document.getElementById('crucigrama-timer');
      if (el) el.innerText = `${m}:${s}`;
    }, 1000);
  },

  async verificar() {
    let correctas = 0;
    const total = this.layout.palabras.length;

    this.layout.palabras.forEach(p => {
      let ok = true;
      for (let k = 0; k < p.palabra.length; k++) {
        const r = p.orientacion === 'H' ? p.fila : p.fila + k;
        const c = p.orientacion === 'H' ? p.columna + k : p.columna;
        const input = document.querySelector(`.cw-cell input[data-fila="${r}"][data-col="${c}"]`);
        const esCorrecta = input && input.value === p.palabra[k];
        input?.parentElement.classList.toggle('correct', !!esCorrecta);
        input?.parentElement.classList.toggle('incorrect', !esCorrecta && !!input?.value);
        input?.parentElement.classList.remove('feedback-correct', 'feedback-incorrect');
        if (esCorrecta) input?.parentElement.classList.add('feedback-correct');
        else if (input?.value) input?.parentElement.classList.add('feedback-incorrect');
        if (!esCorrecta) ok = false;
      }
      if (ok) correctas++;
    });
    this.actualizarProgreso();

    const status = document.getElementById('crucigrama-status');
    if (correctas === total) {
      clearInterval(this.timerInterval);
      if (status) status.innerText = "¡Crucigrama perfecto! Todas las palabras calzan ✨";
      if (window.api) {
        await window.api.guardar_crucigrama(total, this.segundos);
      }
      Modal.mostrar("¡Crucigrama Resuelto! 🧩", `Descifraste las ${total} palabras magicas en ${document.getElementById('crucigrama-timer').innerText}.`);
    } else if (status) {
      status.innerText = `Llevas ${correctas} de ${total} palabras correctas. ¡Sigue intentando!`;
    }
  }
};

/* ===================== INICIALIZACIÓN ===================== */
document.addEventListener('DOMContentLoaded', () => {
  Navegacion.init();
  Modal.init();
  Trivia.inicializar();
  Crucigrama.inicializar();

  setTimeout(async () => {
    if (window.api) {
      const visitas = await window.api.obtener_visitas();
      const badge = document.getElementById('visitas-badge');
      if (badge) badge.innerText = `✨ Esta es tu visita mágica N° ${visitas} ✨`;
    }
  }, 400);
});