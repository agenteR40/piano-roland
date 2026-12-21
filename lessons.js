// Lógica pura de las lecciones (sin DOM): se prueba con `node --test`.

export const NOMBRES_LATINOS = ['Do', 'Do#', 'Re', 'Re#', 'Mi', 'Fa', 'Fa#', 'Sol', 'Sol#', 'La', 'La#', 'Si'];
export const NOMBRES_INGLESES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

// MIDI 60 = Do central (C4).
export function nombreNota(midi, sistema = 'latino') {
  const tabla = sistema === 'ingles' ? NOMBRES_INGLESES : NOMBRES_LATINOS;
  return tabla[((midi % 12) + 12) % 12];
}

export function esNegra(midi) {
  return [1, 3, 6, 8, 10].includes(((midi % 12) + 12) % 12);
}

// Posiciones de mano: nota MIDI -> dedo (1 = pulgar … 5 = meñique).
const POS_DO_DERECHA = { 60: 1, 62: 2, 64: 3, 65: 4, 67: 5 };
const POS_DO_IZQUIERDA = { 48: 5, 50: 4, 52: 3, 53: 2, 55: 1 };
const POS_SOL_DERECHA = { 67: 1, 69: 2, 71: 3, 72: 4, 74: 5 };

// Dedo para una nota dentro de una lección (null si la lección no indica dedos).
export function dedo(midi, leccion = null) {
  const pos = leccion ? leccion.posicion : POS_DO_DERECHA;
  return pos?.[midi] ?? null;
}

// Do3..Do6 en teclas blancas (las únicas que usan las lecciones de momento).
const C3 = 48, D3 = 50, E3 = 52, F3 = 53, G3 = 55;
const C = 60, D = 62, E = 64, F = 65, G = 67, A = 69, B = 71;
const C5 = 72, D5 = 74, E5 = 76, F5 = 77, G5 = 79;

export const NIVELES = [
  { id: 1, titulo: 'Nivel 1 · Mano derecha (posición de Do)' },
  { id: 2, titulo: 'Nivel 2 · Mano izquierda' },
  { id: 3, titulo: 'Nivel 3 · Mano derecha (posición de Sol)' },
  { id: 4, titulo: 'Nivel 4 · Canciones moviendo la mano' },
];

export const LECCIONES = [
  // ---- Nivel 1 ----
  {
    id: 'do-central', nivel: 1, posicion: POS_DO_DERECHA,
    titulo: 'Encuentra el Do central',
    explicacion: 'El Do central está justo a la izquierda de un grupo de 2 teclas negras, más o menos en el centro del piano. Tócalo con el pulgar de la mano derecha (dedo 1).',
    notas: [C, C, C, C],
  },
  {
    id: 'cinco-dedos', nivel: 1, posicion: POS_DO_DERECHA,
    titulo: 'Los 5 dedos: Do Re Mi Fa Sol',
    explicacion: 'Pon un dedo en cada tecla blanca desde el Do central: pulgar=Do, índice=Re, medio=Mi, anular=Fa, meñique=Sol. Sube y baja sin mover la mano.',
    notas: [C, D, E, F, G, F, E, D, C],
  },
  {
    id: 'saltos', nivel: 1, posicion: POS_DO_DERECHA,
    titulo: 'Saltos: Do Mi Sol',
    explicacion: 'Misma posición de mano. Ahora saltas una tecla: dedos 1, 3 y 5. Es la base de los acordes.',
    notas: [C, E, G, E, C, E, G, E, C],
  },
  {
    id: 'juego-do-sol', nivel: 1, posicion: POS_DO_DERECHA, aleatorio: { notas: [C, D, E, F, G], cantidad: 12 },
    titulo: '🎮 Juego: encuentra la nota (Do a Sol)',
    explicacion: 'La app elige notas al azar. ¡Encuéntralas lo más rápido posible! Cada vez que entras, salen notas distintas.',
    notas: [],
  },
  {
    id: 'martinillo', nivel: 1, posicion: POS_DO_DERECHA,
    titulo: 'Martinillo (Frère Jacques)',
    explicacion: 'Tu primera canción. Misma posición de 5 dedos. Si fallas, la app espera a que toques la nota correcta.',
    notas: [C, D, E, C, C, D, E, C, E, F, G, E, F, G],
  },
  {
    id: 'mary', nivel: 1, posicion: POS_DO_DERECHA,
    titulo: 'María tenía un corderito',
    explicacion: 'Canción tradicional, solo con Do, Re, Mi y Sol. Ve despacio: primero acertar, luego velocidad.',
    notas: [E, D, C, D, E, E, E, D, D, D, E, G, G, E, D, C, D, E, E, E, E, D, D, E, D, C],
  },
  {
    id: 'himno-alegria', nivel: 1, posicion: POS_DO_DERECHA,
    titulo: 'Himno de la alegría (Beethoven)',
    explicacion: 'La melodía más famosa para empezar. Las 5 notas de siempre: Do Re Mi Fa Sol.',
    notas: [E, E, F, G, G, F, E, D, C, C, D, E, E, D, D, E, E, F, G, G, F, E, D, C, C, D, E, D, C, C],
  },
  // ---- Nivel 2 ----
  {
    id: 'do-grave', nivel: 2, posicion: POS_DO_IZQUIERDA,
    titulo: 'Do grave con la mano izquierda',
    explicacion: 'Baja 8 teclas blancas desde el Do central: ese es el Do grave. En la mano izquierda los dedos se cuentan igual (pulgar = 1), así que el Do grave se toca con el meñique (dedo 5).',
    notas: [C3, C3, C3, C3],
  },
  {
    id: 'cinco-dedos-izq', nivel: 2, posicion: POS_DO_IZQUIERDA,
    titulo: '5 dedos con la mano izquierda',
    explicacion: 'Meñique en el Do grave y un dedo por tecla hasta el Sol: meñique=Do, anular=Re, medio=Mi, índice=Fa, pulgar=Sol.',
    notas: [C3, D3, E3, F3, G3, F3, E3, D3, C3],
  },
  {
    id: 'juego-izq', nivel: 2, posicion: POS_DO_IZQUIERDA, aleatorio: { notas: [C3, D3, E3, F3, G3], cantidad: 12 },
    titulo: '🎮 Juego: notas con la mano izquierda',
    explicacion: 'Notas al azar entre el Do grave y el Sol grave. Solo mano izquierda.',
    notas: [],
  },
  {
    id: 'martinillo-izq', nivel: 2, posicion: POS_DO_IZQUIERDA,
    titulo: 'Martinillo con la mano izquierda',
    explicacion: 'La misma canción del nivel 1, ahora con la mano izquierda. Cuesta más: ¡es normal!',
    notas: [C3, D3, E3, C3, C3, D3, E3, C3, E3, F3, G3, E3, F3, G3],
  },
  // ---- Nivel 3 ----
  {
    id: 'cinco-dedos-sol', nivel: 3, posicion: POS_SOL_DERECHA,
    titulo: 'Posición de Sol: Sol La Si Do Re',
    explicacion: 'Mueve la mano derecha: el pulgar va al Sol (5 teclas blancas a la derecha del Do central). Un dedo por tecla: Sol, La, Si, Do, Re.',
    notas: [G, A, B, C5, D5, C5, B, A, G],
  },
  {
    id: 'juego-sol', nivel: 3, posicion: POS_SOL_DERECHA, aleatorio: { notas: [G, A, B, C5, D5], cantidad: 12 },
    titulo: '🎮 Juego: encuentra la nota (Sol a Re)',
    explicacion: 'Notas al azar en la posición de Sol.',
    notas: [],
  },
  {
    id: 'himno-sol', nivel: 3, posicion: POS_SOL_DERECHA,
    titulo: 'Himno de la alegría en Sol',
    explicacion: 'La misma melodía que ya sabes, empezando en otro sitio. Suena igual pero más agudo.',
    notas: [B, B, C5, D5, D5, C5, B, A, G, G, A, B, B, A, A, B, B, C5, D5, D5, C5, B, A, G, G, A, B, A, G, G],
  },
  // ---- Nivel 4 ----
  {
    id: 'estrellita', nivel: 4, posicion: null,
    titulo: 'Estrellita, ¿dónde estás?',
    explicacion: 'Esta canción usa 6 notas (Do a La): la mano tiene que estirarse. Sin números de dedo: busca tú la forma más cómoda.',
    notas: [C, C, G, G, A, A, G, F, F, E, E, D, D, C, G, G, F, F, E, E, D, G, G, F, F, E, E, D, C, C, G, G, A, A, G, F, F, E, E, D, D, C],
  },
  {
    id: 'cumpleanos', nivel: 4, posicion: null,
    titulo: 'Cumpleaños feliz',
    explicacion: 'Empieza en el Sol de al lado del Do central y salta hasta el Sol de arriba. Ideal para tocarlo en el próximo cumpleaños de la familia.',
    notas: [G, G, A, G, C5, B, G, G, A, G, D5, C5, G, G, G5, E5, C5, B, A, F5, F5, E5, C5, D5, C5],
  },
];

// Mezcla notas al azar sin repetir la misma dos veces seguidas.
export function generarNotas(pool, cantidad, rnd = Math.random) {
  const out = [];
  while (out.length < cantidad) {
    const n = pool[Math.floor(rnd() * pool.length)];
    if (n !== out[out.length - 1]) out.push(n);
  }
  return out;
}

// Sesión en «modo espera»: no avanza hasta que se toca la nota correcta.
export function crearSesion(leccionBase, rnd = Math.random) {
  const leccion = leccionBase.aleatorio
    ? { ...leccionBase, notas: generarNotas(leccionBase.aleatorio.notas, leccionBase.aleatorio.cantidad, rnd) }
    : leccionBase;
  return { leccion, indice: 0, aciertos: 0, fallos: 0, terminada: false, inicio: null, fin: null };
}

export function notaEsperada(sesion) {
  return sesion.terminada ? null : sesion.leccion.notas[sesion.indice];
}

// Devuelve { resultado: 'acierto' | 'fallo' | 'ignorada', sesion } sin mutar la entrada.
export function tocar(sesion, midi, ahora = Date.now()) {
  if (sesion.terminada) return { resultado: 'ignorada', sesion };
  const s = { ...sesion, inicio: sesion.inicio ?? ahora };
  if (midi === s.leccion.notas[s.indice]) {
    s.aciertos += 1;
    s.indice += 1;
    if (s.indice >= s.leccion.notas.length) {
      s.terminada = true;
      s.fin = ahora;
    }
    return { resultado: 'acierto', sesion: s };
  }
  s.fallos += 1;
  return { resultado: 'fallo', sesion: s };
}

// Porcentaje de precisión: aciertos sobre total de pulsaciones.
export function precision(sesion) {
  const total = sesion.aciertos + sesion.fallos;
  return total === 0 ? 0 : Math.round((sesion.aciertos / total) * 100);
}

export function estrellas(sesion) {
  const p = precision(sesion);
  return p >= 95 ? 3 : p >= 80 ? 2 : p >= 60 ? 1 : 0;
}

// ---- Progreso (objeto plano; la app lo guarda en localStorage) ----

export function fechaLocal(d = new Date()) {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const dia = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${dia}`;
}

export function registrarResultado(progreso, sesion, hoy = fechaLocal()) {
  const p = structuredClone(progreso ?? { lecciones: {}, dias: [] });
  const id = sesion.leccion.id;
  const anterior = p.lecciones[id] ?? { mejorPrecision: 0, estrellas: 0, veces: 0 };
  p.lecciones[id] = {
    mejorPrecision: Math.max(anterior.mejorPrecision, precision(sesion)),
    estrellas: Math.max(anterior.estrellas, estrellas(sesion)),
    veces: anterior.veces + 1,
  };
  if (!p.dias.includes(hoy)) p.dias.push(hoy);
  return p;
}

// Días seguidos practicando, contando hasta hoy (o ayer, si hoy aún no se practicó).
export function racha(dias, hoy = fechaLocal()) {
  const set = new Set(dias);
  const d = new Date(hoy + 'T12:00:00');
  if (!set.has(fechaLocal(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (set.has(fechaLocal(d))) {
    n += 1;
    d.setDate(d.getDate() - 1);
  }
  return n;
}
