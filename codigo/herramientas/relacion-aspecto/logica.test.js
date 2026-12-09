// SPDX-License-Identifier: AGPL-3.0-only
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { calcularRelacionAspecto } from './logica.js';

describe('DIS-15 calcularRelacionAspecto', () => {
  test('simplifica la proporción 1920 por 1080 a 16:9', () => {
    assert.deepEqual(calcularRelacionAspecto(1920, 1080), { proporcion: '16:9', factor: 1.7778 });
  });

  test('admite relaciones 4:3 y cuadradas', () => {
    assert.deepEqual(calcularRelacionAspecto(800, 600), { proporcion: '4:3', factor: 1.3333 });
    assert.deepEqual(calcularRelacionAspecto(1, 1), { proporcion: '1:1', factor: 1 });
  });

  test('rechaza dimensiones que no son enteros positivos dentro del límite', () => {
    for (const [ancho, alto] of [[0, 1], [1, -1], [1.5, 1], [100001, 1], [1, Number.NaN]]) {
      assert.throws(() => calcularRelacionAspecto(ancho, alto), { codigo: 'DIMENSIONES_INVALIDAS' });
    }
  });
});