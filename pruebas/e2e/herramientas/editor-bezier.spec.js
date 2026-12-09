// SPDX-License-Identifier: AGPL-3.0-only
// DIS-20 Editor cubic-bezier: los nombres de prueba coinciden con los escenarios.
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const punto = (page, nombre) => page.getByLabel(`Punto ${nombre}`);
const resultado = (page) => page.getByRole('textbox', { name: 'Resultado' });
const curva = (page) => page.getByRole('img', { name: 'Curva cubic-bezier' });

async function revisarAccesibilidad(page) {
  const { violations: violaciones } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violaciones.map(({ id, nodes }) => `${id}: ${nodes[0].target}`)).toEqual([]);
}

test.describe('DIS-20 Editor cubic-bezier', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/cubic-bezier/');
    await expect(page.getByRole('heading', { level: 1, name: 'Editor cubic-bezier' })).toBeVisible();
  });

  test('Generar la curva ease predeterminada', async ({ page }) => {
    await expect(resultado(page)).toHaveValue('cubic-bezier(0.25, 0.1, 0.25, 1)');
    await expect(curva(page)).toBeVisible();
    await revisarAccesibilidad(page);
  });

  test('Rechazar un punto X fuera del rango', async ({ page }) => {
    await punto(page, 'x1').fill('1.1');
    await expect(page.getByRole('alert')).toHaveText('Los puntos X deben estar entre 0 y 1.');
    await revisarAccesibilidad(page);
  });

  test('Dibujar una curva con sobreimpulso', async ({ page }) => {
    await punto(page, 'y1').fill('-1.5');
    await punto(page, 'y2').fill('1.75');
    await expect(resultado(page)).toHaveValue('cubic-bezier(0.25, -1.5, 0.25, 1.75)');
    await expect(curva(page)).toBeVisible();
    await revisarAccesibilidad(page);
  });
});