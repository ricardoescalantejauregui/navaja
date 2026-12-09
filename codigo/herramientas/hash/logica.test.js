// SPDX-License-Identifier: AGPL-3.0-only
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash, webcrypto } from 'node:crypto';
import { calcularHash } from './logica.js';

describe('DEV-20 calcularHash', () => {
  test('SHA-256 de abc coincide con el vector de prueba', async () => {
    assert.equal(
      await calcularHash('abc', 'SHA-256', webcrypto.subtle),
      'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
    );
  });

  test('SHA-1 de abc coincide con el vector de prueba', async () => {
    assert.equal(await calcularHash('abc', 'SHA-1', webcrypto.subtle), 'a9993e364706816aba3e25717850c26c9cd0d89d');
  });

  test('SHA-512 produce 128 caracteres', async () => {
    assert.equal((await calcularHash('abc', 'SHA-512', webcrypto.subtle)).length, 128);
  });

  test('un texto y sus bytes dan el mismo resultado', async () => {
    assert.equal(await calcularHash('ñ', 'SHA-256', webcrypto.subtle), await calcularHash(new TextEncoder().encode('ñ'), 'SHA-256', webcrypto.subtle));
  });

  test('MD5 de abc coincide con el vector de prueba', async () => {
    assert.equal(await calcularHash('abc', 'MD5'), '900150983cd24fb0d6963f7d28e17f72');
  });

  test('MD5 de una entrada vacía coincide con el vector de prueba', async () => {
    assert.equal(await calcularHash('', 'MD5'), 'd41d8cd98f00b204e9800998ecf8427e');
  });

  test('MD5 conserva el resultado al completar bloques y límites de relleno', async () => {
    for (const longitud of [55, 56, 63, 64, 65, 128, 1000]) {
      const texto = 'a'.repeat(longitud);
      const esperado = createHash('md5').update(texto).digest('hex');
      assert.equal(await calcularHash(texto, 'MD5'), esperado);
    }
  });

  test('MD5 admite vistas de bytes con desplazamiento', async () => {
    const bytes = new Uint8Array([0x78, 0x61, 0x62, 0x63, 0x79]);
    assert.equal(await calcularHash(bytes.subarray(1, 4), 'MD5'), '900150983cd24fb0d6963f7d28e17f72');
  });

  test('calcula SHA de bytes con Web Crypto', async () => {
    const esperado = createHash('sha256').update('abc').digest('hex');
    assert.equal(await calcularHash(new TextEncoder().encode('abc'), 'SHA-256', webcrypto.subtle), esperado);
  });

  test('rechaza algoritmos y datos que no están admitidos', async () => {
    await assert.rejects(calcularHash('abc', 'MD6'), { codigo: 'HASH_ALGORITMO', datos: { algoritmo: 'MD6' } });
    await assert.rejects(calcularHash(null, 'MD5'), { codigo: 'HASH_DATOS' });
  });

  test('informa si Web Crypto no está disponible para algoritmos SHA', async () => {
    await assert.rejects(calcularHash('abc', 'SHA-256', null), { codigo: 'HASH_CRIPTO' });
  });

  test('traduce fallos internos de Web Crypto a un error de herramienta', async () => {
    const sutil = { digest: async () => { throw new Error('Fallo criptográfico'); } };
    await assert.rejects(calcularHash('abc', 'SHA-256', sutil), { codigo: 'HASH_CRIPTO' });
  });
});
