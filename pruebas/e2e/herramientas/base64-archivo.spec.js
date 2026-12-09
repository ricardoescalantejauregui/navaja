// SPDX-License-Identifier: AGPL-3.0-only
// DEV-13 Base64 de imagen o archivo: los nombres de prueba coinciden con los escenarios.
import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const entrada = (page) => page.getByRole('textbox', { name: 'Data URI' });

async function crearPng(page) {
  const bytes = await page.evaluate(async () => {
    const lienzo = document.createElement('canvas');
    lienzo.width = 2;
    lienzo.height = 2;
    lienzo.getContext('2d').fillRect(0, 0, 2, 2);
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

test.describe('DEV-13 Base64 de imagen o archivo', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/base64-archivo/');
    await expect(page.getByRole('heading', { level: 1, name: 'Base64 de imagen o archivo' })).toBeVisible();
  });

  test('Codificar una imagen a Data URI', async ({ page }) => {
    await page.locator('input[type="file"]').setInputFiles({ name: 'muestra.png', mimeType: 'image/png', buffer: await crearPng(page) });
    await expect(page.getByRole('textbox', { name: 'Resultado' })).toHaveValue(/^data:image\/png;base64,/);
    await revisarAccesibilidad(page);
  });

  test('Rechazar un Data URI inválido', async ({ page }) => {
    await page.getByRole('radio', { name: 'Data URI a archivo' }).check();
    await entrada(page).fill('esto no es un data uri');
    await expect(page.getByRole('alert')).toHaveText('El texto no es un Data URI en Base64. Debe empezar con data:tipo;base64,');
    await revisarAccesibilidad(page);
  });

  test('Recuperar un SVG desde Data URI', async ({ page }) => {
    const dataUri = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjwvc3ZnPg==';
    await page.getByRole('radio', { name: 'Data URI a archivo' }).check();
    await entrada(page).fill(dataUri);
    await expect(page.getByRole('img', { name: 'Vista previa de la imagen' })).toBeVisible();
    const descarga = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Descargar' }).click();
    expect((await descarga).suggestedFilename()).toBe('archivo-decodificado.svg');
    const bytes = await readFile(await (await descarga).path());
    expect(bytes.toString('utf8')).toContain('<svg');
    await revisarAccesibilidad(page);
  });
});