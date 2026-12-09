// SPDX-License-Identifier: AGPL-3.0-only
// DIS-07 Simulador de daltonismo: los nombres de prueba coinciden con los escenarios.
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

async function crearImagen(page, alfa = 1) {
  const bytes = await page.evaluate(async (transparencia) => {
    const lienzo = document.createElement('canvas');
    lienzo.width = 2;
    lienzo.height = 1;
    const contexto = lienzo.getContext('2d');
    contexto.fillStyle = `rgba(255, 0, 0, ${transparencia})`;
    contexto.fillRect(0, 0, 1, 1);
    contexto.fillStyle = '#00FF00';
    contexto.fillRect(1, 0, 1, 1);
    const blob = await new Promise((resolver) => lienzo.toBlob(resolver, 'image/png'));
    return Array.from(new Uint8Array(await blob.arrayBuffer()));
  }, alfa);
  return Buffer.from(bytes);
}

async function revisarAccesibilidad(page) {
  const { violations: violaciones } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violaciones.map(({ id, nodes }) => `${id}: ${nodes[0].target}`)).toEqual([]);
}

test.describe('DIS-07 Simulador de daltonismo', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/simulador-daltonismo/');
    await expect(page.getByRole('heading', { level: 1, name: 'Simulador de daltonismo' })).toBeVisible();
  });

  test('Simular una imagen con protanopía', async ({ page }) => {
    await page.locator('input[type="file"]').setInputFiles({ name: 'muestra.png', mimeType: 'image/png', buffer: await crearImagen(page) });
    await expect(page.getByRole('img', { name: 'Original' })).toBeVisible();
    await expect(page.getByRole('img', { name: 'Simulación' })).toBeVisible();
    await revisarAccesibilidad(page);
  });

  test('Rechazar un archivo que no es una imagen', async ({ page }) => {
    await page.locator('input[type="file"]').setInputFiles({ name: 'archivo.pdf', mimeType: 'application/pdf', buffer: Buffer.from('pdf') });
    await expect(page.getByRole('alert')).toHaveText('El archivo no es una imagen compatible');
    await revisarAccesibilidad(page);
  });

  test('Conservar la transparencia de la imagen', async ({ page }) => {
    await page.locator('input[type="file"]').setInputFiles({ name: 'alfa.png', mimeType: 'image/png', buffer: await crearImagen(page, 0.4) });
    const alfaOriginal = await page.locator('canvas').nth(0).evaluate((lienzo) => lienzo.getContext('2d').getImageData(0, 0, 1, 1).data[3]);
    const alfaSimulado = await page.locator('canvas').nth(1).evaluate((lienzo) => lienzo.getContext('2d').getImageData(0, 0, 1, 1).data[3]);
    expect(alfaSimulado).toBe(alfaOriginal);
    await revisarAccesibilidad(page);
  });
});