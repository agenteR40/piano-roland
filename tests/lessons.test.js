import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  nombreNota, esNegra, LECCIONES, NIVELES, dedo, generarNotas, crearSesion, tocar, notaEsperada,
  precision, estrellas, registrarResultado, racha,
} from '../lessons.js';

test('nombres de notas', () => {
  assert.equal(nombreNota(60), 'Do');
  assert.equal(nombreNota(67), 'Sol');
  assert.equal(nombreNota(69, 'ingles'), 'A');
  assert.equal(nombreNota(21), 'La'); // primera tecla del piano de 88
  assert.equal(esNegra(61), true);
  assert.equal(esNegra(64), false);
});

test('lecciones bien formadas', () => {
  const ids = new Set();
  for (const l of LECCIONES) {
    assert.ok(!ids.has(l.id), `id repetido ${l.id}`); ids.add(l.id);
    assert.ok(NIVELES.some((n) => n.id === l.nivel), `${l.id}: nivel`);
    const notas = l.aleatorio ? l.aleatorio.notas : l.notas;
    assert.ok(notas.length > 0, l.id);
    for (const n of notas) {
      assert.ok(n >= 48 && n <= 84, `${l.id}: ${n} fuera del teclado de la app`);
      assert.equal(esNegra(n), false, `${l.id}: ${n} negra`);
      if (l.posicion) assert.ok(dedo(n, l), `${l.id}: ${n} sin dedo en su posición`);
    }
  }
  assert.ok(LECCIONES.length >= 15);
});

test('juegos: notas al azar sin repetir seguidas y distintas cada vez', () => {
  const juego = LECCIONES.find((l) => l.id === 'juego-do-sol');
  const s = crearSesion(juego);
  assert.equal(s.leccion.notas.length, 12);
  s.leccion.notas.forEach((n, i) => assert.notEqual(n, s.leccion.notas[i - 1]));
  assert.equal(juego.notas.length, 0, 'no modifica la lección original');
  let i = 0; const fijo = () => [0.1, 0.9][i++ % 2];
  assert.deepEqual(generarNotas([1, 2, 3], 4, fijo), [1, 3, 1, 3]);
});

test('dedos de la mano izquierda', () => {
  const l = LECCIONES.find((x) => x.id === 'cinco-dedos-izq');
  assert.equal(dedo(48, l), 5);
  assert.equal(dedo(55, l), 1);
  assert.equal(dedo(60), 1);
});

test('modo espera: un fallo no avanza, un acierto sí', () => {
  let s = crearSesion(LECCIONES[1]);
  let r = tocar(s, 61, 1000);
  assert.equal(r.resultado, 'fallo');
  assert.equal(r.sesion.indice, 0);
  r = tocar(r.sesion, 60, 1100);
  assert.equal(r.resultado, 'acierto');
  assert.equal(notaEsperada(r.sesion), 62);
  assert.equal(s.indice, 0, 'no muta la sesión original');
});

test('terminar una lección y calcular precisión', () => {
  let s = crearSesion(LECCIONES[0]);
  s = tocar(s, 62).sesion; // un fallo
  for (const n of LECCIONES[0].notas) s = tocar(s, n).sesion;
  assert.equal(s.terminada, true);
  assert.equal(precision(s), 80);
  assert.equal(estrellas(s), 2);
  assert.equal(tocar(s, 60).resultado, 'ignorada');
});

test('progreso y racha', () => {
  let s = crearSesion(LECCIONES[0]);
  for (const n of LECCIONES[0].notas) s = tocar(s, n).sesion;
  const p = registrarResultado(null, s, '2026-12-21');
  assert.equal(p.lecciones['do-central'].estrellas, 3);
  assert.deepEqual(p.dias, ['2026-12-21']);
  assert.equal(racha(['2026-12-19', '2026-12-20', '2026-12-21'], '2026-12-21'), 3);
  assert.equal(racha(['2026-12-19', '2026-12-20'], '2026-12-21'), 2, 'hoy aún no practicó');
  assert.equal(racha(['2026-12-18'], '2026-12-21'), 0);
});
