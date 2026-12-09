// SPDX-License-Identifier: AGPL-3.0-only
// DEV-19 Lector QR: los nombres de prueba coinciden con los escenarios.
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const resultado = (page) => page.getByRole('textbox', { name: 'Resultado' });
const imagen = (page) => page.locator('input[type="file"]');

async function revisarAccesibilidad(page) {
  const { violations: violaciones } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violaciones.map(({ id, nodes }) => `${id}: ${nodes[0].target}`)).toEqual([]);
}

test.describe('DEV-19 Lector QR', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/lector-qr/');
    await expect(page.getByRole('heading', { level: 1, name: 'Lector QR' })).toBeVisible();
  });

  test('Leer un código QR desde una imagen', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(globalThis, 'BarcodeDetector', {
        configurable: true,
        value: class {
          async detect() {
            return [{ rawValue: 'contenido de prueba' }];
          }
        },
      });
      Object.defineProperty(globalThis, 'createImageBitmap', {
        configurable: true,
        value: async () => ({ close() {} }),
      });
    });
    await page.reload();
    await imagen(page).setInputFiles({ name: 'codigo.png', mimeType: 'image/png', buffer: Buffer.from('imagen') });
    await expect(resultado(page)).toHaveValue('contenido de prueba');
    await revisarAccesibilidad(page);
  });

  test('Informar si BarcodeDetector no está disponible', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(globalThis, 'BarcodeDetector', { configurable: true, value: undefined });
    });
    await page.reload();
    await imagen(page).setInputFiles({ name: 'imagen.png', mimeType: 'image/png', buffer: Buffer.from('imagen') });
    await expect(page.getByRole('alert')).toHaveText('Tu navegador no admite esta función.');
    await revisarAccesibilidad(page);
  });

  test('Informar si la imagen no tiene un código QR', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(globalThis, 'BarcodeDetector', {
        configurable: true,
        value: class {
          async detect() {
            return [];
          }
        },
      });
      Object.defineProperty(globalThis, 'createImageBitmap', {
        configurable: true,
        value: async () => ({ close() {} }),
      });
    });
    await page.reload();
    await imagen(page).setInputFiles({ name: 'imagen.png', mimeType: 'image/png', buffer: Buffer.from('imagen') });
    await expect(page.getByRole('alert')).toHaveText('No se encontró un código QR en la imagen.');
    await revisarAccesibilidad(page);
  });
});