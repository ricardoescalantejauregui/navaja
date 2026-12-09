// SPDX-License-Identifier: AGPL-3.0-only
// DIS-30 Tokens de diseño a CSS, SCSS y JavaScript: los nombres de prueba coinciden con los escenarios.
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const entrada = (page) => page.getByRole('textbox', { name: 'Tokens JSON' });
const resultado = (page) => page.getByRole('textbox', { name: 'Resultado' });

async function revisarAccesibilidad(page) {
  const { violations: violaciones } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violaciones.map(({ id, nodes }) => `${id}: ${nodes[0].target}`)).toEqual([]);
}

test.describe('DIS-30 Tokens de diseño a CSS, SCSS y JavaScript', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/tokens-diseno/');
    await expect(page.getByRole('heading', { level: 1, name: 'Tokens de diseño a CSS, SCSS y JavaScript' })).toBeVisible();
  });

  test('Generar custom properties CSS desde JSON anidado', async ({ page }) => {
    await entrada(page).fill('{"color":{"primario":"#ff0000"},"espacio":{"base":4}}');
    await expect(resultado(page)).toHaveValue(/--color-primario: #ff0000;/);
    await expect(resultado(page)).toHaveValue(/--espacio-base: 4;/);
    await revisarAccesibilidad(page);
  });

  test('Rechazar una colisión de nombres de tokens', async ({ page }) => {
    await entrada(page).fill('{"colorPrimario":"red","color":{"primario":"blue"}}');
    await expect(page.getByRole('alert')).toHaveText('Más de una ruta produce el token color-primario.');
    await revisarAccesibilidad(page);
  });

  test('Escapar comillas en los valores JavaScript', async ({ page }) => {
    await page.getByRole('radio', { name: 'JavaScript' }).check();
    await entrada(page).fill(JSON.stringify({ texto: { aviso: 'Dijo "hola"' } }));
    await expect(resultado(page)).toHaveValue(/"texto-aviso": "Dijo \\"hola\\""/);
    await revisarAccesibilidad(page);
  });
});