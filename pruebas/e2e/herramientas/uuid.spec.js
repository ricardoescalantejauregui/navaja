// SPDX-License-Identifier: AGPL-3.0-only
// DEV-22 Generador UUID, ULID y NanoID: los nombres de prueba coinciden con los escenarios.
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const cantidad = (page) => page.getByRole('textbox', { name: 'Cantidad (1–1000)' });
const resultado = (page) => page.getByRole('textbox', { name: 'Resultado' });

async function revisarAccesibilidad(page) {
  const { violations: violaciones } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violaciones.map(({ id, nodes }) => `${id}: ${nodes[0].target}`)).toEqual([]);
}

test.describe('DEV-22 Generador UUID, ULID y NanoID', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/uuid/');
    await expect(page.getByRole('heading', { level: 1, name: 'Generador UUID, ULID y NanoID' })).toBeVisible();
  });

  test('Generar UUID v4', async ({ page }) => {
    await cantidad(page).fill('1');
    await expect(resultado(page)).toHaveValue(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    await revisarAccesibilidad(page);
  });

  test('Generar UUID v7', async ({ page }) => {
    await page.getByRole('radio', { name: 'UUID v7' }).check();
    await cantidad(page).fill('1');
    await expect(resultado(page)).toHaveValue(/^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    await revisarAccesibilidad(page);
  });

  test('Generar ULID', async ({ page }) => {
    await page.getByRole('radio', { name: 'ULID' }).check();
    await cantidad(page).fill('1');
    await expect(resultado(page)).toHaveValue(/^[0-9A-HJKMNP-TV-Z]{26}$/);
    await revisarAccesibilidad(page);
  });

  test('Generar NanoID', async ({ page }) => {
    await page.getByRole('radio', { name: 'NanoID' }).check();
    await cantidad(page).fill('1');
    await expect(resultado(page)).toHaveValue(/^[-_A-Za-z0-9]{21}$/);
    await revisarAccesibilidad(page);
  });

  test('Rechazar una cantidad fuera del rango permitido', async ({ page }) => {
    await cantidad(page).fill('1001');
    await expect(page.getByRole('alert')).toHaveText('La cantidad debe ser un entero entre 1 y 1000.');
    await expect(resultado(page)).toHaveValue('');
    await revisarAccesibilidad(page);
  });

  test('Descargar los identificadores generados', async ({ page }) => {
    await cantidad(page).fill('2');
    await expect(resultado(page)).toHaveValue(/^[0-9a-f-]+\n[0-9a-f-]+$/);
    const descarga = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Descargar' }).click();
    expect((await descarga).suggestedFilename()).toBe('identificadores.txt');
    await revisarAccesibilidad(page);
  });
});