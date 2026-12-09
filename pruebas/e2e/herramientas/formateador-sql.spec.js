// SPDX-License-Identifier: AGPL-3.0-only
// DEV-02 Formateador SQL: los nombres de prueba coinciden con los escenarios.
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const entrada = (page) => page.getByRole('textbox', { name: 'Consulta SQL' });
const resultado = (page) => page.getByRole('textbox', { name: 'Resultado' });

async function revisarAccesibilidad(page) {
  const { violations: violaciones } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violaciones.map(({ id, nodes }) => `${id}: ${nodes[0].target}`)).toEqual([]);
}

test.describe('DEV-02 Formateador SQL', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/formateador-sql/');
    await expect(page.getByRole('heading', { level: 1, name: 'Formateador SQL' })).toBeVisible();
  });

  test('Formatear cláusulas y condiciones', async ({ page }) => {
    await entrada(page).fill('select id, nombre from clientes where activo = 1 and nombre = 2 order by nombre;');
    await expect(resultado(page)).toHaveValue('SELECT id,\n  nombre\nFROM clientes\nWHERE activo = 1\n  AND nombre = 2\nORDER BY nombre;');
    await revisarAccesibilidad(page);
  });

  test('Conservar literales entre comillas', async ({ page }) => {
    await entrada(page).fill("select 'from  X' as valor from tabla");
    await expect(resultado(page)).toHaveValue("SELECT 'from  X' AS valor\nFROM tabla");
    await revisarAccesibilidad(page);
  });

  test('Conservar comentarios SQL', async ({ page }) => {
    await entrada(page).fill('select /* from X */ id -- where y = 1\nfrom tabla');
    await expect(resultado(page)).toHaveValue('SELECT /* from X */ id -- where y = 1\nFROM tabla');
    await revisarAccesibilidad(page);
  });
});