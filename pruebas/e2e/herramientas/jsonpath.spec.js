// SPDX-License-Identifier: AGPL-3.0-only
// DEV-35 Probador JSONPath: los nombres de prueba coinciden con los escenarios.
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const entradaJson = (page) => page.getByLabel('JSON de entrada');
const expresion = (page) => page.getByRole('textbox', { name: 'Expresión JSONPath' });
const resultado = (page) => page.getByRole('textbox', { name: 'Resultado' });

async function revisarAccesibilidad(page) {
  const { violations: violaciones } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violaciones.map(({ id, nodes }) => `${id}: ${nodes[0].target}`)).toEqual([]);
}

test.describe('DEV-35 Probador JSONPath', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/jsonpath/');
    await expect(page.getByRole('heading', { level: 1, name: 'Probador JSONPath' })).toBeVisible();
  });

  test('Consultar una propiedad dentro de un arreglo', async ({ page }) => {
    await entradaJson(page).fill('{"items":[{"id":1},{"id":2}]}');
    await expresion(page).fill('$.items[*].id');
    await expect(resultado(page)).toHaveValue(/\$\.items\[0\]\.id/);
    await expect(resultado(page)).toHaveValue(/\$\.items\[1\]\.id/);
    await revisarAccesibilidad(page);
  });

  test('Rechazar una expresión JSONPath inválida', async ({ page }) => {
    await entradaJson(page).fill('{"items":[]}');
    await expresion(page).fill('$.items[?(@.x > 1)]');
    await expect(page.getByRole('alert')).toHaveText('La expresión JSONPath no es válida.');
    await revisarAccesibilidad(page);
  });

  test('Filtrar objetos por una propiedad', async ({ page }) => {
    await entradaJson(page).fill('{"items":[{"activo":true,"nombre":"Ana"},{"activo":false,"nombre":"Beto"}]}');
    await expresion(page).fill('$.items[?(@.activo == true)].nombre');
    await expect(resultado(page)).toHaveValue(/Ana/);
    await expect(resultado(page)).not.toHaveValue(/Beto/);
    await revisarAccesibilidad(page);
  });
});