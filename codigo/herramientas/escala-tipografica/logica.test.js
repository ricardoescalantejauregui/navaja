// SPDX-License-Identifier: AGPL-3.0-only
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { generarEscalaTipografica } from './logica.js';

describe('DIS-10 generarEscalaTipografica', () => {
  test('genera ocho pasos en rem ordenados de menor a mayor', () => {
    const escala = generarEscalaTipografica(16, 1.2);
    assert.equal(escala.length, 8);
    assert.ok(escala.every((paso, indice) => indice === 0 || paso.rem > escala[indice - 1].rem));
  });

  test('conserva la base en el paso base y asume raíz de diez píxeles', () => {
    assert.deepEqual(generarEscalaTipografica(16, 1.2)[1], {
      nombre: 'cuerpo',
      pixeles: 16,
      rem: 1.6,
    });
    assert.deepEqual(generarEscalaTipografica(8, 1.2)[1], {
      nombre: 'cuerpo',
      pixeles: 8,
      rem: 0.8,
    });
  });

  test('rechaza bases y ratios no admitidos', () => {
    for (const base of [7, 33, 16.5, 0]) {
      assert.throws(() => generarEscalaTipografica(base, 1.2), { codigo: 'BASE_INVALIDA' });
    }
    assert.throws(() => generarEscalaTipografica(16, 1.3), {
      codigo: 'RATIO_NO_ADMITIDO',
      datos: { ratio: 1.3 },
    });
  });
});