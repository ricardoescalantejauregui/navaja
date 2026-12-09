// SPDX-License-Identifier: AGPL-3.0-only
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { webcrypto } from 'node:crypto';
import { generarHmac } from './logica.js';

describe('DEV-21 generarHmac', () => {
  test('coincide con el vector RFC 4231 de HMAC-SHA-256', async () => {
    const resultado = await generarHmac('Hi There', '\x0b'.repeat(20), 'SHA-256', webcrypto.subtle);
    assert.equal(resultado.hexadecimal, 'b0344c61d8db38535ca8afceaf0bf12b881dc200c9833da726e9376c2e32cff7');
    assert.equal(resultado.base64, 'sDRMYdjbOFNcqK/OrwvxK4gdwgDJgz2nJuk3bC4yz/c=');
  });

  test('coincide con el vector RFC 4231 de HMAC-SHA-256 con clave larga', async () => {
    const clave = new Uint8Array(131).fill(0xaa);
    const mensaje = 'Test Using Larger Than Block-Size Key - Hash Key First';
    const resultado = await generarHmac(mensaje, clave, 'SHA-256', webcrypto.subtle);
    assert.equal(resultado.hexadecimal, '60e431591ee0b67f0d8a26aacbf5b77f8e0bc6213728c5140546040f0ee37f54');
  });

  test('admite SHA-1, SHA-384 y SHA-512', async () => {
    assert.equal((await generarHmac('mensaje', 'clave', 'SHA-1', webcrypto.subtle)).hexadecimal.length, 40);
    assert.equal((await generarHmac('mensaje', 'clave', 'SHA-384', webcrypto.subtle)).hexadecimal.length, 96);
    assert.equal((await generarHmac('mensaje', 'clave', 'SHA-512', webcrypto.subtle)).hexadecimal.length, 128);
  });

  test('rechaza una clave vacía y algoritmos no admitidos', async () => {
    await assert.rejects(generarHmac('mensaje', '', 'SHA-256', webcrypto.subtle), { codigo: 'HMAC_CLAVE' });
    await assert.rejects(generarHmac('mensaje', 'clave', 'MD5', webcrypto.subtle), {
      codigo: 'HMAC_ALGORITMO',
      datos: { algoritmo: 'MD5' },
    });
  });

  test('rechaza datos y APIs criptográficas no admitidos', async () => {
    await assert.rejects(generarHmac(null, 'clave', 'SHA-256', webcrypto.subtle), { codigo: 'HMAC_DATOS' });
    await assert.rejects(generarHmac('mensaje', 'clave', 'SHA-256', null), { codigo: 'HMAC_CRIPTO' });
  });

  test('traduce fallos internos de Web Crypto', async () => {
    const sutil = { importKey: async () => ({}), sign: async () => { throw new Error('Fallo'); } };
    await assert.rejects(generarHmac('mensaje', 'clave', 'SHA-256', sutil), { codigo: 'HMAC_CRIPTO' });
  });
});