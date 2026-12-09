// SPDX-License-Identifier: AGPL-3.0-only
// DIS-22 Convertidor de imágenes: los nombres de prueba coinciden con los escenarios.
import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const imagen = (page) => page.locator('input[type="file"]');
const vistaPrevia = (page) => page.getByRole('img', { name: 'Vista previa de la imagen convertida' });

async function crearPng(page) {
  const bytes = await page.evaluate(async () => {
    const lienzo = document.createElement('canvas');
    lienzo.width = 2;
    lienzo.height = 2;
    const contexto = lienzo.getContext('2d');
    contexto.fillStyle = '#FF0000';
    contexto.fillRect(0, 0, 1, 2);
    contexto.fillStyle = '#0000FF';
    contexto.fillRect(1, 0, 1, 2);
    const blob = await new Promise((resolver) => lienzo.toBlob(resolver, 'image/png'));
    return Array.from(new Uint8Array(await blob.arrayBuffer()));
  });
  return Buffer.from(bytes);
}

async function revisarAccesibilidad(page) {
  const { violations: violaciones } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violaciones.map(({ id, nodes }) => `${id}: ${nodes[0].target}`)).toEqual([]);
}

test.describe('DIS-22 Convertidor de imágenes', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/convertidor-imagen/');
    await expect(page.getByRole('heading', { level: 1, name: 'Convertidor de imágenes' })).toBeVisible();
  });

  test('Convertir una imagen PNG a WebP', async ({ page }) => {
    await page.getByRole('radio', { name: 'WebP' }).check();
    await imagen(page).setInputFiles({ name: 'muestra.png', mimeType: 'image/png', buffer: await crearPng(page) });
    await expect(vistaPrevia(page)).toBeVisible();
    await expect(page.getByText('2 × 2 píxeles ·')).toBeVisible();
    const descarga = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Descargar imagen' }).click();
    const archivo = await descarga;
    expect(archivo.suggestedFilename()).toBe('imagen-convertida.webp');
    const contenido = await readFile(await archivo.path());
    expect(contenido.toString('ascii', 0, 4)).toBe('RIFF');
    await revisarAccesibilidad(page);
  });

  test('Rechazar un archivo que no es una imagen', async ({ page }) => {
    await imagen(page).setInputFiles({ name: 'no-es-imagen.png', mimeType: 'image/png', buffer: Buffer.from('texto') });
    await expect(page.getByRole('alert')).toHaveText('No se pudo leer la imagen seleccionada.');
    await revisarAccesibilidad(page);
  });

});