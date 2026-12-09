// SPDX-License-Identifier: AGPL-3.0-only
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { generarCssForma } from './logica.js';

describe('DIS-18 generarCssForma', () => {
  test('genera cuatro radios independientes', () => {
    assert.equal(generarCssForma('personalizado', [0.5, 1, 1.5, 2]), 'border-radius: 0.5rem 1rem 1.5rem 2rem;');
  });

  test('genera una píldora y un círculo', () => {
    assert.equal(generarCssForma('pildora'), 'border-radius: 9999rem;');
    assert.equal(generarCssForma('circulo'), 'aspect-ratio: 1;\nborder-radius: 50%;');
  });

  test('genera un rectángulo sin radio', () => {
    assert.equal(generarCssForma('rectangulo'), 'border-radius: 0;');
  });

  test('rechaza radios fuera de rango, cantidad incorrecta o tipos no admitidos', () => {
    for (const esquinas of [[-1, 1, 1, 1], [51, 1, 1, 1], [1, 1], [1, Number.NaN, 1, 1]]) {
      assert.throws(() => generarCssForma('personalizado', esquinas), { codigo: 'RADIO_ESQUINAS' });
    }
    assert.throws(() => generarCssForma('triangulo'), {
      codigo: 'RADIO_TIPO',
      datos: { tipo: 'triangulo' },
    });
  });
});