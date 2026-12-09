// SPDX-License-Identifier: AGPL-3.0-only
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { generarGlassmorphism } from './logica.js';

describe('DIS-19 generarGlassmorphism', () => {
  test('genera fondo, prefijos de desenfoque y borde translúcido', () => {
    assert.equal(
      generarGlassmorphism('#FFFFFF', 20, 12, 30),
      'background-color: rgba(255, 255, 255, 0.2);\nbackdrop-filter: blur(12px);\n-webkit-backdrop-filter: blur(12px);\nborder: 1px solid rgba(255, 255, 255, 0.3);',
    );
  });

  test('admite opacidad y desenfoque en cero', () => {
    assert.equal(
      generarGlassmorphism('#000', 0, 0, 0),
      'background-color: rgba(0, 0, 0, 0);\nbackdrop-filter: blur(0px);\n-webkit-backdrop-filter: blur(0px);\nborder: 1px solid rgba(0, 0, 0, 0);',
    );
  });

  test('rechaza color y parámetros fuera de rango', () => {
    assert.throws(() => generarGlassmorphism('azul', 20, 12, 30), { codigo: 'GLASS_COLOR' });
    for (const valores of [[-1, 12, 30], [101, 12, 30], [20, -1, 30], [20, 41, 30], [20, 12, 101]]) {
      assert.throws(() => generarGlassmorphism('#fff', ...valores), { codigo: 'GLASS_PARAMETROS' });
    }
  });
});