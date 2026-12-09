// SPDX-License-Identifier: AGPL-3.0-only
// DEV-14 Codificador de URL: los nombres de prueba coinciden con los escenarios.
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

test.describe('DEV-14 Codificador de URL', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/codificador-url/');
    await expect(page.getByRole('heading', { level: 1, name: 'Codificador de URL' })).toBeVisible();
  });

  test('Codificar un componente con acentos', async ({ page }) => {
    await entrada(page).fill('café con leche');
    await expect(resultado(page)).toHaveValue('caf%C3%A9%20con%20leche');
    await revisarAccesibilidad(page);
  });

  test('Rechazar una secuencia porcentual inválida', async ({ page }) => {
    await page.getByRole('radio', { name: 'Decodificar' }).check();
    await entrada(page).fill('%E0%A4%A');
    await expect(page.getByRole('alert')).toHaveText('El texto tiene una secuencia % que no se puede decodificar.');
    await revisarAccesibilidad(page);
  });

  test('Conservar la estructura de una URL completa', async ({ page }) => {
    await page.getByRole('radio', { name: 'URL completa' }).check();
    await entrada(page).fill('https://a.mx/?q=é&x=1');
    await expect(resultado(page)).toHaveValue('https://a.mx/?q=%C3%A9&x=1');
    await revisarAccesibilidad(page);
  });
});