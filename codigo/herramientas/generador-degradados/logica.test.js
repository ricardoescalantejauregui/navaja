// SPDX-License-Identifier: AGPL-3.0-only
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { crearDegradado } from './logica.js';

describe('DIS-08 crearDegradado', () => {
  test('genera CSS lineal y normaliza los colores HEX', () => {
    assert.equal(crearDegradado('#ff0000', '#0000ff', 'lineal', '90deg'), 'linear-gradient(90deg, #FF0000 0%, #0000FF 100%)');
  });

  test('genera CSS radial', () => {
    assert.equal(crearDegradado('#123', '#ABC', 'radial'), 'radial-gradient(circle, #112233 0%, #AABBCC 100%)');
  });

  test('rechaza colores, tipos y direcciones inválidos', () => {
    assert.throws(() => crearDegradado('rojo', '#fff', 'lineal', '90deg'), { codigo: 'COLOR_INVALIDO' });
    assert.throws(() => crearDegradado('#fff', '#000', 'conico'), {
      codigo: 'DEGRADADO_TIPO',
      datos: { tipo: 'conico' },
    });
    assert.throws(() => crearDegradado('#fff', '#000', 'lineal', 'arriba'), {
      codigo: 'DEGRADADO_DIRECCION',
      datos: { direccion: 'arriba' },
    });
  });
});