// SPDX-License-Identifier: AGPL-3.0-only
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { validarTextoMuestra } from './logica.js';

describe('DIS-12 validarTextoMuestra', () => {
  test('conserva el texto de muestra válido', () => {
    assert.equal(validarTextoMuestra('Aa Bb 123'), 'Aa Bb 123');
  });

  test('permite el límite de 5000 caracteres', () => {
    assert.equal(validarTextoMuestra('a'.repeat(5000)).length, 5000);
  });

  test('rechaza texto vacío, no textual o mayor al límite', () => {
    for (const texto of ['', ' \n ', null, 'a'.repeat(5001)]) {
      assert.throws(() => validarTextoMuestra(texto), { codigo: 'FUENTE_MUESTRA_INVALIDA' });
    }
  });
});