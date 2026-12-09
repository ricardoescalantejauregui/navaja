// SPDX-License-Identifier: AGPL-3.0-only
// DIS-18 Border-radius y formas: los nombres de prueba coinciden con los escenarios.
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const resultado = (page) => page.getByRole('textbox', { name: 'Resultado' });
const esquinaSuperiorIzquierda = (page) => page.getByLabel('Esquina superior izquierda (rem)');

async function revisarAccesibilidad(page) {
  const { violations: violaciones } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violaciones.map(({ id, nodes }) => `${id}: ${nodes[0].target}`)).toEqual([]);
}

test.describe('DIS-18 Border-radius y formas', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/bordes-redondeados/');
    await expect(page.getByRole('heading', { level: 1, name: 'Border-radius y formas' })).toBeVisible();
  });

  test('Generar radios independientes', async ({ page }) => {
    await page.getByRole('radio', { name: 'Personalizado' }).check();
    await esquinaSuperiorIzquierda(page).fill('0.5');
    await page.getByLabel('Esquina superior derecha (rem)').fill('1');
    await page.getByLabel('Esquina inferior derecha (rem)').fill('1.5');
    await page.getByLabel('Esquina inferior izquierda (rem)').fill('2');
    await expect(resultado(page)).toHaveValue('border-radius: 0.5rem 1rem 1.5rem 2rem;');
    await revisarAccesibilidad(page);
  });

  test('Rechazar un radio fuera de rango', async ({ page }) => {
    await page.getByRole('radio', { name: 'Personalizado' }).check();
    await esquinaSuperiorIzquierda(page).fill('-1');
    await expect(page.getByRole('alert')).toHaveText('Cada radio debe ser un número entre 0 y 50 rem.');
    await revisarAccesibilidad(page);
  });

  test('Generar una forma circular', async ({ page }) => {
    await page.getByRole('radio', { name: 'Círculo' }).check();
    await expect(resultado(page)).toHaveValue('aspect-ratio: 1;\nborder-radius: 50%;');
    await revisarAccesibilidad(page);
  });
});