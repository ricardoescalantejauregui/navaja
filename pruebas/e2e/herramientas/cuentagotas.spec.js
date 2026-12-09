// SPDX-License-Identifier: AGPL-3.0-only
// DIS-06 Cuentagotas de pantalla: los nombres de prueba coinciden con los escenarios.
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const entrada = (page) => page.getByRole('textbox', { name: 'Color HEX' });
const resultado = (page) => page.getByRole('textbox', { name: 'Resultado' });
const boton = (page) => page.getByRole('button', { name: 'Tomar color de la pantalla' });

async function revisarAccesibilidad(page) {
  const { violations: violaciones } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violaciones.map(({ id, nodes }) => `${id}: ${nodes[0].target}`)).toEqual([]);
}

test.describe('DIS-06 Cuentagotas de pantalla', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/cuentagotas/');
    await expect(page.getByRole('heading', { level: 1, name: 'Cuentagotas de pantalla' })).toBeVisible();
  });

  test('Recoger un color de pantalla', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(globalThis, 'EyeDropper', {
        configurable: true,
        value: class {
          async open() {
            return { sRGBHex: '#12abEF' };
          }
        },
      });
    });
    await page.reload();
    await boton(page).click();
    await expect(entrada(page)).toHaveValue('#12ABEF');
    await expect(resultado(page)).toHaveValue('#12ABEF');
    await revisarAccesibilidad(page);
  });

  test('Informar si EyeDropper no está disponible', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(globalThis, 'EyeDropper', { configurable: true, value: undefined });
    });
    await page.reload();
    await boton(page).click();
    await expect(page.locator('.cuentagotas__estado')).toHaveText('Tu navegador no admite el cuentagotas de pantalla.');
    await revisarAccesibilidad(page);
  });

  test('Cancelar la selección de color', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(globalThis, 'EyeDropper', {
        configurable: true,
        value: class {
          async open() {
            throw new DOMException('Cancelado', 'AbortError');
          }
        },
      });
    });
    await page.reload();
    await boton(page).click();
    await expect(page.locator('.cuentagotas__estado')).toHaveText('Se canceló la selección de color.');
    await expect(entrada(page)).toHaveValue('#FFFFFF');
    await revisarAccesibilidad(page);
  });
});