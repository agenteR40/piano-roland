import {
  LECCIONES, NIVELES, nombreNota, esNegra, dedo, crearSesion, tocar, notaEsperada,
  precision, estrellas, registrarResultado, racha,
} from './lessons.js';

const $ = (id) => document.getElementById(id);
const NOTA_MIN = 48; // Do3
const NOTA_MAX = 84; // Do6
const CLAVE_AJUSTES = 'piano-roland-ajustes';
const CLAVE_PERFILES = 'piano-roland-perfiles';
const claveProgreso = (id) => `piano-roland-progreso-${id}`;
const EMOJIS = ['🎹', '🦁', '🐱', '🚀', '🌟', '🦄', '⚽', '🐶'];

let ajustes = leer(CLAVE_AJUSTES) ?? { sistema: 'latino' };
let perfiles = leer(CLAVE_PERFILES) ?? { actual: 'p1', lista: [{ id: 'p1', nombre: 'Papá', emoji: '🎹', leccion: LECCIONES[0].id }] };
// Migración del progreso de la v1 (un solo usuario) al primer perfil.
const viejo = leer('piano-roland-progreso');
if (viejo && !leer(claveProgreso('p1'))) { guardar(claveProgreso('p1'), viejo); localStorage.removeItem('piano-roland-progreso'); }
const perfil = () => perfiles.lista.find((p) => p.id === perfiles.actual) ?? perfiles.lista[0];
let progreso = leer(claveProgreso(perfil().id)) ?? { lecciones: {}, dias: [] };
let sesion = null;
let midiConectado = false;
const teclas = new Map(); // midi -> elemento

function leer(clave) {
  try { return JSON.parse(localStorage.getItem(clave)); } catch { return null; }
}
function guardar(clave, valor) { localStorage.setItem(clave, JSON.stringify(valor)); }

// ---------- Sonido de respaldo (pantalla y «Escuchar») ----------
let audio = null;
function sonar(midi, duracion = 0.5) {
  audio ??= new (window.AudioContext || window.webkitAudioContext)();
  const t = audio.currentTime;
  const f = 440 * 2 ** ((midi - 69) / 12);
  const g = audio.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.3, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + duracion);
  g.connect(audio.destination);
  for (const [mult, vol] of [[1, 1], [2, 0.35], [3, 0.15]]) {
    const o = audio.createOscillator();
    const gv = audio.createGain();
    o.type = 'triangle';
    o.frequency.value = f * mult;
    gv.gain.value = vol;
    o.connect(gv).connect(g);
    o.start(t);
    o.stop(t + duracion + 0.05);
  }
}

// ---------- Teclado ----------
function construirTeclado() {
  const cont = $('teclado');
  cont.innerHTML = '';
  teclas.clear();
  for (let m = NOTA_MIN; m <= NOTA_MAX; m++) {
    const el = document.createElement('div');
    el.className = `tecla ${esNegra(m) ? 'negra' : 'blanca'}${m === 60 ? ' do-central' : ''}`;
    el.dataset.midi = m;
    el.innerHTML = `<span class="dedo"></span><span class="nombre"></span>`;
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      sonar(m);
      notaOn(m);
      setTimeout(() => notaOff(m), 150);
    });
    cont.appendChild(el);
    teclas.set(m, el);
  }
  colocarNegras();
  rotularTeclas();
  // Centrar el Do central en pantallas estrechas.
  requestAnimationFrame(() => {
    const wrap = $('teclado-wrap');
    const doc = teclas.get(60);
    wrap.scrollLeft = doc.offsetLeft - wrap.clientWidth / 2 + doc.offsetWidth * 2;
  });
}

function colocarNegras() {
  const blanca = [...teclas.values()].find((e) => e.classList.contains('blanca'));
  const ancho = blanca.offsetWidth;
  let blancasAntes = 0;
  for (let m = NOTA_MIN; m <= NOTA_MAX; m++) {
    const el = teclas.get(m);
    if (esNegra(m)) el.style.left = `${blancasAntes * ancho - el.offsetWidth / 2}px`;
    else blancasAntes++;
  }
}

function rotularTeclas() {
  for (const [m, el] of teclas) {
    el.querySelector('.nombre').textContent = esNegra(m) ? '' : nombreNota(m, ajustes.sistema);
  }
}

function marcarObjetivo() {
  const esperada = sesion && notaEsperada(sesion);
  for (const [m, el] of teclas) {
    el.classList.toggle('objetivo', m === esperada);
    const d = sesion && dedo(m, sesion.leccion);
    el.querySelector('.dedo').textContent = m === esperada && d ? d : '';
  }
}

function destello(m, clase) {
  const el = teclas.get(m);
  if (!el) return;
  el.classList.add(clase);
  setTimeout(() => el.classList.remove(clase), 300);
}

// ---------- Lección ----------
function cargarLeccion(id) {
  const leccion = LECCIONES.find((l) => l.id === id) ?? LECCIONES[0];
  perfil().leccion = leccion.id;
  guardar(CLAVE_PERFILES, perfiles);
  sesion = crearSesion(leccion);
  $('sel-leccion').value = leccion.id;
  $('explicacion').textContent = leccion.explicacion;
  $('resultado').hidden = true;
  pintarLeccion();
}

function pintarLeccion() {
  const sec = $('secuencia');
  sec.innerHTML = '';
  sesion.leccion.notas.forEach((n, i) => {
    const f = document.createElement('span');
    f.className = 'ficha' + (i < sesion.indice ? ' hecha' : i === sesion.indice && !sesion.terminada ? ' actual' : '');
    f.textContent = nombreNota(n, ajustes.sistema);
    sec.appendChild(f);
  });
  const esperada = notaEsperada(sesion);
  $('nota-objetivo').textContent = esperada == null ? '✓' : nombreNota(esperada, ajustes.sistema);
  const d = esperada != null && dedo(esperada, sesion.leccion);
  $('dedo-objetivo').textContent = d ? `dedo ${d}` : '';
  $('marcador').textContent = `Aciertos ${sesion.aciertos} · Fallos ${sesion.fallos}`;
  marcarObjetivo();
}

function terminar() {
  progreso = registrarResultado(progreso, sesion);
  guardar(claveProgreso(perfil().id), progreso);
  const e = estrellas(sesion);
  const r = $('resultado');
  r.hidden = false;
  r.textContent = `${'★'.repeat(e)}${'☆'.repeat(3 - e)}  Precisión ${precision(sesion)} %. ` +
    (e === 3 ? `¡Perfecto, ${perfil().nombre}! Pasa a la siguiente lección.` : 'Repite hasta conseguir 3 estrellas.');
  if (e === 3) celebrar();
  pintarSelector();
  pintarRacha();
}

// ---------- Notas que llegan (piano o pantalla) ----------
function notaOn(m) {
  teclas.get(m)?.classList.add('pulsada');
  if (!sesion || sesion.terminada) return;
  const { resultado, sesion: nueva } = tocar(sesion, m);
  sesion = nueva;
  const panel = $('panel-leccion');
  panel.classList.remove('flash-ok', 'flash-mal');
  void panel.offsetWidth;
  panel.classList.add(resultado === 'acierto' ? 'flash-ok' : 'flash-mal');
  destello(m, resultado === 'acierto' ? 'bien' : 'mal');
  pintarLeccion();
  if (sesion.terminada) terminar();
}
function notaOff(m) { teclas.get(m)?.classList.remove('pulsada'); }

// ---------- MIDI ----------
function esAndroid() { return /Android/i.test(navigator.userAgent); }

function pintarAyuda() {
  const pasos = esAndroid()
    ? [
        'En el piano: pulsa el botón Bluetooth (se enciende la luz).',
        'Android no siempre muestra los pianos Bluetooth MIDI a Chrome por sí solo: instala una vez la app gratuita «MIDI BLE Connect» de Google Play, ábrela, pulsa «Bluetooth Scan» y elige el RP701.',
        'Vuelve a esta página y pulsa «Conectar piano». Acepta el permiso MIDI.',
        'Alternativa segura: cable USB (USB to Host del piano) + adaptador OTG al teléfono.',
      ]
    : [
        'En el piano: pulsa el botón Bluetooth.',
        'En el Mac: abre «Configuración de Audio MIDI» (Aplicaciones → Utilidades).',
        'Menú Ventana → «Mostrar estudio MIDI» → icono Bluetooth (arriba).',
        'Pulsa «Conectar» junto a RP701 (no lo emparejes desde los ajustes Bluetooth normales).',
        'Vuelve aquí y pulsa «Conectar piano». Acepta el permiso MIDI.',
        'Alternativa: cable USB del puerto «USB to Host» del piano al Mac.',
      ];
  $('ayuda-bt').innerHTML = pasos.map((p) => `<li>${p}</li>`).join('');
}

function ponerEstado(conectado, texto) {
  midiConectado = conectado;
  const el = $('estado-midi');
  el.className = `estado ${conectado ? 'conectado' : 'desconectado'}`;
  el.textContent = texto;
}

function onMidi(ev) {
  const [st, nota, vel] = ev.data;
  const tipo = st & 0xf0;
  if (tipo === 0x90 && vel > 0) notaOn(nota);
  else if (tipo === 0x80 || (tipo === 0x90 && vel === 0)) notaOff(nota);
}

function revisarEntradas(acceso, silencioso = false) {
  const entradas = [...acceso.inputs.values()];
  entradas.forEach((i) => { i.onmidimessage = onMidi; });
  if (entradas.length) {
    ponerEstado(true, `✓ ${entradas.map((i) => i.name).join(', ')}`);
    $('msg-conexion').textContent = 'Piano conectado. ¡Toca la nota amarilla!';
    $('btn-conectar').hidden = true;
  } else {
    ponerEstado(false, 'Piano no conectado');
    if (silencioso) return;
    $('msg-conexion').textContent = 'Chrome no ve ningún piano. Revisa los pasos de abajo y vuelve a pulsar.';
    $('btn-conectar').hidden = false;
  }
}

async function conectar(silencioso = false) {
  if (!navigator.requestMIDIAccess) {
    $('msg-conexion').textContent = 'Este navegador no permite MIDI. Usa Google Chrome (Mac o Android). Mientras tanto puedes practicar tocando las teclas de la pantalla.';
    return;
  }
  try {
    const acceso = await navigator.requestMIDIAccess();
    acceso.onstatechange = () => revisarEntradas(acceso);
    revisarEntradas(acceso, silencioso);
  } catch (e) {
    $('msg-conexion').textContent = `No se pudo acceder al MIDI (${e.name}). Acepta el permiso o revisa que la página se abra con https o localhost.`;
  }
}

// ---------- Escuchar la melodía ----------
async function escuchar() {
  const notas = sesion.leccion.notas;
  for (let i = 0; i < notas.length; i++) {
    setTimeout(() => {
      sonar(notas[i], 0.45);
      destello(notas[i], 'pulsada');
    }, i * 500);
  }
}

// ---------- Selector y racha ----------
function pintarSelector() {
  let num = 0;
  $('sel-leccion').innerHTML = NIVELES.map((nv) => {
    const ops = LECCIONES.filter((l) => l.nivel === nv.id).map((l) => {
      const e = progreso.lecciones[l.id]?.estrellas ?? 0;
      num += 1;
      return `<option value="${l.id}">${num}. ${l.titulo} ${e ? '★'.repeat(e) : ''}</option>`;
    }).join('');
    return `<optgroup label="${nv.titulo}">${ops}</optgroup>`;
  }).join('');
  $('sel-leccion').value = perfil().leccion;
}

// ---------- Perfiles (familia) ----------
function escapar(t) { return t.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`); }
function pintarPerfiles() {
  $('perfiles').innerHTML = perfiles.lista.map((p) =>
    `<button class="perfil${p.id === perfiles.actual ? ' activo' : ''}" data-id="${p.id}">${p.emoji} ${escapar(p.nombre)}</button>`
  ).join('');
}
function cambiarPerfil(id) {
  perfiles.actual = id;
  guardar(CLAVE_PERFILES, perfiles);
  progreso = leer(claveProgreso(id)) ?? { lecciones: {}, dias: [] };
  pintarPerfiles();
  pintarSelector();
  pintarRacha();
  cargarLeccion(perfil().leccion);
}
function anadirPerfil() {
  const nombre = $('nuevo-nombre').value.trim().slice(0, 20);
  if (!nombre) { $('nuevo-nombre').focus(); return; }
  const id = 'p' + Date.now();
  perfiles.lista.push({ id, nombre, emoji: EMOJIS[perfiles.lista.length % EMOJIS.length], leccion: LECCIONES[0].id });
  $('nuevo-nombre').value = '';
  $('form-perfil').open = false;
  cambiarPerfil(id);
}

function celebrar() {
  const c = document.createElement('div');
  c.className = 'fiesta';
  c.textContent = '🎉🌟🎹🌟🎉';
  document.body.appendChild(c);
  setTimeout(() => c.remove(), 1800);
}
function pintarRacha() {
  const n = racha(progreso.dias);
  $('racha').textContent = `🔥 Racha: ${n} ${n === 1 ? 'día' : 'días'}`;
}

// ---------- Instalar como app (PC y Android) ----------
function mostrarInstalar() { if (window.avisoInstalar) $('btn-instalar').hidden = false; }
document.addEventListener('instalable', mostrarInstalar);
$('btn-instalar').addEventListener('click', async () => {
  const aviso = window.avisoInstalar;
  if (!aviso) return;
  aviso.prompt();
  await aviso.userChoice;
  window.avisoInstalar = null;
  $('btn-instalar').hidden = true;
});
window.addEventListener('appinstalled', () => { $('btn-instalar').hidden = true; });

// ---------- Arranque ----------
$('btn-conectar').addEventListener('click', () => conectar());
$('btn-reiniciar').addEventListener('click', () => cargarLeccion(perfil().leccion));
$('btn-escuchar').addEventListener('click', escuchar);
$('sel-leccion').addEventListener('change', (e) => cargarLeccion(e.target.value));
$('perfiles').addEventListener('click', (e) => { const b = e.target.closest('.perfil'); if (b) cambiarPerfil(b.dataset.id); });
$('btn-anadir').addEventListener('click', anadirPerfil);
$('nuevo-nombre').addEventListener('keydown', (e) => { if (e.key === 'Enter') anadirPerfil(); });
$('chk-ingles').checked = ajustes.sistema === 'ingles';
$('chk-ingles').addEventListener('change', (e) => {
  ajustes.sistema = e.target.checked ? 'ingles' : 'latino';
  guardar(CLAVE_AJUSTES, ajustes);
  rotularTeclas();
  pintarLeccion();
});
window.addEventListener('resize', colocarNegras);

mostrarInstalar();
pintarAyuda();
pintarPerfiles();
construirTeclado();
pintarSelector();
pintarRacha();
cargarLeccion(perfil().leccion);
// Si el permiso ya estaba dado, conectar sin pulsar.
navigator.permissions?.query({ name: 'midi' }).then((p) => { if (p.state === 'granted') conectar(true); }).catch(() => {});

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
