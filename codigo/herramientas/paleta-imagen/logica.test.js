// SPDX-License-Identifier: AGPL-3.0-only
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { extraerPaleta } from './logica.js';

describe('DIS-05 extraerPaleta', () => {
  test('ordena los colores por frecuencia y devuelve HEX', () => {
    const pixeles = new Uint8ClampedArray([
      255, 0, 0, 255,
      0, 0, 255, 255,
      0, 0, 255, 255,
      0, 255, 0, 255,
    ]);
    assert.deepEqual(extraerPaleta(pixeles, 3), ['#0000FF', '#FF0000', '#00FF00']);
  });

  test('ignora píxeles transparentes', () => {
    const pixeles = new Uint8ClampedArray([255, 0, 0, 255, 0, 255, 0, 0]);
    assert.deepEqual(extraerPaleta(pixeles, 5), ['#FF0000']);
  });

  test('promedia colores dentro del mismo grupo cuantizado', () => {
    const pixeles = new Uint8ClampedArray([255, 0, 0, 255, 250, 1, 2, 255]);
    assert.deepEqual(extraerPaleta(pixeles, 1), ['#FD0101']);
  });

  test('rechaza cantidades y buffers inválidos', () => {
    assert.throws(() => extraerPaleta(new Uint8ClampedArray([1, 2, 3]), 5), { codigo: 'PALETA_DATOS_INVALIDOS' });
    assert.throws(() => extraerPaleta(new Uint8ClampedArray([1, 2, 3, 4]), 0), { codigo: 'PALETA_CANTIDAD' });
    assert.throws(() => extraerPaleta(new Uint8ClampedArray([1, 2, 3, 4]), 11), { codigo: 'PALETA_CANTIDAD' });
  });

  test('rechaza una muestra sin colores opacos', () => {
    assert.throws(() => extraerPaleta(new Uint8ClampedArray([30, 40, 50, 0]), 3), { codigo: 'PALETA_SIN_COLORES' });
  });
});