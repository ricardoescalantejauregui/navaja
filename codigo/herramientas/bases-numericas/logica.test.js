// SPDX-License-Identifier: AGPL-3.0-only
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { convertirBases } from './logica.js';

describe('DEV-07 convertirBases', () => {
  test('convierte un entero decimal a las otras bases', () => {
    assert.deepEqual(convertirBases('42', 10), {
      binario: '101010',
      octal: '52',
      decimal: '42',
      hexadecimal: '2A',
    });
  });

  test('conserva un entero mayor que Number.MAX_SAFE_INTEGER', () => {
    assert.deepEqual(convertirBases('9007199254740993', 10), {
      binario: '100000000000000000000000000000000000000000000000000001',
      octal: '400000000000000001',
      decimal: '9007199254740993',
      hexadecimal: '20000000000001',
    });
  });

  test('acepta cada base admitida', () => {
    assert.equal(convertirBases('101010', 2).decimal, '42');
    assert.equal(convertirBases('52', 8).decimal, '42');
    assert.equal(convertirBases('42', 10).decimal, '42');
    assert.equal(convertirBases('2a', 16).decimal, '42');
  });

  test('muestra el hexadecimal con letras mayúsculas', () => {
    assert.equal(convertirBases('abcdef', 16).hexadecimal, 'ABCDEF');
  });

  test('conserva el signo de un entero negativo en todas las bases', () => {
    assert.deepEqual(convertirBases('-FF', 16), {
      binario: '-11111111',
      octal: '-377',
      decimal: '-255',
      hexadecimal: '-FF',
    });
  });

  test('normaliza espacios, signo positivo y ceros iniciales', () => {
    assert.deepEqual(convertirBases('  +00042  ', 10), {
      binario: '101010',
      octal: '52',
      decimal: '42',
      hexadecimal: '2A',
    });
  });

  test('rechaza un dígito que no pertenece a la base elegida', () => {
    assert.throws(() => convertirBases('10201', 2), {
      codigo: 'DIGITO_INVALIDO',
      datos: { digito: '2', base: 2 },
    });
  });

  test('rechaza texto vacío o compuesto solo por un signo', () => {
    assert.throws(() => convertirBases('  ', 10), { codigo: 'NUMERO_REQUERIDO' });
    assert.throws(() => convertirBases('-', 10), { codigo: 'NUMERO_REQUERIDO' });
  });

  test('rechaza una base no admitida', () => {
    assert.throws(() => convertirBases('42', 3), {
      codigo: 'BASE_NO_ADMITIDA',
      datos: { base: 3 },
    });
  });
});