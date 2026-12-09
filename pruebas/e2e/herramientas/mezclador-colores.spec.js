// SPDX-License-Identifier: AGPL-3.0-only
// DIS-09 Mezclador de colores: los nombres de prueba coinciden con los escenarios.
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const colorA = (page) => page.getByLabel('Primer color');
const colorB = (page) => page.getByLabel('Segundo color');
const resultado = (page) => page.getByRole('textbox', { name: 'Resultado' });

async function revisarAccesibilidad(page) {
  const { violations: violaciones } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violaciones.map(({ id, nodes }) => `${id}: ${nodes[0].target}`)).toEqual([]);
}

test.describe('DIS-09 Mezclador de colores', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/mezclador-color/');
    await expect(page.getByRole('heading', { level: 1, name: 'Mezclador de colores' })).toBeVisible();
  });

  test('Mezclar rojo y azul en RGB', async ({ page }) => {
    await colorA(page).fill('#FF0000');
    await colorB(page).fill('#0000FF');
    await expect(resultado(page)).toHaveValue('Color mezclado: #800080');
    await revisarAccesibilidad(page);
  });

  test('Rechazar un color HEX inválido', async ({ page }) => {
    await colorA(page).fill('rojo');
    await expect(page.getByRole('alert')).toHaveText('Los colores deben ser valores HEX de 3 o 6 dígitos.');
    await revisarAccesibilidad(page);
  });

  test('Mezclar rojo y azul por el camino HSL más corto', async ({ page }) => {
    await page.getByRole('radio', { name: 'HSL' }).check();
    await colorA(page).fill('#FF0000');
    await colorB(page).fill('#0000FF');
    await expect(resultado(page)).toHaveValue('Color mezclado: #FF00FF');
    await revisarAccesibilidad(page);
  });

  test('Mezclar al 25 por ciento en RGB', async ({ page }) => {
    await page.getByRole('radio', { name: '25 %' }).check();
    await colorA(page).fill('#FF0000');
    await colorB(page).fill('#0000FF');
    await expect(resultado(page)).toHaveValue('Color mezclado: #4000BF');
    await revisarAccesibilidad(page);
  });
});