// SPDX-License-Identifier: AGPL-3.0-only
// DIS-16 Escala de espaciado: los nombres de prueba coinciden con los escenarios.
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const entrada = (page) => page.getByRole('textbox', { name: 'Unidad base (px)' });
const resultado = (page) => page.getByRole('textbox', { name: 'Resultado' });

async function revisarAccesibilidad(page) {
  const { violations: violaciones } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violaciones.map(({ id, nodes }) => `${id}: ${nodes[0].target}`)).toEqual([]);
}

test.describe('DIS-16 Escala de espaciado', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/escala-espaciado/');
    await expect(page.getByRole('heading', { level: 1, name: 'Escala de espaciado' })).toBeVisible();
  });

  test('Generar tokens desde una base de 4 píxeles', async ({ page }) => {
    await entrada(page).fill('4');
    await expect(resultado(page)).toHaveValue(/--espacio-base: 0\.4rem; \/\* 4 px \*\//);
    expect((await resultado(page).inputValue()).match(/--espacio-/g)).toHaveLength(9);
    await revisarAccesibilidad(page);
  });

  test('Rechazar una base fuera del rango', async ({ page }) => {
    await entrada(page).fill('0');
    await expect(page.getByRole('alert')).toHaveText('La base debe ser un número entre 1 y 32 píxeles.');
    await revisarAccesibilidad(page);
  });

  test('Conservar la unidad base en el paso de referencia', async ({ page }) => {
    await entrada(page).fill('8');
    await expect(resultado(page)).toHaveValue(/--espacio-base: 0\.8rem; \/\* 8 px \*\//);
    await revisarAccesibilidad(page);
  });
});