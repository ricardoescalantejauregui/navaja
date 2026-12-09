// SPDX-License-Identifier: AGPL-3.0-only
// DIS-17 Generador de sombras: los nombres de prueba coinciden con los escenarios.
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const color = (page) => page.getByLabel('Color HEX');
const resultado = (page) => page.getByRole('textbox', { name: 'Resultado' });

async function revisarAccesibilidad(page) {
  const { violations: violaciones } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violaciones.map(({ id, nodes }) => `${id}: ${nodes[0].target}`)).toEqual([]);
}

test.describe('DIS-17 Generador de sombras', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/sombras/');
    await expect(page.getByRole('heading', { level: 1, name: 'Generador de sombras' })).toBeVisible();
  });

  test('Generar una sombra exterior con opacidad', async ({ page }) => {
    await expect(resultado(page)).toHaveValue('box-shadow: 0px 4px 12px 0px rgba(0, 0, 0, 0.2);');
    await revisarAccesibilidad(page);
  });

  test('Rechazar un color HEX inválido', async ({ page }) => {
    await color(page).fill('rojo');
    await expect(page.getByRole('alert')).toHaveText('El color de sombra debe ser un HEX de 3 o 6 dígitos.');
    await revisarAccesibilidad(page);
  });

  test('Generar una sombra interior', async ({ page }) => {
    await page.getByRole('radio', { name: 'Interior (inset)' }).check();
    await expect(resultado(page)).toHaveValue(/box-shadow: inset /);
    await revisarAccesibilidad(page);
  });
});