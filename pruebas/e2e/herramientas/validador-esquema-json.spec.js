// SPDX-License-Identifier: AGPL-3.0-only
// DEV-04 Validador JSON Schema: los nombres de prueba coinciden con los escenarios.
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const json = (page) => page.getByRole('textbox', { name: 'JSON para validar' });
const esquema = (page) => page.getByLabel('Esquema JSON');

async function revisarAccesibilidad(page) {
  const { violations: violaciones } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violaciones.map(({ id, nodes }) => `${id}: ${nodes[0].target}`)).toEqual([]);
}

test.describe('DEV-04 Validador JSON Schema', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/validador-esquema-json/');
    await expect(page.getByRole('heading', { level: 1, name: 'Validador JSON Schema' })).toBeVisible();
  });

  test('Validar un documento que cumple el esquema', async ({ page }) => {
    await esquema(page).fill('{"type":"object","required":["nombre","edad"],"properties":{"nombre":{"type":"string"},"edad":{"type":"integer","minimum":18,"maximum":120}}}');
    await json(page).fill('{"nombre":"Ana","edad":30}');
    await expect(page.getByText('JSON válido: todos los datos cumplen el esquema.')).toBeVisible();
    await revisarAccesibilidad(page);
  });

  test('Informar propiedades requeridas ausentes con su ruta', async ({ page }) => {
    await esquema(page).fill('{"type":"object","required":["nombre"],"properties":{"edad":{"type":"integer"}}}');
    await json(page).fill('{"edad":"muchos"}');
    await expect(page.getByText('$.nombre', { exact: true })).toBeVisible();
    await expect(page.getByText('Falta la propiedad requerida nombre.', { exact: true })).toBeVisible();
    await expect(page.getByText('$.edad', { exact: true })).toBeVisible();
    await revisarAccesibilidad(page);
  });

  test('Rechazar un patrón que supera el tiempo límite', async ({ page }) => {
    await esquema(page).fill('{"type":"string","pattern":"^(a+)+$"}');
    await json(page).fill(JSON.stringify(`${'a'.repeat(20000)}!`));
    await expect(page.getByRole('alert')).toHaveText('La validación tardó más de 500 ms y se detuvo para proteger la página.');
    await revisarAccesibilidad(page);
  });
});