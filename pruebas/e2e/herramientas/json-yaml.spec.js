// SPDX-License-Identifier: AGPL-3.0-only
// DEV-05 JSON ↔ YAML: cada prueba lleva el nombre exacto de su escenario.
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

test.describe('DEV-05 JSON ↔ YAML', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/json-yaml/');
    await expect(page.getByRole('heading', { level: 1, name: 'JSON ↔ YAML' })).toBeVisible();
  });

  test('Convertir JSON a YAML', async ({ page }) => {
    await entrada(page).fill('{"proyecto":"Navaja","version":1,"activo":true,"nota":null,"perfiles":["dev","uxui"]}');
    await expect(resultado(page)).toHaveValue(
      'proyecto: Navaja\nversion: 1\nactivo: true\nnota: null\nperfiles:\n  - dev\n  - uxui',
    );
    const descarga = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Descargar' }).click();
    expect((await descarga).suggestedFilename()).toBe('resultado.yaml');
    await revisarAccesibilidad(page);
  });

  test('Convertir YAML a JSON', async ({ page }) => {
    await page.getByRole('radio', { name: 'YAML a JSON' }).check();
    await entrada(page).fill('proyecto: Navaja\nperfiles:\n  - dev\n  - uxui');
    await expect(resultado(page)).toHaveValue(
      '{\n  "proyecto": "Navaja",\n  "perfiles": [\n    "dev",\n    "uxui"\n  ]\n}',
    );
    const descarga = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Descargar' }).click();
    expect((await descarga).suggestedFilename()).toBe('resultado.json');
    await revisarAccesibilidad(page);
  });

  test('JSON inválido', async ({ page }) => {
    await entrada(page).fill('{"activo":true,}');
    await expect(page.getByRole('alert')).toContainText('El JSON no es válido');
    await expect(resultado(page)).toHaveValue('');
    await revisarAccesibilidad(page);
  });

  test('YAML mal formado', async ({ page }) => {
    await page.getByRole('radio', { name: 'YAML a JSON' }).check();
    await entrada(page).fill('nombre: Navaja\nactivo: true\n  version: 1');
    await expect(page.getByRole('alert')).toContainText('El YAML no es válido en la línea 3');
    await expect(resultado(page)).toHaveValue('');
    await revisarAccesibilidad(page);
  });

  test('Conservar cadenas ambiguas y colecciones vacías', async ({ page }) => {
    const datos = { booleano: 'true', numero: '42', nulo: 'null', mapa: {}, lista: [] };
    await entrada(page).fill(JSON.stringify(datos));
    const yaml = await resultado(page).inputValue();
    await page.getByRole('radio', { name: 'YAML a JSON' }).check();
    await entrada(page).fill(yaml);
    await expect.poll(async () => JSON.parse(await resultado(page).inputValue())).toEqual(datos);
    await revisarAccesibilidad(page);
  });
});