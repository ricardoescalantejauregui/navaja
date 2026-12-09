// SPDX-License-Identifier: AGPL-3.0-only
// DIS-21 Generador de patrones CSS: los nombres de prueba coinciden con los escenarios.
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const colorAcento = (page) => page.getByLabel('Color de acento');
const resultado = (page) => page.getByRole('textbox', { name: 'Resultado' });

async function revisarAccesibilidad(page) {
  const { violations: violaciones } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violaciones.map(({ id, nodes }) => `${id}: ${nodes[0].target}`)).toEqual([]);
}

test.describe('DIS-21 Generador de patrones CSS', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/generador-patrones/');
    await expect(page.getByRole('heading', { level: 1, name: 'Generador de patrones CSS' })).toBeVisible();
  });

  test('Generar un patrón de cuadrícula', async ({ page }) => {
    await expect(resultado(page)).toHaveValue(/background-image: linear-gradient\(#000000 1px, transparent 1px\), linear-gradient\(90deg/);
    await revisarAccesibilidad(page);
  });

  test('Rechazar un color HEX inválido', async ({ page }) => {
    await colorAcento(page).fill('azul');
    await expect(page.getByRole('alert')).toHaveText('Los colores deben ser valores HEX de 3 o 6 dígitos.');
    await revisarAccesibilidad(page);
  });

  test('Generar un patrón de rayas', async ({ page }) => {
    await page.getByRole('radio', { name: 'Rayas' }).check();
    await expect(resultado(page)).toHaveValue(/repeating-linear-gradient\(45deg/);
    await revisarAccesibilidad(page);
  });
});