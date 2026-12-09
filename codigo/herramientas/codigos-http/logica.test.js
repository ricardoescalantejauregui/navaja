// SPDX-License-Identifier: AGPL-3.0-only
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { buscarCodigosHttp } from './logica.js';

describe('DEV-38 buscarCodigosHttp', () => {
  test('busca por número de código', () => {
    assert.deepEqual(buscarCodigosHttp('404').map(({ codigo }) => codigo), [404]);
  });

  test('busca por nombre y términos alternativos sin distinguir mayúsculas', () => {
    assert.deepEqual(buscarCodigosHttp('not found').map(({ codigo }) => codigo), [404]);
    assert.deepEqual(buscarCodigosHttp('no autorizado').map(({ codigo }) => codigo), [401]);
  });

  test('filtra por familia de error de servidor', () => {
    const resultados = buscarCodigosHttp('', 'error-servidor');
    assert.ok(resultados.length >= 10);
    assert.ok(resultados.every(({ codigo }) => Math.floor(codigo / 100) === 5));
  });

  test('combina consulta y familia', () => {
    assert.deepEqual(buscarCodigosHttp('timeout', 'error-servidor').map(({ codigo }) => codigo), [504]);
  });

  test('devuelve una lista vacía si no hay coincidencias', () => {
    assert.deepEqual(buscarCodigosHttp('código inexistente'), []);
  });

  test('rechaza familias no admitidas', () => {
    assert.throws(() => buscarCodigosHttp('', '6xx'), {
      codigo: 'CATEGORIA_NO_ADMITIDA',
      datos: { familia: '6xx' },
    });
  });
});