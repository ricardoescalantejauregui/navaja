// SPDX-License-Identifier: AGPL-3.0-only
// DIS-05 Paleta desde imagen: los nombres de prueba coinciden con los escenarios.
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const imagen = (page) => page.locator('input[type="file"]');
const paleta = (page) => page.getByRole('img', { name: 'Muestra de colores extraídos' });

async function crearImagenDePrueba(page) {
  const bytes = await page.evaluate(async () => {
    const lienzo = document.createElement('canvas');
    lienzo.width = 4;
    lienzo.height = 1;
    const contexto = lienzo.getContext('2d');
    ['#FF0000', '#0000FF', '#0000FF', '#00FF00'].forEach((color, indice) => {
      contexto.fillStyle = color;
      contexto.fillRect(indice, 0, 1, 1);
    });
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

test.describe('DIS-05 Paleta desde imagen', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/paleta-imagen/');
    await expect(page.getByRole('heading', { level: 1, name: 'Paleta desde imagen' })).toBeVisible();
  });

  test('Extraer colores dominantes de una imagen', async ({ page }) => {
    await page.getByRole('radio', { name: '3 colores' }).check();
    await imagen(page).setInputFiles({ name: 'muestra.png', mimeType: 'image/png', buffer: await crearImagenDePrueba(page) });
    await expect(paleta(page)).toBeVisible();
    await expect(page.getByText('Color 1: #0000FF', { exact: true })).toBeVisible();
    await expect(page.getByText('Color 2: #FF0000', { exact: true })).toBeVisible();
    await expect(page.getByText('Color 3: #00FF00', { exact: true })).toBeVisible();
    await revisarAccesibilidad(page);
  });

  test('Rechazar una imagen sin píxeles legibles', async ({ page }) => {
    await imagen(page).setInputFiles({ name: 'invalida.png', mimeType: 'image/png', buffer: Buffer.from('imagen no válida') });
    await expect(page.getByRole('alert')).toHaveText('No se pudo decodificar la imagen seleccionada.');
    await revisarAccesibilidad(page);
  });

  test('Ignorar píxeles transparentes', async ({ page }) => {
    const bytes = await page.evaluate(async () => {
      const lienzo = document.createElement('canvas');
      lienzo.width = 2;
      lienzo.height = 1;
      const contexto = lienzo.getContext('2d');
      contexto.fillStyle = '#FF0000';
      contexto.fillRect(0, 0, 1, 1);
      contexto.clearRect(1, 0, 1, 1);
      const blob = await new Promise((resolver) => lienzo.toBlob(resolver, 'image/png'));
      return Array.from(new Uint8Array(await blob.arrayBuffer()));
    });
    await imagen(page).setInputFiles({ name: 'transparente.png', mimeType: 'image/png', buffer: Buffer.from(bytes) });
    await expect(page.getByText('Color 1: #FF0000', { exact: true })).toBeVisible();
    await expect(page.getByRole('listitem')).toHaveCount(1);
    await revisarAccesibilidad(page);
  });
});