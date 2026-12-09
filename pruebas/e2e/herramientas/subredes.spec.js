// SPDX-License-Identifier: AGPL-3.0-only
// DEV-37 Calculadora de subredes IPv4: los nombres de prueba coinciden con los escenarios.
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const entrada = (page) => page.getByRole('textbox', { name: 'IPv4/CIDR' });
const resultado = (page) => page.getByRole('textbox', { name: 'Resultado' });

async function revisarAccesibilidad(page) {
  const { violations: violaciones } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violaciones.map(({ id, nodes }) => `${id}: ${nodes[0].target}`)).toEqual([]);
}

test.describe('DEV-37 Calculadora de subredes IPv4', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/subredes/');
    await expect(page.getByRole('heading', { level: 1, name: 'Calculadora de subredes IPv4' })).toBeVisible();
  });

  test('Calcular una subred /24', async ({ page }) => {
    await entrada(page).fill('192.168.1.10/24');
    await expect(resultado(page)).toHaveValue(/Red: 192\.168\.1\.0\nBroadcast: 192\.168\.1\.255/);
    await expect(resultado(page)).toHaveValue(/Máscara: 255\.255\.255\.0/);
    await revisarAccesibilidad(page);
  });

  test('Rechazar una dirección IPv4 inválida', async ({ page }) => {
    await entrada(page).fill('192.168.1.300/24');
    await expect(page.getByRole('alert')).toHaveText('Escribe una dirección IPv4 válida seguida de / y su prefijo CIDR.');
    await revisarAccesibilidad(page);
  });

  test('Calcular un enlace punto a punto /31', async ({ page }) => {
    await entrada(page).fill('192.0.2.0/31');
    await expect(resultado(page)).toHaveValue(/Rango de hosts: 192\.0\.2\.0 – 192\.0\.2\.1/);
    await expect(resultado(page)).toHaveValue(/Utilizables: 2/);
    await revisarAccesibilidad(page);
  });
});