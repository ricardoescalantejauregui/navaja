// SPDX-License-Identifier: AGPL-3.0-only
// DIS-19 Generador de glassmorphism: los nombres de prueba coinciden con los escenarios.
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const color = (page) => page.getByLabel('Color HEX');
const desenfoque = (page) => page.getByLabel('Desenfoque (0–40 px)');
const resultado = (page) => page.getByRole('textbox', { name: 'Resultado' });

async function revisarAccesibilidad(page) {
  const { violations: violaciones } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violaciones.map(({ id, nodes }) => `${id}: ${nodes[0].target}`)).toEqual([]);
}

test.describe('DIS-19 Generador de glassmorphism', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/glassmorphism/');
    await expect(page.getByRole('heading', { level: 1, name: 'Generador de glassmorphism' })).toBeVisible();
  });

  test('Generar CSS de glassmorphism', async ({ page }) => {
    await expect(resultado(page)).toHaveValue(/background-color: rgba\(255, 255, 255, 0\.2\);/);
    await expect(resultado(page)).toHaveValue(/backdrop-filter: blur\(12px\);/);
    await expect(resultado(page)).toHaveValue(/-webkit-backdrop-filter:/);
    await revisarAccesibilidad(page);
  });

  test('Rechazar un color HEX inválido', async ({ page }) => {
    await color(page).fill('cristal');
    await expect(page.getByRole('alert')).toHaveText('El color debe ser un HEX de 3 o 6 dígitos.');
    await revisarAccesibilidad(page);
  });

  test('Generar un vidrio sin desenfoque', async ({ page }) => {
    await desenfoque(page).fill('0');
    await expect(resultado(page)).toHaveValue(/backdrop-filter: blur\(0px\);/);
    await revisarAccesibilidad(page);
  });
});