// SPDX-License-Identifier: AGPL-3.0-only
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizarColorHexadecimal } from './logica.js';

describe('DIS-06 normalizarColorHexadecimal', () => {
  test('normaliza HEX corto y largo a mayúsculas', () => {
    assert.equal(normalizarColorHexadecimal('#abc'), '#AABBCC');
    assert.equal(normalizarColorHexadecimal('#12abEF'), '#12ABEF');
  });

  test('conserva el canal alfa hexadecimal', () => {
    assert.equal(normalizarColorHexadecimal('#1a2b'), '#11AA22BB');
  });

  test('rechaza valores que no son colores HEX válidos', () => {
    for (const color of ['rojo', '#12', '#GGG', null]) {
      assert.throws(() => normalizarColorHexadecimal(color), { codigo: 'COLOR_INVALIDO' });
    }
  });
});