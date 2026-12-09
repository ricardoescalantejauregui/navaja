// SPDX-License-Identifier: AGPL-3.0-only
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { generarIdentificadores } from './logica.js';

function crearFuenteAleatoria(valor = 0) {
  return {
    getRandomValues: (bytes) => {
      bytes.fill(valor);
      return bytes;
    },
  };
}

describe('DEV-22 generarIdentificadores', () => {
  test('genera UUID v4 con versión 4 y variante RFC 9562', () => {
    assert.deepEqual(generarIdentificadores('uuid-v4', 1, crearFuenteAleatoria()), [
      '00000000-0000-4000-8000-000000000000',
    ]);
  });

  test('genera UUID v7 con la marca de tiempo Unix y versión 7', () => {
    assert.deepEqual(generarIdentificadores('uuid-v7', 1, crearFuenteAleatoria(), 0x0123456789ab), [
      '01234567-89ab-7000-8000-000000000000',
    ]);
  });

  test('genera ULID de 26 caracteres con alfabeto Crockford', () => {
    const [identificador] = generarIdentificadores('ulid', 1, crearFuenteAleatoria(), 0);
    assert.equal(identificador, '00000000000000000000000000');
    assert.match(identificador, /^[0-9A-HJKMNP-TV-Z]{26}$/);
  });

  test('genera NanoID URL-safe de 21 caracteres', () => {
    const [identificador] = generarIdentificadores('nanoid', 1, crearFuenteAleatoria());
    assert.equal(identificador, '_'.repeat(21));
    assert.match(identificador, /^[-_A-Za-z0-9]{21}$/);
  });

  test('genera la cantidad solicitada hasta el máximo de 1000', () => {
    assert.equal(generarIdentificadores('uuid-v4', 4, crearFuenteAleatoria()).length, 4);
    assert.equal(generarIdentificadores('nanoid', 1000, crearFuenteAleatoria()).length, 1000);
  });

  test('rechaza tipos de identificador no admitidos', () => {
    assert.throws(() => generarIdentificadores('uuid-v1', 1, crearFuenteAleatoria()), {
      codigo: 'TIPO_NO_ADMITIDO',
      datos: { tipo: 'uuid-v1' },
    });
  });

  test('rechaza cantidades que no son enteros entre 1 y 1000', () => {
    for (const cantidad of [0, -1, 1.5, 1001, Number.NaN, '2']) {
      assert.throws(() => generarIdentificadores('uuid-v4', cantidad, crearFuenteAleatoria()), {
        codigo: 'CANTIDAD_INVALIDA',
      });
    }
  });

  test('rechaza marcas de tiempo inválidas para UUID v7 y ULID', () => {
    for (const tipo of ['uuid-v7', 'ulid']) {
      assert.throws(() => generarIdentificadores(tipo, 1, crearFuenteAleatoria(), -1), {
        codigo: 'FECHA_INVALIDA',
      });
      assert.throws(() => generarIdentificadores(tipo, 1, crearFuenteAleatoria(), 2 ** 48), {
        codigo: 'FECHA_INVALIDA',
      });
    }
  });

  test('informa si crypto.getRandomValues no está disponible', () => {
    assert.throws(() => generarIdentificadores('uuid-v4', 1, null), {
      codigo: 'CRIPTO_NO_DISPONIBLE',
    });
    assert.throws(() => generarIdentificadores('uuid-v4', 1, {}), {
      codigo: 'CRIPTO_NO_DISPONIBLE',
    });
  });

  test('traduce fallos al pedir bytes aleatorios seguros', () => {
    const fuenteAleatoria = { getRandomValues: () => { throw new Error('API no disponible'); } };
    assert.throws(() => generarIdentificadores('uuid-v4', 1, fuenteAleatoria), {
      codigo: 'CRIPTO_NO_DISPONIBLE',
    });
  });
});