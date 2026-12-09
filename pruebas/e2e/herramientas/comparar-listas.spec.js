// SPDX-License-Identifier: AGPL-3.0-only
// DEV-30 Comparador de listas: los nombres de prueba coinciden con los escenarios.
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const listaA = (page) => page.getByLabel('Lista A');
const listaB = (page) => page.getByRole('textbox', { name: 'Lista B' });
const resultado = (page) => page.getByRole('textbox', { name: 'Resultado' });

async function revisarAccesibilidad(page) {
  const { violations: violaciones } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violaciones.map(({ id, nodes }) => `${id}: ${nodes[0].target}`)).toEqual([]);
}

test.describe('DEV-30 Comparador de listas', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/comparar-listas/');
    await expect(page.getByRole('heading', { level: 1, name: 'Comparador de listas' })).toBeVisible();
  });

  test('Obtener la unión de dos listas sin duplicados', async ({ page }) => {
    await listaA(page).fill('manzana\npera\npera');
    await listaB(page).fill('pera\nuvas');
    await expect(resultado(page)).toHaveValue('manzana\npera\nuvas');
    await revisarAccesibilidad(page);
  });

  test('Ignorar mayúsculas y espacios al comparar', async ({ page }) => {
    await page.getByRole('radio', { name: 'Intersección' }).check();
    await page.getByLabel('Ignorar mayúsculas y minúsculas').check();
    await page.getByLabel('Ignorar espacios internos').check();
    await listaA(page).fill('Casa Azul');
    await listaB(page).fill('casaazul');
    await expect(resultado(page)).toHaveValue('Casa Azul');
    await revisarAccesibilidad(page);
  });
});