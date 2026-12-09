// SPDX-License-Identifier: AGPL-3.0-only
// DEV-07 Bases numéricas: cada prueba lleva el nombre exacto de su escenario.
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const entrada = (page) => page.getByRole('textbox', { name: 'Número entero' });
const resultado = (page) => page.getByRole('textbox', { name: 'Resultado' });

async function revisarAccesibilidad(page) {
  const { violations: violaciones } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violaciones.map(({ id, nodes }) => `${id}: ${nodes[0].target}`)).toEqual([]);
}

test.describe('DEV-07 Bases numéricas', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/bases-numericas/');
    await expect(page.getByRole('heading', { level: 1, name: 'Bases numéricas' })).toBeVisible();
  });

  test('Convertir un número decimal', async ({ page }) => {
    await entrada(page).fill('42');
    await expect(resultado(page)).toHaveValue('Binario: 101010\nOctal: 52\nDecimal: 42\nHexadecimal: 2A');

    const descarga = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Descargar' }).click();
    expect((await descarga).suggestedFilename()).toBe('bases-numericas.txt');
    await revisarAccesibilidad(page);
  });

  test('Convertir un entero mayor que el rango seguro', async ({ page }) => {
    await entrada(page).fill('9007199254740993');
    await expect(resultado(page)).toHaveValue(
      'Binario: 100000000000000000000000000000000000000000000000000001\n' +
        'Octal: 400000000000000001\n' +
        'Decimal: 9007199254740993\n' +
        'Hexadecimal: 20000000000001',
    );
    await revisarAccesibilidad(page);
  });

  test('Rechazar un dígito inválido', async ({ page }) => {
    await page.getByRole('radio', { name: 'Binaria (base 2)' }).check();
    await entrada(page).fill('10201');
    await expect(page.getByRole('alert')).toHaveText(/El carácter «2» no es válido en base 2/);
    await expect(resultado(page)).toHaveValue('');
    await revisarAccesibilidad(page);
  });

  test('Convertir un número negativo', async ({ page }) => {
    await page.getByRole('radio', { name: 'Hexadecimal (base 16)' }).check();
    await entrada(page).fill('-FF');
    await expect(resultado(page)).toHaveValue(
      'Binario: -11111111\nOctal: -377\nDecimal: -255\nHexadecimal: -FF',
    );
    await revisarAccesibilidad(page);
  });
});