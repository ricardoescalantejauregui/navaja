// SPDX-License-Identifier: AGPL-3.0-only
// DEV-08 Fecha y Unix timestamp: los nombres de prueba coinciden con los escenarios.
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const entrada = (page) => page.getByRole('textbox', { name: 'Entrada' });
const resultado = (page) => page.getByRole('textbox', { name: 'Resultado' });

async function revisarAccesibilidad(page) {
  const { violations: violaciones } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violaciones.map(({ id, nodes }) => `${id}: ${nodes[0].target}`)).toEqual([]);
}

test.describe('DEV-08 Fecha y Unix timestamp', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/fecha-unix/');
    await expect(page.getByRole('heading', { level: 1, name: 'Fecha y Unix timestamp' })).toBeVisible();
  });

  test('Convertir un timestamp en segundos', async ({ page }) => {
    await entrada(page).fill('1700000000');
    await expect(resultado(page)).toHaveValue(/2023-11-14T22:13:20\.000Z/);
    await expect(resultado(page)).toHaveValue(/Unix \(ms\): 1700000000000/);
    await revisarAccesibilidad(page);
  });

  test('Rechazar una fecha fuera de rango', async ({ page }) => {
    await entrada(page).fill('9'.repeat(30));
    await expect(page.getByRole('alert')).toHaveText('No se reconoce la fecha. Usa un timestamp o el formato 2026-11-06T12:00:00.');
    await revisarAccesibilidad(page);
  });

  test('Convertir el timestamp cero', async ({ page }) => {
    await entrada(page).fill('0');
    await expect(resultado(page)).toHaveValue(/1970-01-01T00:00:00\.000Z/);
    await revisarAccesibilidad(page);
  });
});