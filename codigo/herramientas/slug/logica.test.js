// SPDX-License-Identifier: AGPL-3.0-only
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { generarSlug } from './logica.js';

describe('DEV-33 generarSlug', () => {
  test('normaliza mayúsculas, acentos, eñe y signos', () => {
    assert.equal(generarSlug('¡Hola, Mañana Ñu!'), 'hola-manana-nu');
  });

  test('reduce varios espacios y signos a un guion', () => {
    assert.equal(generarSlug('  Hola --- mundo  '), 'hola-mundo');
  });

  test('conserva letras ASCII y números', () => {
    assert.equal(generarSlug('Versión 2.0 beta'), 'version-2-0-beta');
  });

  test('devuelve una cadena vacía si no hay letras ni números', () => {
    assert.equal(generarSlug('🎨 !!!'), '');
  });

  test('acepta una entrada vacía', () => {
    assert.equal(generarSlug(''), '');
  });
});