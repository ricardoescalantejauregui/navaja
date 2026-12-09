// SPDX-License-Identifier: AGPL-3.0-only
// DEV-32 Utilidades de texto: los nombres de prueba coinciden con los escenarios.
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const entrada = (page) => page.getByRole('textbox', { name: 'Texto para procesar' });
const resultado = (page) => page.getByRole('textbox', { name: 'Resultado' });

async function revisarAccesibilidad(page) {
  const { violations: violaciones } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violaciones.map(({ id, nodes }) => `${id}: ${nodes[0].target}`)).toEqual([]);
}

test.describe('DEV-32 Utilidades de texto', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/utilidades-texto/');
    await expect(page.getByRole('heading', { level: 1, name: 'Utilidades de texto' })).toBeVisible();
  });

  test('Contar grafemas, palabras y líneas', async ({ page }) => {
    await entrada(page).fill('e\u0301 😀\nA');
    await expect(resultado(page)).toHaveValue('Caracteres: 5\nPalabras: 2\nLíneas: 2');
    await revisarAccesibilidad(page);
  });

  test('Ordenar líneas', async ({ page }) => {
    await page.getByRole('radio', { name: 'Ordenar líneas' }).check();
    await entrada(page).fill('zeta\nMango\nalfa');
    await expect(resultado(page)).toHaveValue('alfa\nMango\nzeta');
    await revisarAccesibilidad(page);
  });

  test('Quitar líneas duplicadas', async ({ page }) => {
    await page.getByRole('radio', { name: 'Quitar duplicados' }).check();
    await entrada(page).fill('uno\ndos\nuno');
    await expect(resultado(page)).toHaveValue('uno\ndos');
    await revisarAccesibilidad(page);
  });

  test('Cambiar a camelCase', async ({ page }) => {
    await page.getByRole('radio', { name: 'Cambiar caso' }).check();
    await entrada(page).fill('¡Hola, Mañana Ñu!');
    await expect(resultado(page)).toHaveValue('holaMañanaÑu');
    await revisarAccesibilidad(page);
  });
});