// SPDX-License-Identifier: AGPL-3.0-only
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { generarSombra } from './logica.js';

const CONFIGURACION = {
  desplazamientoX: 0,
  desplazamientoY: 4,
  desenfoque: 12,
  expansion: 0,
  color: '#000000',
  opacidad: 20,
  inset: false,
};

describe('DIS-17 generarSombra', () => {
  test('genera una sombra exterior con rgba()', () => {
    assert.equal(generarSombra(CONFIGURACION), 'box-shadow: 0px 4px 12px 0px rgba(0, 0, 0, 0.2);');
  });

  test('incluye inset y convierte HEX abreviado a canales RGB', () => {
    assert.equal(generarSombra({ ...CONFIGURACION, color: '#F00', inset: true, opacidad: 100 }), 'box-shadow: inset 0px 4px 12px 0px rgba(255, 0, 0, 1);');
  });

  test('admite desplazamientos negativos, opacidad cero y expansión negativa', () => {
    assert.equal(generarSombra({ ...CONFIGURACION, desplazamientoX: -4, expansion: -2, opacidad: 0 }), 'box-shadow: -4px 4px 12px -2px rgba(0, 0, 0, 0);');
  });

  test('rechaza valores no enteros o fuera de rango', () => {
    for (const cambios of [
      { desplazamientoX: -101 }, { desplazamientoY: 101 }, { desenfoque: -1 }, { desenfoque: 101 },
      { expansion: -51 }, { expansion: 51 }, { opacidad: -1 }, { opacidad: 101 }, { opacidad: 2.5 },
    ]) {
      assert.throws(() => generarSombra({ ...CONFIGURACION, ...cambios }), { codigo: 'SOMBRA_DIMENSIONES' });
    }
  });

  test('rechaza colores que no son HEX de 3 o 6 dígitos', () => {
    assert.throws(() => generarSombra({ ...CONFIGURACION, color: 'rojo' }), { codigo: 'SOMBRA_COLOR' });
  });
});