// SPDX-License-Identifier: AGPL-3.0-only
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { generarEscalaEspaciado } from './logica.js';

describe('DIS-16 generarEscalaEspaciado', () => {
  test('genera nueve pasos con la base y factores previstos', () => {
    const escala = generarEscalaEspaciado(4);
    assert.equal(escala.length, 9);
    assert.deepEqual(escala[2], { nombre: 'base', factor: 1, pixeles: 4, rem: 0.4 });
    assert.deepEqual(escala[8], { nombre: 'maximo', factor: 8, pixeles: 32, rem: 3.2 });
  });

  test('admite bases enteras o decimales dentro del rango', () => {
    assert.equal(generarEscalaEspaciado(8)[2].rem, 0.8);
    assert.equal(generarEscalaEspaciado(1.5)[2].pixeles, 1.5);
  });

  test('rechaza bases no numéricas o fuera del rango', () => {
    for (const base of [0, 33, Number.NaN, Number.POSITIVE_INFINITY]) {
      assert.throws(() => generarEscalaEspaciado(base), { codigo: 'ESPACIADO_BASE_INVALIDA' });
    }
  });
});