// SPDX-License-Identifier: AGPL-3.0-only
// DEV-31 Escapar cadenas: los nombres de prueba coinciden con los escenarios.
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

test.describe('DEV-31 Escapar cadenas', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/escapar-cadenas/');
    await expect(page.getByRole('heading', { level: 1, name: 'Escapar cadenas' })).toBeVisible();
  });

  test('Escapar y recuperar una cadena para C#', async ({ page }) => {
    const textoOriginal = 'Comillas: " y \'\nBarras: \\';
    await page.getByRole('radio', { name: 'C#' }).check();
    await entrada(page).fill(textoOriginal);
    await expect(resultado(page)).toHaveValue(/^"Comillas: /);
    const literal = await resultado(page).inputValue();
    await page.getByRole('radio', { name: 'Desescapar' }).check();
    await entrada(page).fill(literal);
    await expect(resultado(page)).toHaveValue(textoOriginal);
    await revisarAccesibilidad(page);
  });

  test('Rechazar un literal JSON inválido', async ({ page }) => {
    await page.getByRole('radio', { name: 'Desescapar' }).check();
    await entrada(page).fill('{"texto":}');
    await expect(page.getByRole('alert')).toHaveText('El texto no es un literal de cadena válido para el formato elegido.');
    await revisarAccesibilidad(page);
  });

  test('Escapar comillas, barras y saltos de línea', async ({ page }) => {
    await entrada(page).fill('"Hola"\\mundo\n');
    await expect(resultado(page)).toHaveValue('"\\"Hola\\"\\\\mundo\\n"');
    await revisarAccesibilidad(page);
  });

  test('Conservar los formatos HTML y URL', async ({ page }) => {
    await page.getByRole('radio', { name: 'HTML' }).check();
    await entrada(page).fill('<b>Uno</b>');
    await expect(resultado(page)).toHaveValue('&lt;b&gt;Uno&lt;/b&gt;');
    await page.getByRole('radio', { name: 'URL' }).check();
    await entrada(page).fill('hola mundo/ñ');
    await expect(resultado(page)).toHaveValue('hola%20mundo%2F%C3%B1');
    await revisarAccesibilidad(page);
  });
});