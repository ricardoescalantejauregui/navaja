// SPDX-License-Identifier: AGPL-3.0-only
// DEV-01 Formateador JSON: los nombres de prueba coinciden con los escenarios.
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

test.describe('DEV-01 Formateador JSON', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/formateador-json/');
    await expect(page.getByRole('heading', { level: 1, name: 'Formateador JSON' })).toBeVisible();
  });

  test('Formatear JSON en dos espacios', async ({ page }) => {
    await entrada(page).fill('{"a":1,"b":[1,2]}');
    await expect(resultado(page)).toHaveValue('{\n  "a": 1,\n  "b": [\n    1,\n    2\n  ]\n}');
    await revisarAccesibilidad(page);
  });

  test('Indicar línea y columna de JSON inválido', async ({ page }) => {
    await entrada(page).fill('{"a":1,}');
    await expect(page.getByRole('alert')).toHaveText('JSON no válido en la línea 1, columna 8');
    await revisarAccesibilidad(page);
  });

  test('Mostrar una vista de árbol plegable', async ({ page }) => {
    await page.getByRole('radio', { name: 'Vista de árbol' }).check();
    await entrada(page).fill('{"usuario":{"nombre":"Ana"},"etiquetas":["a","b"]}');
    await expect(page.locator('.json-arbol__raiz')).toBeVisible();
    await expect(page.locator('details[open]')).toHaveCount(1);
    await page.getByText('usuario: Objeto con 1 propiedades', { exact: true }).click();
    await expect(page.locator('details[open]')).toHaveCount(2);
    await expect(page.locator('.json-arbol__contenido').filter({ hasText: '"Ana"' })).toBeVisible();
    await revisarAccesibilidad(page);
  });
});