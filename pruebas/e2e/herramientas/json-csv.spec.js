// SPDX-License-Identifier: AGPL-3.0-only
// DEV-06 JSON ↔ CSV: los nombres de prueba coinciden con los escenarios.
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const entrada = (page) => page.getByRole('textbox', { name: 'Datos para convertir' });
const resultado = (page) => page.getByRole('textbox', { name: 'Resultado' });

async function revisarAccesibilidad(page) {
  const { violations: violaciones } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violaciones.map(({ id, nodes }) => `${id}: ${nodes[0].target}`)).toEqual([]);
}

test.describe('DEV-06 JSON ↔ CSV', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/json-csv/');
    await expect(page.getByRole('heading', { level: 1, name: 'JSON ↔ CSV' })).toBeVisible();
  });

  test('Convertir JSON a CSV con comas y comillas', async ({ page }) => {
    await entrada(page).fill(JSON.stringify([{ nombre: 'Ana, Lu', nota: 'Dijo "sí"' }]));
    await expect(resultado(page)).toHaveValue('nombre,nota\n"Ana, Lu","Dijo ""sí"""');
    await revisarAccesibilidad(page);
  });

  test('Rechazar una fila con columnas incompletas', async ({ page }) => {
    await page.getByRole('radio', { name: 'CSV a JSON' }).check();
    await entrada(page).fill('a,b\n1');
    await expect(page.getByRole('alert')).toHaveText('Una fila CSV no tiene la misma cantidad de columnas que los encabezados.');
    await revisarAccesibilidad(page);
  });

  test('Convertir CSV con salto de línea dentro de una celda', async ({ page }) => {
    await page.getByRole('radio', { name: 'CSV a JSON' }).check();
    await entrada(page).fill('nota\n"primera\nsegunda"');
    await expect(resultado(page)).toHaveValue('[\n  {\n    "nota": "primera\\nsegunda"\n  }\n]');
    await revisarAccesibilidad(page);
  });

  test('Convertir CSV separado por punto y coma', async ({ page }) => {
    await page.getByRole('radio', { name: 'CSV a JSON' }).check();
    await page.getByRole('radio', { name: 'Punto y coma' }).check();
    await entrada(page).fill('nombre;edad\nAna;30');
    await expect(resultado(page)).toHaveValue('[\n  {\n    "nombre": "Ana",\n    "edad": "30"\n  }\n]');
    await revisarAccesibilidad(page);
  });

  test('Convertir CSV a JSON', async ({ page }) => {
    await page.getByRole('radio', { name: 'CSV a JSON' }).check();
    await entrada(page).fill('id,nombre\n1,Ana');
    await expect(resultado(page)).toHaveValue('[\n  {\n    "id": "1",\n    "nombre": "Ana"\n  }\n]');
    await revisarAccesibilidad(page);
  });
});