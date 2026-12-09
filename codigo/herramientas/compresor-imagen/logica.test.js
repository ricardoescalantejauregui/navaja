// SPDX-License-Identifier: AGPL-3.0-only
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { calcularReduccion } from './logica.js';

describe('DIS-23 calcularReduccion', () => {
  test('calcula bytes ahorrados y porcentaje de reducción', () => {
    assert.deepEqual(calcularReduccion(1000, 750), { bytesAntes: 1000, bytesDespues: 750, reduccionPorcentaje: 25 });
  });

  test('devuelve una reducción negativa si la salida aumenta', () => {
    assert.deepEqual(calcularReduccion(100, 125), { bytesAntes: 100, bytesDespues: 125, reduccionPorcentaje: -25 });
  });

  test('maneja una entrada vacía y rechaza tamaños inválidos', () => {
    assert.deepEqual(calcularReduccion(0, 0), { bytesAntes: 0, bytesDespues: 0, reduccionPorcentaje: 0 });
    for (const valores of [[-1, 0], [100, -1], [1.5, 1], [1, Number.NaN]]) {
      assert.throws(() => calcularReduccion(...valores), { codigo: 'IMAGEN_TAMANOS_INVALIDOS' });
    }
  });
});