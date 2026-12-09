// SPDX-License-Identifier: AGPL-3.0-only
// DIS-26 SVG a componente: los nombres de prueba coinciden con los escenarios.
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const entrada = (page) => page.getByRole('textbox', { name: 'SVG de entrada' });
const resultado = (page) => page.getByRole('textbox', { name: 'Resultado' });

async function revisarAccesibilidad(page) {
  const { violations: violaciones } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violaciones.map(({ id, nodes }) => `${id}: ${nodes[0].target}`)).toEqual([]);
}

test.describe('DIS-26 SVG a componente', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/svg-a-componente/');
    await expect(page.getByRole('heading', { level: 1, name: 'SVG a componente' })).toBeVisible();
  });

  test('Generar JSX con atributos camelCase', async ({ page }) => {
    await entrada(page).fill('<svg viewBox="0 0 24 24"><path stroke-width="2" class="icono"/></svg>');
    await expect(resultado(page)).toHaveValue(/strokeWidth=\{"2"\}/);
    await expect(resultado(page)).toHaveValue(/className=\{"icono"\}/);
    await revisarAccesibilidad(page);
  });

  test('Rechazar un SVG mal formado', async ({ page }) => {
    await entrada(page).fill('<svg><path></svg>');
    await expect(page.getByRole('alert')).toContainText('El SVG no es válido:');
    await revisarAccesibilidad(page);
  });

  test('Generar una URI de datos para CSS', async ({ page }) => {
    await page.getByRole('radio', { name: 'Data URI' }).check();
    await entrada(page).fill('<svg xmlns="http://www.w3.org/2000/svg"/>');
    await expect(resultado(page)).toHaveValue(/^data:image\/svg\+xml;charset=utf-8,/);
    await revisarAccesibilidad(page);
  });
});