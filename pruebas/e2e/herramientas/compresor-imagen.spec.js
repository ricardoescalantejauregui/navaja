// SPDX-License-Identifier: AGPL-3.0-only
// DIS-23 Compresor de imágenes: los nombres de prueba coinciden con los escenarios.
import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const archivoImagen = (page) => page.locator('input[type="file"]');
const vistaPrevia = (page) => page.getByRole('img', { name: 'Vista previa de la imagen comprimida' });

async function crearPng(page, ancho, alto) {
  const bytes = await page.evaluate(async ({ anchoImagen, altoImagen }) => {
    const lienzo = document.createElement('canvas');
    lienzo.width = anchoImagen;
    lienzo.height = altoImagen;
    const contexto = lienzo.getContext('2d');
    const gradiente = contexto.createLinearGradient(0, 0, anchoImagen, altoImagen);
    gradiente.addColorStop(0, '#FF0000');
    gradiente.addColorStop(1, '#0000FF');
    contexto.fillStyle = gradiente;
    contexto.fillRect(0, 0, anchoImagen, altoImagen);
    const blob = await new Promise((resolver) => lienzo.toBlob(resolver, 'image/png'));
    return Array.from(new Uint8Array(await blob.arrayBuffer()));
  }, { anchoImagen: ancho, altoImagen: alto });
  return Buffer.from(bytes);
}

async function revisarAccesibilidad(page) {
  const { violations: violaciones } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violaciones.map(({ id, nodes }) => `${id}: ${nodes[0].target}`)).toEqual([]);
}

test.describe('DIS-23 Compresor de imágenes', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/compresor-imagen/');
    await expect(page.getByRole('heading', { level: 1, name: 'Compresor de imágenes' })).toBeVisible();
  });

  test('Comprimir una imagen PNG a WebP', async ({ page }) => {
    await page.getByRole('radio', { name: 'WebP' }).check();
    await archivoImagen(page).setInputFiles({
      name: 'muestra.png',
      mimeType: 'image/png',
      buffer: await crearPng(page, 256, 256),
    });
    await expect(vistaPrevia(page)).toBeVisible();
    await expect(page.getByText(/Original: .* · Comprimido: .* · Reducción:/)).toBeVisible();
    const descarga = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Descargar imagen comprimida' }).click();
    const archivo = await descarga;
    expect(archivo.suggestedFilename()).toBe('imagen-comprimida.webp');
    const bytes = await readFile(await archivo.path());
    expect(bytes.toString('ascii', 0, 4)).toBe('RIFF');
    await revisarAccesibilidad(page);
  });

  test('Rechazar un archivo que no es una imagen', async ({ page }) => {
    await archivoImagen(page).setInputFiles({ name: 'invalida.png', mimeType: 'image/png', buffer: Buffer.from('no es imagen') });
    await expect(page.getByRole('alert')).toHaveText('No se pudo leer la imagen seleccionada.');
    await revisarAccesibilidad(page);
  });

  test('Informar si el archivo comprimido aumenta de tamaño', async ({ page }) => {
    await page.getByRole('radio', { name: 'JPEG' }).check();
    await archivoImagen(page).setInputFiles({
      name: 'pixel.png',
      mimeType: 'image/png',
      buffer: await crearPng(page, 1, 1),
    });
    await expect(vistaPrevia(page)).toBeVisible();
    await expect(page.getByText(/Reducción: -/)).toBeVisible();
    await revisarAccesibilidad(page);
  });
});