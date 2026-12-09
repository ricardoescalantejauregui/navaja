// SPDX-License-Identifier: AGPL-3.0-only
// DEV-09 Expresiones cron: los nombres de prueba coinciden con los escenarios.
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

test.describe('DEV-09 Expresiones cron', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/cron/');
    await expect(page.getByRole('heading', { level: 1, name: 'Expresiones cron' })).toBeVisible();
  });

  test('Explicar una expresión de días laborales', async ({ page }) => {
    await entrada(page).fill('0 9 * * 1-5');
    await expect(resultado(page)).toHaveValue(/Minuto: 0/);
    await expect(resultado(page)).toHaveValue(/Próximas 5 ejecuciones:/);
    await revisarAccesibilidad(page);
  });

  test('Rechazar un campo fuera de rango', async ({ page }) => {
    await entrada(page).fill('60 * * * *');
    await expect(page.getByRole('alert')).toHaveText('El campo «Minuto» no es válido.');
    await revisarAccesibilidad(page);
  });

  test('Interpretar día del mes o día de semana', async ({ page }) => {
    await entrada(page).fill('0 0 15 * 1');
    await expect(resultado(page)).toHaveValue(/Día del mes: 15/);
    await expect(resultado(page)).toHaveValue(/Día de la semana: 1/);
    await revisarAccesibilidad(page);
  });
});