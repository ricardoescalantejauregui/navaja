// SPDX-License-Identifier: AGPL-3.0-only
// DEV-33 Generador de slug: los nombres de prueba coinciden con los escenarios.
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const entrada = (page) => page.getByRole('textbox', { name: 'Texto para convertir' });
const resultado = (page) => page.getByRole('textbox', { name: 'Resultado' });

async function revisarAccesibilidad(page) {
  const { violations: violaciones } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violaciones.map(({ id, nodes }) => `${id}: ${nodes[0].target}`)).toEqual([]);
}

test.describe('DEV-33 Generador de slug', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/slug/');
    await expect(page.getByRole('heading', { level: 1, name: 'Generador de slug' })).toBeVisible();
  });

  test('Convertir un título con acentos y signos', async ({ page }) => {
    await entrada(page).fill('¡Hola, Mañana Ñu!');
    await expect(resultado(page)).toHaveValue('hola-manana-nu');
    await revisarAccesibilidad(page);
  });

  test('Reemplazar separadores consecutivos por un guion', async ({ page }) => {
    await entrada(page).fill('Hola --- mundo');
    await expect(resultado(page)).toHaveValue('hola-mundo');
    await revisarAccesibilidad(page);
  });

  test('Dejar vacío un texto sin letras ni números', async ({ page }) => {
    await entrada(page).fill('🎨 !!!');
    await expect(resultado(page)).toHaveValue('');
    await expect(page.getByRole('alert')).toBeHidden();
    await revisarAccesibilidad(page);
  });
});