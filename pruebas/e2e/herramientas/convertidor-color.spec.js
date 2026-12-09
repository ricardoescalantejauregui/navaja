// SPDX-License-Identifier: AGPL-3.0-only
// DIS-01 Convertidor de color: los nombres de prueba coinciden con los escenarios.
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const entrada = (page) => page.getByRole('textbox', { name: 'Color CSS' });
const resultado = (page) => page.getByRole('textbox', { name: 'Resultado' });

async function revisarAccesibilidad(page) {
  const { violations: violaciones } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violaciones.map(({ id, nodes }) => `${id}: ${nodes[0].target}`)).toEqual([]);
}

test.describe('DIS-01 Convertidor de color', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/convertidor-color/');
    await expect(page.getByRole('heading', { level: 1, name: 'Convertidor de color' })).toBeVisible();
  });

  test('Convertir rojo a formatos CSS', async ({ page }) => {
    await entrada(page).fill('#FF0000');
    await expect(resultado(page)).toHaveValue(/^HEX: #FF0000\nRGB: rgb\(255 0 0\)\nHSL: hsl\(0 100% 50%\)/);
    await expect(resultado(page)).toHaveValue(/OKLCH: oklch\(62\.7955% 0\.257683 29\.23\)/);
    await revisarAccesibilidad(page);
  });

  test('Rechazar un color no válido', async ({ page }) => {
    await entrada(page).fill('color-desconocido');
    await expect(page.getByRole('alert')).toHaveText('Escribe un color en un formato CSS válido.');
    await revisarAccesibilidad(page);
  });

  test('Conservar transparencia', async ({ page }) => {
    await entrada(page).fill('#FF000080');
    await expect(resultado(page)).toHaveValue(/#FF000080/);
    await expect(resultado(page)).toHaveValue(/rgb\(255 0 0 \/ 0\.502\)/);
    await revisarAccesibilidad(page);
  });
});