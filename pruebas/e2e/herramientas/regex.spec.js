// SPDX-License-Identifier: AGPL-3.0-only
// DEV-28 Probador de regex: los nombres de prueba coinciden con los escenarios.
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const patron = (page) => page.getByLabel('Patrón');
const reemplazo = (page) => page.getByLabel('Reemplazo');
const texto = (page) => page.getByRole('textbox', { name: 'Texto para probar' });

async function revisarAccesibilidad(page) {
  const { violations: violaciones } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violaciones.map(({ id, nodes }) => `${id}: ${nodes[0].target}`)).toEqual([]);
}

test.describe('DEV-28 Probador de regex', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/regex/');
    await expect(page.getByRole('heading', { level: 1, name: 'Probador de regex' })).toBeVisible();
  });

  test('Mostrar coincidencias, grupos y reemplazo', async ({ page }) => {
    await patron(page).fill('(\\w+)-(\\d+)');
    await reemplazo(page).fill('[$1:$2]');
    await texto(page).fill('abc-12 xy-3');
    await expect(page.locator('.regex__resaltado')).toHaveCount(2);
    await expect(page.locator('.regex__reemplazo')).toContainText('[abc:12] [xy:3]');
    await expect(page.getByText('Grupos: Grupo 1: abc, Grupo 2: 12', { exact: true })).toBeVisible();
    await revisarAccesibilidad(page);
  });

  test('Rechazar un patrón inválido', async ({ page }) => {
    await texto(page).fill('abc');
    await patron(page).fill('[');
    await expect(page.getByRole('alert')).toContainText('La expresión regular no es válida:');
    await expect(page.locator('.regex__resaltado')).toHaveCount(0);
    await revisarAccesibilidad(page);
  });

  test('Detener un patrón que excede 500 ms', async ({ page }) => {
    await patron(page).fill('^(a+)+$');
    await texto(page).fill(`${'a'.repeat(10000)}!`);
    await expect(page.getByRole('alert')).toHaveText('La expresión tardó más de 500 ms y se detuvo para proteger la página.');
    await revisarAccesibilidad(page);
  });

  test('Encontrar coincidencias vacías sin bloquearse', async ({ page }) => {
    await texto(page).fill('a');
    await patron(page).fill('');
    await expect(page.locator('.regex__resaltado')).toHaveCount(2);
    await reemplazo(page).fill('-');
    await expect(page.locator('.regex__reemplazo')).toContainText('-a-');
    await revisarAccesibilidad(page);
  });
});