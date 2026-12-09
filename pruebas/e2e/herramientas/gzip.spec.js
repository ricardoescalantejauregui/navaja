// SPDX-License-Identifier: AGPL-3.0-only
// DEV-17 Compresión GZip: los nombres de prueba coinciden con los escenarios.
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

test.describe('DEV-17 Compresión GZip', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/gzip/');
    await expect(page.getByRole('heading', { level: 1, name: 'Compresión GZip' })).toBeVisible();
  });

  test('Comprimir texto y mostrar el tamaño', async ({ page }) => {
    await entrada(page).fill('Navaja comprime este texto. '.repeat(100));
    await expect(resultado(page)).toHaveValue(/^[A-Za-z0-9+/]+=*$/);
    await expect(page.getByText(/Antes: .* Después:/)).toBeVisible();
    await revisarAccesibilidad(page);
  });

  test('Rechazar datos que no son GZip', async ({ page }) => {
    await page.getByRole('radio', { name: 'Descomprimir' }).check();
    await entrada(page).fill('aG9sYQ==');
    await expect(page.getByRole('alert')).toHaveText('La entrada no es GZip en Base64 válido.');
    await revisarAccesibilidad(page);
  });

  test('Descomprimir texto Unicode', async ({ page }) => {
    await entrada(page).fill('ñandú 👋');
    await expect(resultado(page)).toHaveValue(/^[A-Za-z0-9+/]+=*$/);
    const comprimido = await resultado(page).inputValue();
    await page.getByRole('radio', { name: 'Descomprimir' }).check();
    await entrada(page).fill(comprimido);
    await expect(resultado(page)).toHaveValue('ñandú 👋');
    await revisarAccesibilidad(page);
  });
});