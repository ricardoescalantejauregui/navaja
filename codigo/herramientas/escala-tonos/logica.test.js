// SPDX-License-Identifier: AGPL-3.0-only
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { generarEscalaTonos } from './logica.js';

function convertirHexadecimalAHsl(hexadecimal) {
  const canales = hexadecimal.match(/[\da-f]{2}/giu).map((canal) => Number.parseInt(canal, 16) / 255);
  const maximo = Math.max(...canales);
  const minimo = Math.min(...canales);
  const diferencia = maximo - minimo;
  const luminancia = (maximo + minimo) / 2;
  const saturacion = diferencia === 0 ? 0 : diferencia / (1 - Math.abs(2 * luminancia - 1));
  return { luminancia, saturacion };
}

describe('DIS-04 generarEscalaTonos', () => {
  test('genera nueve tonos HEX ordenados por luminosidad', () => {
    const tonos = generarEscalaTonos('#FF0000');
    assert.equal(tonos.length, 9);
    assert.ok(tonos.every((tono) => /^#[0-9A-F]{6}$/u.test(tono)));
    const luminosidades = tonos.map((tono) => convertirHexadecimalAHsl(tono).luminancia);
    assert.ok(luminosidades.every((luminancia, indice) => indice === 0 || luminancia > luminosidades[indice - 1]));
  });

  test('incluye el color base en el centro y conserva su saturación', () => {
    const tonos = generarEscalaTonos('#FF0000');
    assert.equal(tonos[4], '#FF0000');
    assert.ok(tonos.every((tono) => Math.abs(convertirHexadecimalAHsl(tono).saturacion - 1) < 0.0001));
  });

  test('admite HEX corto', () => {
    assert.equal(generarEscalaTonos('#F00')[4], '#FF0000');
  });

  test('rechaza colores no HEX o con longitudes no admitidas', () => {
    for (const color of ['rojo', '#12', '#FF000080']) {
      assert.throws(() => generarEscalaTonos(color), { codigo: 'COLOR_INVALIDO' });
    }
  });
});