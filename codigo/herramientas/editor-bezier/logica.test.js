// SPDX-License-Identifier: AGPL-3.0-only
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { generarCurvaBezier } from './logica.js';

describe('DIS-20 generarCurvaBezier', () => {
  test('genera la función CSS y los extremos de la curva ease', () => {
    const resultado = generarCurvaBezier(0.25, 0.1, 0.25, 1);
    assert.equal(resultado.css, 'cubic-bezier(0.25, 0.1, 0.25, 1)');
    assert.equal(resultado.puntos.length, 21);
    assert.deepEqual(resultado.puntos[0], { x: 0, y: 0 });
    assert.deepEqual(resultado.puntos.at(-1), { x: 1, y: 1 });
  });

  test('admite sobreimpulso en los puntos Y', () => {
    const resultado = generarCurvaBezier(0, -1.5, 1, 1.75);
    assert.ok(resultado.puntos.some(({ y }) => y < 0));
    assert.ok(resultado.puntos.some(({ y }) => y > 1));
  });

  test('rechaza puntos X fuera de 0 a 1 y puntos Y fuera de -2 a 2', () => {
    assert.throws(() => generarCurvaBezier(-0.1, 0, 0.5, 1), { codigo: 'BEZIER_X_INVALIDA' });
    assert.throws(() => generarCurvaBezier(0.5, 0, 1.1, 1), { codigo: 'BEZIER_X_INVALIDA' });
    assert.throws(() => generarCurvaBezier(0.5, -2.1, 0.5, 1), { codigo: 'BEZIER_Y_INVALIDA' });
    assert.throws(() => generarCurvaBezier(0.5, 0, 0.5, 2.1), { codigo: 'BEZIER_Y_INVALIDA' });
  });
});