// SPDX-License-Identifier: AGPL-3.0-only
// DIS-13 Generador de grid CSS: los nombres de prueba coinciden con los escenarios.
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const columnas = (page) => page.getByRole('textbox', { name: 'Columnas' });
const filas = (page) => page.getByLabel('Filas');
const separacion = (page) => page.getByLabel('Separación');
const resultado = (page) => page.getByRole('textbox', { name: 'Resultado' });

async function revisarAccesibilidad(page) {
  const { violations: violaciones } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violaciones.map(({ id, nodes }) => `${id}: ${nodes[0].target}`)).toEqual([]);
}

test.describe('DIS-13 Generador de grid CSS', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/grid-css/');
    await expect(page.getByRole('heading', { level: 1, name: 'Generador de grid CSS' })).toBeVisible();
  });

  test('Generar CSS Grid de tres columnas', async ({ page }) => {
    await columnas(page).fill('3');
    await filas(page).fill('2');
    await separacion(page).fill('1.5');
    await expect(resultado(page)).toHaveValue(/grid-template-columns: repeat\(3, minmax\(0, 1fr\)\)/);
    await expect(resultado(page)).toHaveValue(/gap: 1.5rem;/);
    await revisarAccesibilidad(page);
  });

  test('Rechazar una cantidad de columnas fuera de rango', async ({ page }) => {
    await columnas(page).fill('0');
    await expect(page.getByRole('alert')).toHaveText('Columnas y filas deben ser enteros entre 1 y 12.');
    await revisarAccesibilidad(page);
  });

  test('Generar una cuadrícula de una sola celda', async ({ page }) => {
    await columnas(page).fill('1');
    await filas(page).fill('1');
    await expect(resultado(page)).toHaveValue(/grid-template-columns: repeat\(1, minmax\(0, 1fr\)\)/);
    await expect(resultado(page)).toHaveValue(/grid-template-rows: repeat\(1, minmax\(0, 1fr\)\)/);
    await revisarAccesibilidad(page);
  });
});