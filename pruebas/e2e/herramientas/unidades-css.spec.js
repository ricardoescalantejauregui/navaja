// SPDX-License-Identifier: AGPL-3.0-only
// DEV-10 Unidades CSS: cada prueba lleva el nombre exacto de su escenario.
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const valor = (page) => page.getByRole('textbox', { name: 'Valor', exact: true });
const base = (page) => page.getByRole('textbox', { name: 'Tamaño base (px)', exact: true });
const ancho = (page) => page.getByRole('textbox', { name: 'Ancho del viewport (px)', exact: true });
const alto = (page) => page.getByRole('textbox', { name: 'Alto del viewport (px)', exact: true });
const resultado = (page) => page.getByRole('textbox', { name: 'Resultado' });

async function revisarAccesibilidad(page) {
  const { violations: violaciones } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violaciones.map(({ id, nodes }) => `${id}: ${nodes[0].target}`)).toEqual([]);
}

async function fijarContexto(page, tamanoBase, anchoViewport, altoViewport) {
  await base(page).fill(tamanoBase);
  await ancho(page).fill(anchoViewport);
  await alto(page).fill(altoViewport);
}

test.describe('DEV-10 Unidades CSS', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/unidades-css/');
    await expect(page.getByRole('heading', { level: 1, name: 'Unidades CSS' })).toBeVisible();
  });

  test('Convertir píxeles con una base de diez', async ({ page }) => {
    await fijarContexto(page, '10', '1000', '800');
    await valor(page).fill('16');
    await expect(resultado(page)).toHaveValue('16px\n1.6rem\n1.6em\n160%\n1.6vw\n2vh');

    const descarga = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Descargar' }).click();
    expect((await descarga).suggestedFilename()).toBe('unidades-css.txt');
    await revisarAccesibilidad(page);
  });

  test('Convertir una unidad relativa al viewport', async ({ page }) => {
    await fijarContexto(page, '16', '1200', '800');
    await page.getByRole('radio', { name: 'vw', exact: true }).check();
    await valor(page).fill('25');
    await expect(resultado(page)).toHaveValue('300px\n18.75rem\n18.75em\n1875%\n25vw\n37.5vh');
    await revisarAccesibilidad(page);
  });

  test('Rechazar un tamaño base inválido', async ({ page }) => {
    await base(page).fill('0');
    await valor(page).fill('16');
    await expect(page.getByRole('alert')).toHaveText('El tamaño base debe ser mayor que cero.');
    await expect(base(page)).toHaveAttribute('aria-invalid', 'true');
    await expect(base(page)).toHaveAttribute('aria-describedby', 'unidades-css-error');
    await expect(resultado(page)).toHaveValue('');
    await base(page).fill('16');
    await expect(resultado(page)).toHaveValue('16px\n1rem\n1em\n100%\n1.111111vw\n1.777778vh');
    await expect(page.getByRole('alert')).toBeHidden();
    await page.goto('/unidades-css/');
    await expect(page.getByRole('heading', { level: 1, name: 'Unidades CSS' })).toBeVisible();
    await revisarAccesibilidad(page);
  });

  test('Convertir un valor negativo con decimales', async ({ page }) => {
    await fijarContexto(page, '16', '1440', '900');
    await page.getByRole('radio', { name: 'rem', exact: true }).check();
    await valor(page).fill('-1.25');
    await expect(resultado(page)).toHaveValue('-20px\n-1.25rem\n-1.25em\n-125%\n-1.388889vw\n-2.222222vh');
    await revisarAccesibilidad(page);
  });
});