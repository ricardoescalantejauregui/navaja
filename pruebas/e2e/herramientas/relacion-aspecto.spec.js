// SPDX-License-Identifier: AGPL-3.0-only
// DIS-15 Calculadora de relación de aspecto: los nombres de prueba coinciden con los escenarios.
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const ancho = (page) => page.getByRole('textbox', { name: 'Ancho (px)' });
const alto = (page) => page.getByLabel('Alto (px)');
const resultado = (page) => page.getByRole('textbox', { name: 'Resultado' });

async function revisarAccesibilidad(page) {
  const { violations: violaciones } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violaciones.map(({ id, nodes }) => `${id}: ${nodes[0].target}`)).toEqual([]);
}

test.describe('DIS-15 Calculadora de relación de aspecto', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/aspect-ratio/');
    await expect(page.getByRole('heading', { level: 1, name: 'Calculadora de relación de aspecto' })).toBeVisible();
  });

  test('Calcular una relación 16:9', async ({ page }) => {
    await ancho(page).fill('1920');
    await alto(page).fill('1080');
    await expect(resultado(page)).toHaveValue('Proporción: 16:9\nFactor: 1.7778');
    await revisarAccesibilidad(page);
  });

  test('Rechazar una dimensión igual a cero', async ({ page }) => {
    await ancho(page).fill('0');
    await expect(page.getByRole('alert')).toHaveText('El ancho y el alto deben ser enteros entre 1 y 100000.');
    await revisarAccesibilidad(page);
  });

  test('Calcular una relación cuadrada', async ({ page }) => {
    await ancho(page).fill('1');
    await alto(page).fill('1');
    await expect(resultado(page)).toHaveValue('Proporción: 1:1\nFactor: 1.0000');
    await revisarAccesibilidad(page);
  });
});