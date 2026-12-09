// SPDX-License-Identifier: AGPL-3.0-only
// DEV-26 Convertidor de JSON a tipos: los nombres de prueba coinciden con los escenarios.
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const entrada = (page) => page.getByRole('textbox', { name: 'JSON de entrada' });
const resultado = (page) => page.getByRole('textbox', { name: 'Resultado' });
const json = '{"usuario":{"nombre":"Ada"},"pedidos":[{"id":1,"nota":"urgente"},{"id":2}]}';

async function revisarAccesibilidad(page) {
  const { violations: violaciones } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violaciones.map(({ id, nodes }) => `${id}: ${nodes[0].target}`)).toEqual([]);
}

test.describe('DEV-26 Convertidor de JSON a tipos', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/json-a-tipos/');
    await expect(page.getByRole('heading', { level: 1, name: 'Convertidor de JSON a tipos' })).toBeVisible();
  });

  test('Generar tipos TypeScript desde objetos anidados', async ({ page }) => {
    await entrada(page).fill(json);
    await expect(resultado(page)).toHaveValue(/export interface Root/);
    await expect(resultado(page)).toHaveValue(/nota\?: string;/);
    await revisarAccesibilidad(page);
  });

  test('Generar clases C# y modelos Pydantic', async ({ page }) => {
    await entrada(page).fill(json);
    await page.getByRole('radio', { name: 'C#' }).check();
    await expect(resultado(page)).toHaveValue(/public class Root/);
    await page.getByRole('radio', { name: 'Pydantic' }).check();
    await expect(resultado(page)).toHaveValue(/class Root\(BaseModel\):/);
    await revisarAccesibilidad(page);
  });

  test('Rechazar JSON inválido', async ({ page }) => {
    await entrada(page).fill('{"nombre":}');
    await expect(page.getByRole('alert')).toHaveText('El texto no contiene un JSON válido.');
    await expect(resultado(page)).toHaveValue('');
    await revisarAccesibilidad(page);
  });

  test('Inferir una lista de objetos con una propiedad opcional', async ({ page }) => {
    await entrada(page).fill('{"pedidos":[{"nota":"urgente"},{"id":2}]}');
    await expect(resultado(page)).toHaveValue(/nota\?: string;/);
    await expect(resultado(page)).toHaveValue(/id\?: number;/);
    await revisarAccesibilidad(page);
  });
});