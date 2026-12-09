// SPDX-License-Identifier: AGPL-3.0-only
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { calcularRectanguloRecorte, validarDimensionesDestino } from './logica.js';

describe('DIS-24 validarDimensionesDestino', () => {
  test('acepta dimensiones enteras dentro del límite', () => {
    assert.deepEqual(validarDimensionesDestino(200, 100), { ancho: 200, alto: 100 });
    assert.deepEqual(validarDimensionesDestino(8192, 1), { ancho: 8192, alto: 1 });
  });

  test('rechaza dimensiones no enteras, cero o mayores a 8192', () => {
    for (const [ancho, alto] of [[0, 100], [100, 0], [1.5, 2], [8193, 10], [1, Number.NaN]]) {
      assert.throws(() => validarDimensionesDestino(ancho, alto), { codigo: 'DIMENSIONES_DESTINO_INVALIDAS' });
    }
  });
});

describe('DIS-24 calcularRectanguloRecorte', () => {
  test('recorta los lados de una imagen ancha para centrarla en un cuadro', () => {
    assert.deepEqual(calcularRectanguloRecorte(400, 200, 100, 100), { x: 100, y: 0, ancho: 200, alto: 200 });
  });

  test('recorta arriba y abajo de una imagen alta', () => {
    assert.deepEqual(calcularRectanguloRecorte(200, 400, 100, 100), { x: 0, y: 100, ancho: 200, alto: 200 });
  });

  test('conserva el área completa si origen y destino tienen la misma proporción', () => {
    assert.deepEqual(calcularRectanguloRecorte(400, 200, 200, 100), { x: 0, y: 0, ancho: 400, alto: 200 });
  });
});