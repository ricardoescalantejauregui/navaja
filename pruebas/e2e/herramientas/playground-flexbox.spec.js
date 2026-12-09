// SPDX-License-Identifier: AGPL-3.0-only
// DIS-14 Playground Flexbox: los nombres de prueba coinciden con los escenarios.
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const vistaPrevia = (page) => page.getByRole('region', { name: 'Vista previa de Flexbox' });
const codigo = (page) => page.locator('.flexbox__codigo');
const separacion = (page) => page.getByLabel('Separación');

async function revisarAccesibilidad(page) {
  const { violations: violaciones } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violaciones.map(({ id, nodes }) => `${id}: ${nodes[0].target}`)).toEqual([]);
}

test.describe('DIS-14 Playground Flexbox', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/flexbox/');
    await expect(page.getByRole('heading', { level: 1, name: 'Playground Flexbox' })).toBeVisible();
  });

  test('Actualizar el preview y el CSS', async ({ page }) => {
    await page.getByRole('radio', { name: 'Columna', exact: true }).check();
    await page.getByRole('radio', { name: 'Espacio uniforme' }).check();
    await page.getByRole('radio', { name: 'Línea base' }).check();
    await expect(codigo(page)).toContainText('flex-direction: column;');
    await expect(codigo(page)).toContainText('justify-content: space-evenly;');
    await expect(codigo(page)).toContainText('align-items: baseline;');
    await expect(vistaPrevia(page)).toHaveClass(/flexbox__vista--direccion-column/);
    await revisarAccesibilidad(page);
  });

  test('Rechazar una separación fuera del rango', async ({ page }) => {
    await separacion(page).fill('0.25');
    await expect(page.getByRole('alert')).toHaveText('La separación debe ser 0, 0.5, 1, 1.5 o 2 rem.');
    await revisarAccesibilidad(page);
  });

  test('Mostrar elementos con envoltura', async ({ page }) => {
    await page.getByRole('radio', { name: 'Ajustar' }).check();
    await page.getByRole('radio', { name: '8 elementos' }).check();
    await expect(vistaPrevia(page)).toHaveClass(/flexbox__vista--envoltura-wrap/);
    await expect(vistaPrevia(page).locator('.flexbox__elemento')).toHaveCount(8);
    await revisarAccesibilidad(page);
  });
});