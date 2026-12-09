// SPDX-License-Identifier: AGPL-3.0-only
// DIS-08 Generador de degradados: los nombres de prueba coinciden con los escenarios.
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const colorInicio = (page) => page.getByLabel('Color inicial');
const colorFin = (page) => page.getByLabel('Color final');
const resultado = (page) => page.getByRole('textbox', { name: 'Resultado' });

async function revisarAccesibilidad(page) {
  const { violations: violaciones } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violaciones.map(({ id, nodes }) => `${id}: ${nodes[0].target}`)).toEqual([]);
}

test.describe('DIS-08 Generador de degradados', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/degradados/');
    await expect(page.getByRole('heading', { level: 1, name: 'Generador de degradados' })).toBeVisible();
  });

  test('Generar un degradado lineal', async ({ page }) => {
    await colorInicio(page).fill('#ff0000');
    await colorFin(page).fill('#0000ff');
    await page.getByRole('radio', { name: '45°' }).check();
    await expect(resultado(page)).toHaveValue('linear-gradient(45deg, #FF0000 0%, #0000FF 100%)');
    await revisarAccesibilidad(page);
  });

  test('Rechazar un color HEX inválido', async ({ page }) => {
    await colorInicio(page).fill('rojo');
    await expect(page.getByRole('alert')).toHaveText('Los colores deben ser valores HEX de 3 o 6 dígitos.');
    await revisarAccesibilidad(page);
  });

  test('Generar un degradado radial', async ({ page }) => {
    await page.getByRole('radio', { name: 'Radial' }).check();
    await expect(resultado(page)).toHaveValue('radial-gradient(circle, #FF0000 0%, #0000FF 100%)');
    await revisarAccesibilidad(page);
  });
});