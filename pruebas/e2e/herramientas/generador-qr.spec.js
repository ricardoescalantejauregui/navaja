// SPDX-License-Identifier: AGPL-3.0-only
// DEV-18 Generador QR: los nombres de prueba coinciden con los escenarios.
import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const lienzo = (page) => page.getByRole('img', { name: 'Código QR generado' });

async function revisarAccesibilidad(page) {
  const { violations: violaciones } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violaciones.map(({ id, nodes }) => `${id}: ${nodes[0].target}`)).toEqual([]);
}

test.describe('DEV-18 Generador QR', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/generador-qr/');
    await expect(page.getByRole('heading', { level: 1, name: 'Generador QR' })).toBeVisible();
  });

  test('Generar un código QR para una red WiFi', async ({ page }) => {
    await page.getByRole('radio', { name: 'WiFi' }).check();
    await page.getByLabel('Nombre de la red (SSID)').fill('Navaja Invitados');
    await page.getByLabel('Contraseña WiFi').fill('clave-segura-123');
    await expect(lienzo(page)).toBeVisible();
    const almacenamiento = await page.evaluate(() => JSON.stringify(localStorage));
    expect(almacenamiento).not.toContain('clave-segura-123');
    await revisarAccesibilidad(page);
  });

  test('Generar un código QR para una vCard', async ({ page }) => {
    await page.getByRole('radio', { name: 'vCard' }).check();
    await page.getByLabel('Nombre').fill('Ana');
    await page.getByLabel('Apellido').fill('Ñu');
    await page.getByLabel('Teléfono').fill('+52 55 1234 5678');
    await expect(lienzo(page)).toBeVisible();
    await revisarAccesibilidad(page);
  });

  test('Rechazar una red protegida sin contraseña', async ({ page }) => {
    await page.getByRole('radio', { name: 'WiFi' }).check();
    await page.getByLabel('Nombre de la red (SSID)').fill('Navaja Segura');
    await expect(page.getByRole('alert')).toHaveText('Escribe la contraseña de la red WiFi.');
    await expect(lienzo(page)).toHaveCount(0);
    await revisarAccesibilidad(page);
  });

  test('Escapar separadores en los datos WiFi', async ({ page }) => {
    await page.getByRole('radio', { name: 'WiFi' }).check();
    await page.getByLabel('Nombre de la red (SSID)').fill('Red;Uno,2');
    await page.getByLabel('Contraseña WiFi').fill('clave:1');
    await expect(lienzo(page)).toBeVisible();
    await revisarAccesibilidad(page);
  });

  test('Ajustar el tamaño del código QR', async ({ page }) => {
    await page.getByRole('textbox', { name: 'Entrada' }).fill('https://navaja.dev');
    const codigo = lienzo(page);
    await expect(codigo).toBeVisible();
    await page.getByRole('radio', { name: '16 px por módulo' }).check();
    const ancho = await codigo.evaluate((elemento) => elemento.width);
    expect(ancho % 16).toBe(0);

    const descarga = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Descargar SVG' }).click();
    const archivo = await descarga;
    expect(archivo.suggestedFilename()).toBe('codigo-qr.svg');
    const svg = await readFile(await archivo.path(), 'utf8');
    expect(svg).toContain(`width="${ancho}" height="${ancho}"`);
    await revisarAccesibilidad(page);
  });
});