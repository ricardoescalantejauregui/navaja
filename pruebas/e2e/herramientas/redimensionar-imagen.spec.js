// SPDX-License-Identifier: AGPL-3.0-only
// DIS-24 Redimensionar y recortar imágenes: los nombres de prueba coinciden con los escenarios.
import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const archivoImagen = (page) => page.locator('input[type="file"]');
const ancho = (page) => page.getByLabel('Ancho destino (px)');
const alto = (page) => page.getByLabel('Alto destino (px)');
const vistaPrevia = (page) => page.getByRole('img', { name: 'Vista previa de la imagen ajustada' });

async function crearPng(page, anchoImagen, altoImagen) {
  const bytes = await page.evaluate(async ({ ancho, alto }) => {
    const lienzo = document.createElement('canvas');
    lienzo.width = ancho;
    lienzo.height = alto;
    const contexto = lienzo.getContext('2d');
    contexto.fillStyle = '#FF0000';
    contexto.fillRect(0, 0, ancho / 2, alto);
    contexto.fillStyle = '#0000FF';
    contexto.fillRect(ancho / 2, 0, ancho / 2, alto);
    const blob = await new Promise((resolver) => lienzo.toBlob(resolver, 'image/png'));
    return Array.from(new Uint8Array(await blob.arrayBuffer()));
  }, { ancho: anchoImagen, alto: altoImagen });
  return Buffer.from(bytes);
}

async function revisarAccesibilidad(page) {
  const { violations: violaciones } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violaciones.map(({ id, nodes }) => `${id}: ${nodes[0].target}`)).toEqual([]);
}

test.describe('DIS-24 Redimensionar y recortar imágenes', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/redimensionar-imagen/');
    await expect(page.getByRole('heading', { level: 1, name: 'Redimensionar y recortar imágenes' })).toBeVisible();
  });

  test('Redimensionar una imagen', async ({ page }) => {
    await ancho(page).fill('200');
    await alto(page).fill('100');
    await archivoImagen(page).setInputFiles({ name: 'muestra.png', mimeType: 'image/png', buffer: await crearPng(page, 400, 200) });
    await expect(vistaPrevia(page)).toBeVisible();
    const descarga = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Descargar PNG' }).click();
    const bytes = await readFile(await (await descarga).path());
    expect(bytes.readUInt32BE(16)).toBe(200);
    expect(bytes.readUInt32BE(20)).toBe(100);
    await revisarAccesibilidad(page);
  });

  test('Rechazar dimensiones de destino inválidas', async ({ page }) => {
    await archivoImagen(page).setInputFiles({ name: 'muestra.png', mimeType: 'image/png', buffer: await crearPng(page, 400, 200) });
    await ancho(page).fill('0');
    await expect(page.getByRole('alert')).toHaveText('El ancho y el alto deben ser enteros entre 1 y 8192 píxeles.');
    await revisarAccesibilidad(page);
  });

  test('Recortar al centro para cambiar la proporción', async ({ page }) => {
    await page.getByRole('radio', { name: 'Recortar al centro' }).check();
    await ancho(page).fill('100');
    await alto(page).fill('100');
    await archivoImagen(page).setInputFiles({ name: 'muestra.png', mimeType: 'image/png', buffer: await crearPng(page, 400, 200) });
    await expect(vistaPrevia(page)).toBeVisible();
    await expect(vistaPrevia(page)).toHaveJSProperty('naturalWidth', 100);
    await expect(vistaPrevia(page)).toHaveJSProperty('naturalHeight', 100);
    await revisarAccesibilidad(page);
  });
});