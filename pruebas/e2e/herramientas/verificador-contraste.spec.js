// SPDX-License-Identifier: AGPL-3.0-only
// DIS-02 Verificador de contraste: los nombres de prueba coinciden con los escenarios.
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const colorTexto = (page) => page.getByRole('textbox', { name: 'Color de texto' });
const colorFondo = (page) => page.getByLabel('Color de fondo');
const resultado = (page) => page.getByRole('textbox', { name: 'Resultado' });

async function revisarAccesibilidad(page) {
  const { violations: violaciones } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violaciones.map(({ id, nodes }) => `${id}: ${nodes[0].target}`)).toEqual([]);
}

test.describe('DIS-02 Verificador de contraste', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/verificador-contraste/');
    await expect(page.getByRole('heading', { level: 1, name: 'Verificador de contraste' })).toBeVisible();
  });

  test('Comprobar contraste alto entre negro y blanco', async ({ page }) => {
    await expect(resultado(page)).toHaveValue(/Relación de contraste: 21:1/);
    await expect(resultado(page)).toHaveValue(/AA texto normal: Cumple/);
    await expect(resultado(page)).toHaveValue(/AAA texto normal: Cumple/);
    await revisarAccesibilidad(page);
  });

  test('Rechazar un color hexadecimal inválido', async ({ page }) => {
    await colorTexto(page).fill('rojo');
    await expect(page.getByRole('alert')).toHaveText('El color texto debe ser un hexadecimal válido de 3, 4, 6 u 8 dígitos.');
    await revisarAccesibilidad(page);
  });

  test('Evaluar texto grande con contraste menor a 4.5', async ({ page }) => {
    await colorTexto(page).fill('#777777');
    await colorFondo(page).fill('#FFFFFF');
    await expect(resultado(page)).toHaveValue(/Relación de contraste: 4\.48:1/);
    await expect(resultado(page)).toHaveValue(/AA texto normal: No cumple/);
    await expect(resultado(page)).toHaveValue(/AA texto grande: Cumple/);
    await revisarAccesibilidad(page);
  });
});