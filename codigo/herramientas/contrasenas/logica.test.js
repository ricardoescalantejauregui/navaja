// SPDX-License-Identifier: AGPL-3.0-only
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { generarContrasena } from './logica.js';

function crearFuenteAleatoria(valor = 0) {
  return {
    getRandomValues: (bytes) => {
      bytes.fill(valor);
      return bytes;
    },
  };
}

describe('DEV-23 generarContrasena', () => {
  test('genera una contraseña con cada tipo seleccionado y su entropía teórica', () => {
    const resultado = generarContrasena(16, ['minusculas', 'mayusculas', 'numeros', 'simbolos'], crearFuenteAleatoria());
    assert.equal(resultado.contrasena.length, 16);
    assert.match(resultado.contrasena, /[a-z]/);
    assert.match(resultado.contrasena, /[A-Z]/);
    assert.match(resultado.contrasena, /[0-9]/);
    assert.match(resultado.contrasena, /[!@#$%^&*()\-_=+[\]{}:;,.?]/);
    assert.equal(resultado.entropia, Number((16 * Math.log2(26 + 26 + 10 + 23)).toFixed(2)));
  });

  test('permite generar con una sola categoría de caracteres', () => {
    const resultado = generarContrasena(8, ['numeros'], crearFuenteAleatoria());
    assert.equal(resultado.contrasena, '0'.repeat(8));
    assert.equal(resultado.entropia, Number((8 * Math.log2(10)).toFixed(2)));
  });

  test('acepta los límites de longitud de 8 y 128 caracteres', () => {
    assert.equal(generarContrasena(8, ['minusculas'], crearFuenteAleatoria()).contrasena.length, 8);
    assert.equal(generarContrasena(128, ['minusculas'], crearFuenteAleatoria()).contrasena.length, 128);
  });

  test('rechaza longitudes que no son enteros entre 8 y 128', () => {
    for (const longitud of [7, 129, 8.5, 0, Number.NaN, '16']) {
      assert.throws(() => generarContrasena(longitud, ['minusculas'], crearFuenteAleatoria()), {
        codigo: 'LONGITUD_INVALIDA',
      });
    }
  });

  test('exige al menos una categoría de caracteres', () => {
    for (const tipos of [[], null]) {
      assert.throws(() => generarContrasena(16, tipos, crearFuenteAleatoria()), {
        codigo: 'TIPOS_REQUERIDOS',
      });
    }
  });

  test('rechaza categorías no admitidas', () => {
    assert.throws(() => generarContrasena(16, ['emoji'], crearFuenteAleatoria()), {
      codigo: 'TIPO_NO_ADMITIDO',
      datos: { tipo: 'emoji' },
    });
  });

  test('informa si crypto.getRandomValues no está disponible', () => {
    assert.throws(() => generarContrasena(16, ['minusculas'], null), {
      codigo: 'CRIPTO_NO_DISPONIBLE',
    });
    const fuenteAleatoria = { getRandomValues: () => { throw new Error('API no disponible'); } };
    assert.throws(() => generarContrasena(16, ['minusculas'], fuenteAleatoria), {
      codigo: 'CRIPTO_NO_DISPONIBLE',
    });
  });
});