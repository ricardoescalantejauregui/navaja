// SPDX-License-Identifier: AGPL-3.0-only
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { generarClampFluido } from './logica.js';

describe('DEV-11 generarClampFluido', () => {
  test('genera clamp() con rem y vw para tamaños fluidos', () => {
    assert.equal(generarClampFluido(16, 24, 320, 1200), 'clamp(1.6rem, calc(0.9091vw + 1.3091rem), 2.4rem)');
  });

  test('admite valores decimales y un intercepto negativo', () => {
    assert.equal(generarClampFluido(12, 20, 800, 1200), 'clamp(1.2rem, calc(2vw - 0.4rem), 2rem)');
  });

  test('rechaza un tamaño o ancho máximo no mayor que el mínimo', () => {
    assert.throws(() => generarClampFluido(24, 16, 320, 1200), { codigo: 'CLAMP_RANGO_INVALIDO' });
    assert.throws(() => generarClampFluido(16, 24, 1200, 320), { codigo: 'CLAMP_RANGO_INVALIDO' });
  });

  test('rechaza valores no numéricos o fuera de rango', () => {
    for (const valores of [[0, 24, 320, 1200], [16, 101, 320, 1200], [16, 24, 0, 1200], [16, 24, 320, Number.NaN]]) {
      assert.throws(() => generarClampFluido(...valores), { codigo: 'CLAMP_PARAMETRO_INVALIDO' });
    }
  });
});