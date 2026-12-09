// SPDX-License-Identifier: AGPL-3.0-only
// DEV-20 Hash y checksum: los nombres de prueba coinciden con los escenarios.
import { createHash } from 'node:crypto';
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const entrada = (page) => page.getByRole('textbox', { name: 'Entrada' });
const resultado = (page) => page.getByRole('textbox', { name: 'Resultado' });

async function revisarAccesibilidad(page) {
  const { violations: violaciones } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violaciones.map(({ id, nodes }) => `${id}: ${nodes[0].target}`)).toEqual([]);
}

test.describe('DEV-20 Hash y checksum', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/hash/');
    await expect(page.getByRole('heading', { level: 1, name: 'Hash y checksum' })).toBeVisible();
  });

  test('Calcular SHA-256 de abc', async ({ page }) => {
    await entrada(page).fill('abc');
    await expect(resultado(page)).toHaveValue('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
    await revisarAccesibilidad(page);
  });

  test('Calcular MD5 de abc', async ({ page }) => {
    await page.getByRole('radio', { name: 'MD5 (solo compatibilidad)' }).check();
    await entrada(page).fill('abc');
    await expect(resultado(page)).toHaveValue('900150983cd24fb0d6963f7d28e17f72');
    await revisarAccesibilidad(page);
  });

  test('Procesar un archivo grande en un Web Worker', async ({ page }) => {
    const bytes = Buffer.alloc(1024 * 1024 + 1, 0x61);
    const esperado = createHash('sha256').update(bytes).digest('hex');
    await page.locator('input[type="file"]').setInputFiles({
      name: 'muestra.txt',
      mimeType: 'text/plain',
      buffer: bytes,
    });
    await expect(resultado(page)).toHaveValue(esperado);
    await revisarAccesibilidad(page);
  });
});