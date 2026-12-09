// SPDX-License-Identifier: AGPL-3.0-only
// DIS-04 Escala de tonos: los nombres de prueba coinciden con los escenarios.
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const entrada = (page) => page.getByRole('textbox', { name: 'Color base HEX' });
const resultado = (page) => page.getByRole('textbox', { name: 'Resultado' });

async function revisarAccesibilidad(page) {
  const { violations: violaciones } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violaciones.map(({ id, nodes }) => `${id}: ${nodes[0].target}`)).toEqual([]);
}

test.describe('DIS-04 Escala de tonos', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/escala-tonos/');
    await expect(page.getByRole('heading', { level: 1, name: 'Escala de tonos' })).toBeVisible();
  });

  test('Generar nueve tonos desde oscuro hasta claro', async ({ page }) => {
    await entrada(page).fill('#FF0000');
    await expect(resultado(page)).toHaveValue(/#[0-9A-F]{6}/);
    const colores = (await resultado(page).inputValue()).match(/#[0-9A-F]{6}/g);
    expect(colores).toHaveLength(9);
    await revisarAccesibilidad(page);
  });

  test('Rechazar un color HEX inválido', async ({ page }) => {
    await entrada(page).fill('#12');
    await expect(page.getByRole('alert')).toHaveText('Escribe un color HEX de 3 o 6 dígitos.');
    await revisarAccesibilidad(page);
  });

  test('Incluir el color base en el centro', async ({ page }) => {
    await entrada(page).fill('#FF0000');
    await expect(resultado(page)).toHaveValue(/#[0-9A-F]{6}/);
    const colores = (await resultado(page).inputValue()).match(/#[0-9A-F]{6}/g);
    expect(colores[4]).toBe('#FF0000');
    await revisarAccesibilidad(page);
  });
});