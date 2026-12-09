// SPDX-License-Identifier: AGPL-3.0-only
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { generarPatronCss } from './logica.js';

describe('DIS-21 generarPatronCss', () => {
  test('genera dos gradientes repetibles para una cuadrícula', () => {
    assert.equal(
      generarPatronCss('cuadricula', '#FFFFFF', '#000000', 20),
      'background-color: #FFFFFF;\nbackground-image: linear-gradient(#000000 1px, transparent 1px), linear-gradient(90deg, #000000 1px, transparent 1px);\nbackground-size: 20px 20px;',
    );
  });

  test('genera patrones de puntos, tablero y rayas', () => {
    assert.match(generarPatronCss('puntos', '#fff', '#000', 12), /radial-gradient\(#000000 1px, transparent 1px\)/);
    assert.match(generarPatronCss('tablero', '#fff', '#000', 12), /conic-gradient\(/);
    assert.match(generarPatronCss('rayas', '#fff', '#000', 12), /repeating-linear-gradient\(/);
  });

  test('rechaza tipos, colores y tamaños no admitidos', () => {
    assert.throws(() => generarPatronCss('olas', '#fff', '#000', 12), { codigo: 'PATRON_TIPO' });
    assert.throws(() => generarPatronCss('rayas', '#fff', 'rojo', 12), { codigo: 'PATRON_COLOR' });
    for (const tamano of [1, 101, 2.5, Number.NaN]) {
      assert.throws(() => generarPatronCss('cuadricula', '#fff', '#000', tamano), { codigo: 'PATRON_TAMANO' });
    }
  });
});