// SPDX-License-Identifier: AGPL-3.0-only
// DEV-25 Generador de datos falsos: los nombres de prueba coinciden con los escenarios.
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const cantidad = (page) => page.getByRole('textbox', { name: 'Cantidad (1–100)' });
const resultado = (page) => page.getByRole('textbox', { name: 'Resultado' });

async function revisarAccesibilidad(page) {
  const { violations: violaciones } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violaciones.map(({ id, nodes }) => `${id}: ${nodes[0].target}`)).toEqual([]);
}

test.describe('DEV-25 Generador de datos falsos', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/datos-falsos/');
    await expect(page.getByRole('heading', { level: 1, name: 'Generador de datos falsos' })).toBeVisible();
  });

  test('Generar registros ficticios en JSON', async ({ page }) => {
    for (const etiqueta of ['Apellido paterno', 'Apellido materno', 'Teléfono', 'Dirección', 'RFC ficticio', 'CURP ficticia']) {
      await page.getByLabel(etiqueta).uncheck();
    }
    await cantidad(page).fill('3');
    await expect(resultado(page)).toHaveValue(/\[/);
    const registros = JSON.parse(await resultado(page).inputValue());
    expect(registros).toHaveLength(3);
    expect(Object.keys(registros[0])).toEqual(['nombre', 'correo']);
    expect(registros.every(({ correo }) => correo.endsWith('@ejemplo.test'))).toBe(true);
    await revisarAccesibilidad(page);
  });

  test('Rechazar una cantidad fuera del límite', async ({ page }) => {
    await cantidad(page).fill('101');
    await expect(page.getByRole('alert')).toHaveText('La cantidad debe ser un entero entre 1 y 100.');
    await revisarAccesibilidad(page);
  });

  test('Generar RFC y CURP ficticios con formato válido', async ({ page }) => {
    await page.getByRole('radio', { name: 'CSV' }).check();
    await cantidad(page).fill('2');
    await expect(resultado(page)).toHaveValue(/rfc,curp/);
    const csv = await resultado(page).inputValue();
    expect(csv.split('\n')).toHaveLength(3);
    expect(csv).toMatch(/[A-ZÑ&]{4}\d{6}[A-Z0-9]{3}/);
    expect(csv).toMatch(/[A-Z][AEIOUX][A-Z]{2}\d{6}[HM][A-Z]{2}[B-DF-HJ-NP-TV-Z]{3}[A-Z0-9]\d/);
    await expect(page.getByText('Datos ficticios. Los RFC y CURP solo tienen formato plausible; no se verifican en registros reales.')).toBeVisible();
    await revisarAccesibilidad(page);
  });
});