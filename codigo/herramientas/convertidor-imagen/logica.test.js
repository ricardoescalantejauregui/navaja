// SPDX-License-Identifier: AGPL-3.0-only
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { validarOpcionesImagen } from './logica.js';

describe('DIS-22 validarOpcionesImagen', () => {
  test('devuelve MIME y extensión para PNG, JPEG y WebP', () => {
    assert.deepEqual(validarOpcionesImagen('png', 0.5), { mime: 'image/png', extension: 'png', calidad: 1 });
    assert.deepEqual(validarOpcionesImagen('jpeg', 0.8), { mime: 'image/jpeg', extension: 'jpg', calidad: 0.8 });
    assert.deepEqual(validarOpcionesImagen('webp', 0.5), { mime: 'image/webp', extension: 'webp', calidad: 0.5 });
  });

  test('ignora calidad para PNG y rechaza calidades fuera de rango en JPEG/WebP', () => {
    assert.equal(validarOpcionesImagen('png', 0).calidad, 1);
    for (const calidad of [0, 1.1, Number.NaN]) {
      assert.throws(() => validarOpcionesImagen('jpeg', calidad), { codigo: 'IMAGEN_OPCIONES' });
    }
  });

  test('rechaza formatos de salida no admitidos', () => {
    assert.throws(() => validarOpcionesImagen('gif', 1), { codigo: 'IMAGEN_OPCIONES' });
  });
});