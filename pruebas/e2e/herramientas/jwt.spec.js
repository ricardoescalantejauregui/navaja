// SPDX-License-Identifier: AGPL-3.0-only
// DEV-16 Decodificador JWT: cada prueba lleva el nombre exacto de su escenario.
import { webcrypto } from 'node:crypto';
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const entrada = (page) => page.getByRole('textbox', { name: 'Entrada' });
const clave = (page) => page.getByLabel('Clave de firma (opcional)');
const resultado = (page) => page.getByRole('textbox', { name: 'Resultado' });

async function crearTokenFirmado(secreto, algoritmo = 'HS256') {
  const cabecera = Buffer.from(JSON.stringify({ alg: algoritmo, typ: 'JWT' })).toString('base64url');
  const carga = Buffer.from(JSON.stringify({ sub: '1234567890', nombre: 'Navaja', iat: 1700000000, exp: 4102444800 })).toString(
    'base64url',
  );
  const mensaje = `${cabecera}.${carga}`;
  const claveImportada = await webcrypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secreto),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const firma = await webcrypto.subtle.sign('HMAC', claveImportada, new TextEncoder().encode(mensaje));
  return `${mensaje}.${Buffer.from(firma).toString('base64url')}`;
}

async function revisarAccesibilidad(page) {
  const { violations: violaciones } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violaciones.map(({ id, nodes }) => `${id}: ${nodes[0].target}`)).toEqual([]);
}

test.describe('DEV-16 Decodificador JWT', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/jwt/');
    await expect(page.getByRole('heading', { level: 1, name: 'Decodificador JWT' })).toBeVisible();
  });

  test('Decodificar un token válido', async ({ page }) => {
    const token = await crearTokenFirmado('secreto');
    await entrada(page).fill(token);
    await expect(resultado(page)).toHaveValue(/"alg": "HS256"/);
    await expect(resultado(page)).toHaveValue(/"nombre": "Navaja"/);
    await expect(page.getByText('No se proporcionó una clave; la firma no se verifica.', { exact: true })).toBeVisible();
    await revisarAccesibilidad(page);
  });

  test('Verificar una firma HS256 válida', async ({ page }) => {
    const token = await crearTokenFirmado('secreto');
    await entrada(page).fill(token);
    await clave(page).fill('secreto');
    await expect(page.getByText('Firma válida.', { exact: true })).toBeVisible();
    await revisarAccesibilidad(page);
  });

  test('Marcar una firma HS256 inválida', async ({ page }) => {
    const token = await crearTokenFirmado('secreto');
    await entrada(page).fill(token);
    await clave(page).fill('incorrecta');
    await expect(page.getByText('Firma no válida.', { exact: true })).toBeVisible();
    await revisarAccesibilidad(page);
  });

  test('Rechazar un algoritmo no admitido', async ({ page }) => {
    const token = await crearTokenFirmado('secreto', 'RS256');
    await entrada(page).fill(token);
    await clave(page).fill('secreto');
    await expect(page.getByRole('alert')).toHaveText('Solo se puede verificar HS256; el token usa RS256.');
    await expect(resultado(page)).toHaveValue('');
    await revisarAccesibilidad(page);
  });

  test('No guardar el token ni la clave', async ({ page }) => {
    const token = await crearTokenFirmado('secreto');
    await entrada(page).fill(token);
    await clave(page).fill('secreto');
    await expect(page.getByText('Firma válida.', { exact: true })).toBeVisible();
    const almacenamiento = await page.evaluate(() => JSON.stringify(localStorage));
    expect(almacenamiento).not.toContain(token);
    expect(almacenamiento).not.toContain('secreto');

    await page.reload();
    await expect(entrada(page)).toHaveValue('');
    await expect(clave(page)).toHaveValue('');
    await revisarAccesibilidad(page);
  });
});