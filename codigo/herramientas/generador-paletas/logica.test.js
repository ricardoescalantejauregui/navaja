// SPDX-License-Identifier: AGPL-3.0-only
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { generarPaleta } from './logica.js';

describe('DIS-03 generarPaleta', () => {
  test('genera la armonía complementaria de rojo y cian', () => {
    assert.deepEqual(generarPaleta('#FF0000', 'complementaria'), ['#FF0000', '#00FFFF']);
  });

  test('genera una paleta análoga con cinco colores', () => {
    const colores = generarPaleta('#FF0000', 'analoga');
    assert.equal(colores.length, 5);
    assert.ok(colores.includes('#FF0000'));
    assert.ok(colores.every((color) => /^#[0-9A-F]{6}$/u.test(color)));
  });

  test('genera la armonía triádica primaria', () => {
    assert.deepEqual(generarPaleta('#FF0000', 'triadica'), ['#FF0000', '#00FF00', '#0000FF']);
  });

  test('genera cuatro colores en armonía tetrádica', () => {
    assert.deepEqual(generarPaleta('#FF0000', 'tetradica'), ['#FF0000', '#80FF00', '#00FFFF', '#8000FF']);
  });

  test('genera tonos monocromáticos con luminosidad creciente', () => {
    const colores = generarPaleta('#FF0000', 'monocromatica');
    assert.equal(colores.length, 5);
    assert.ok(colores.every((color) => /^#[0-9A-F]{6}$/u.test(color)));
    assert.notEqual(new Set(colores).size, 1);
  });

  test('admite HEX corto y rechaza colores o armonías no válidos', () => {
    assert.equal(generarPaleta('#F00', 'complementaria')[0], '#FF0000');
    assert.throws(() => generarPaleta('rojo', 'complementaria'), { codigo: 'COLOR_INVALIDO' });
    assert.throws(() => generarPaleta('#FF0000', 'aleatoria'), {
      codigo: 'ARMONIA_NO_ADMITIDA',
      datos: { armonia: 'aleatoria' },
    });
  });
});