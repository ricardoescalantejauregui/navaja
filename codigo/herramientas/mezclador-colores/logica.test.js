// SPDX-License-Identifier: AGPL-3.0-only
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { mezclarColores } from './logica.js';

describe('DIS-09 mezclarColores', () => {
  test('mezcla rojo y azul al 50 por ciento en RGB', () => {
    assert.equal(mezclarColores('#FF0000', '#0000FF', 50, 'rgb'), '#800080');
  });

  test('mezcla al 0 y 100 por ciento para recuperar cada color extremo', () => {
    assert.equal(mezclarColores('#123', '#ABC', 0, 'rgb'), '#AABBCC');
    assert.equal(mezclarColores('#123', '#ABC', 100, 'rgb'), '#112233');
  });

  test('mezcla tonos por el camino circular HSL más corto', () => {
    assert.equal(mezclarColores('#FF0000', '#0000FF', 50, 'hsl'), '#FF00FF');
  });

  test('acepta HEX corto y devuelve seis dígitos en mayúsculas', () => {
    assert.equal(mezclarColores('#f00', '#00f', 25, 'rgb'), '#4000BF');
  });

  test('rechaza colores, proporciones y modelos no admitidos', () => {
    assert.throws(() => mezclarColores('rojo', '#000', 50, 'rgb'), { codigo: 'COLOR_INVALIDO' });
    for (const proporcion of [-1, 101, 2.5, Number.NaN]) {
      assert.throws(() => mezclarColores('#000', '#fff', proporcion, 'rgb'), { codigo: 'PROPORCION_INVALIDA' });
    }
    assert.throws(() => mezclarColores('#000', '#fff', 50, 'cmyk'), {
      codigo: 'MODELO_NO_ADMITIDO',
      datos: { modelo: 'cmyk' },
    });
  });
});