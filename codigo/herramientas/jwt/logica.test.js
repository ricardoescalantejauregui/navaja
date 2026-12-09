// SPDX-License-Identifier: AGPL-3.0-only
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { webcrypto } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { decodificarJwt, verificarFirmaJwt } from './logica.js';

const textos = JSON.parse(await readFile(new URL('../../i18n/es.json', import.meta.url)));
const EJEMPLO = textos.herramientas.jwt.ejemplo;

async function crearTokenFirmado(clave, algoritmo = 'HS256') {
  const cabecera = Buffer.from(JSON.stringify({ alg: algoritmo, typ: 'JWT' })).toString('base64url');
  const carga = Buffer.from(JSON.stringify({ sub: '1234567890', nombre: 'Navaja' })).toString('base64url');
  const mensaje = `${cabecera}.${carga}`;
  const claveImportada = await webcrypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(clave),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const firma = await webcrypto.subtle.sign('HMAC', claveImportada, new TextEncoder().encode(mensaje));
  return `${mensaje}.${Buffer.from(firma).toString('base64url')}`;
}

describe('DEV-16 decodificarJwt', () => {
  test('lee la cabecera y la carga del ejemplo', () => {
    const { cabecera, carga } = decodificarJwt(EJEMPLO);
    assert.equal(cabecera.alg, 'HS256');
    assert.equal(carga.name, 'Navaja');
  });

  test('convierte exp en fecha y detecta un token expirado', () => {
    const { fechas, expirado } = decodificarJwt(EJEMPLO, new Date('2030-01-01'));
    assert.equal(fechas.expira.toISOString(), '2023-11-14T23:13:20.000Z');
    assert.equal(expirado, true);
  });

  test('detecta un token vigente', () => {
    assert.equal(decodificarJwt(EJEMPLO, new Date('2020-01-01')).expirado, false);
  });

  test('exige 3 partes', () => {
    assert.throws(() => decodificarJwt('a.b'), { codigo: 'JWT_SEGMENTOS' });
  });

  test('rechaza segmentos ilegibles', () => {
    assert.throws(() => decodificarJwt('a.b.c'), { codigo: 'JWT_INVALIDO' });
  });
});

describe('DEV-16 verificarFirmaJwt', () => {
  test('confirma una firma HS256 válida con la clave correcta', async () => {
    const token = await crearTokenFirmado('secreto');
    assert.equal(await verificarFirmaJwt(token, 'secreto', webcrypto.subtle), true);
  });

  test('marca como inválida la firma cuando la clave no coincide', async () => {
    const token = await crearTokenFirmado('secreto');
    assert.equal(await verificarFirmaJwt(token, 'otra-clave', webcrypto.subtle), false);
  });

  test('omite la verificación si no se proporciona una clave', async () => {
    const token = await crearTokenFirmado('secreto');
    assert.equal(await verificarFirmaJwt(token, '', webcrypto.subtle), null);
    assert.equal(await verificarFirmaJwt(token, null, webcrypto.subtle), null);
  });

  test('rechaza algoritmos distintos de HS256', async () => {
    const token = await crearTokenFirmado('secreto', 'RS256');
    await assert.rejects(verificarFirmaJwt(token, 'secreto', webcrypto.subtle), {
      codigo: 'JWT_ALGORITMO_NO_ADMITIDO',
      datos: { algoritmo: 'RS256' },
    });
  });

  test('rechaza un algoritmo ausente con un mensaje claro', async () => {
    const token = await crearTokenFirmado('secreto', null);
    await assert.rejects(verificarFirmaJwt(token, 'secreto', webcrypto.subtle), {
      codigo: 'JWT_ALGORITMO_NO_ADMITIDO',
      datos: { algoritmo: 'desconocido' },
    });
  });

  test('marca como inválidas firmas Base64URL malformadas', async () => {
    const token = await crearTokenFirmado('secreto');
    const [cabecera, carga] = token.split('.');
    assert.equal(await verificarFirmaJwt(`${cabecera}.${carga}.!`, 'secreto', webcrypto.subtle), false);
    assert.equal(await verificarFirmaJwt(`${cabecera}.${carga}.AA`, 'secreto', webcrypto.subtle), false);
    assert.equal(await verificarFirmaJwt(`${cabecera}.${carga}.a`, 'secreto', webcrypto.subtle), false);
  });

  test('informa si Web Crypto no está disponible', async () => {
    const token = await crearTokenFirmado('secreto');
    await assert.rejects(verificarFirmaJwt(token, 'secreto'), { codigo: 'JWT_CRIPTO_NO_DISPONIBLE' });
    await assert.rejects(verificarFirmaJwt(token, 'secreto', { importKey() {} }), {
      codigo: 'JWT_CRIPTO_NO_DISPONIBLE',
    });
  });

  test('traduce fallos internos de Web Crypto a un error de herramienta', async () => {
    const token = await crearTokenFirmado('secreto');
    const sutil = {
      importKey: async () => {
        throw new Error('Fallo criptográfico');
      },
      verify: async () => true,
    };
    await assert.rejects(verificarFirmaJwt(token, 'secreto', sutil), { codigo: 'JWT_CRIPTO_NO_DISPONIBLE' });
  });
});
