// SPDX-License-Identifier: AGPL-3.0-only
// DIS-11 Generador clamp() fluido: los nombres de prueba coinciden con los escenarios.
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const tamanoMinimo = (page) => page.getByRole('textbox', { name: 'Tamaño mínimo (px)' });
const tamanoMaximo = (page) => page.getByLabel('Tamaño máximo (px)');
const anchoMinimo = (page) => page.getByLabel('Viewport mínimo (px)');
const anchoMaximo = (page) => page.getByLabel('Viewport máximo (px)');
const resultado = (page) => page.getByRole('textbox', { name: 'Resultado' });

async function revisarAccesibilidad(page) {
  const { violations: violaciones } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violaciones.map(({ id, nodes }) => `${id}: ${nodes[0].target}`)).toEqual([]);
}

test.describe('DIS-11 Generador clamp() fluido', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/clamp-fluido/');
    await expect(page.getByRole('heading', { level: 1, name: 'Generador clamp() fluido' })).toBeVisible();
  });

  test('Generar clamp() para una escala tipográfica', async ({ page }) => {
    await tamanoMinimo(page).fill('16');
    await tamanoMaximo(page).fill('24');
    await anchoMinimo(page).fill('320');
    await anchoMaximo(page).fill('1200');
    await expect(resultado(page)).toHaveValue('clamp(1.6rem, calc(0.9091vw + 1.3091rem), 2.4rem)');
    await revisarAccesibilidad(page);
  });

  test('Rechazar un tamaño máximo menor que el mínimo', async ({ page }) => {
    await tamanoMinimo(page).fill('24');
    await tamanoMaximo(page).fill('16');
    await expect(page.getByRole('alert')).toHaveText('El tamaño y ancho máximos deben ser mayores que los mínimos.');
    await revisarAccesibilidad(page);
  });

  test('Rechazar un viewport de ancho cero', async ({ page }) => {
    await anchoMinimo(page).fill('0');
    await expect(page.getByRole('alert')).toHaveText('Los tamaños deben estar entre 1 y 100 píxeles y los viewports entre 100 y 10000 píxeles.');
    await revisarAccesibilidad(page);
  });
});