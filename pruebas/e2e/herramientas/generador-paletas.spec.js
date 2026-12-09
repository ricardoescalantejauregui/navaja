// SPDX-License-Identifier: AGPL-3.0-only
// DIS-03 Generador de paletas: los nombres de prueba coinciden con los escenarios.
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

test.describe('DIS-03 Generador de paletas', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/paletas/');
    await expect(page.getByRole('heading', { level: 1, name: 'Generador de paletas' })).toBeVisible();
  });

  test('Generar una paleta complementaria', async ({ page }) => {
    await entrada(page).fill('#FF0000');
    await expect(resultado(page)).toHaveValue(/Color 1: #FF0000\nColor 2: #00FFFF/);
    await revisarAccesibilidad(page);
  });

  test('Rechazar un color base inválido', async ({ page }) => {
    await entrada(page).fill('color-desconocido');
    await expect(page.getByRole('alert')).toHaveText('Escribe un color HEX de 3 o 6 dígitos.');
    await revisarAccesibilidad(page);
  });

  test('Generar una paleta monocromática', async ({ page }) => {
    await page.getByRole('radio', { name: 'Monocromática' }).check();
    await entrada(page).fill('#FF0000');
    await expect(resultado(page)).toHaveValue(/#[0-9A-F]{6}/);
    const colores = (await resultado(page).inputValue()).match(/#[0-9A-F]{6}/g);
    expect(colores).toHaveLength(5);
    expect(new Set(colores).size).toBe(5);
    await revisarAccesibilidad(page);
  });
});