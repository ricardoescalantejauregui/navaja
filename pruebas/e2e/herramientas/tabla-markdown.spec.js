// SPDX-License-Identifier: AGPL-3.0-only
// DEV-27 Generador de tablas Markdown: los nombres de prueba coinciden con los escenarios.
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const entrada = (page) => page.getByRole('textbox', { name: 'CSV o celdas' });
const resultado = (page) => page.getByRole('textbox', { name: 'Resultado' });

async function revisarAccesibilidad(page) {
  const { violations: violaciones } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violaciones.map(({ id, nodes }) => `${id}: ${nodes[0].target}`)).toEqual([]);
}

test.describe('DEV-27 Generador de tablas Markdown', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/tabla-markdown/');
    await expect(page.getByRole('heading', { level: 1, name: 'Generador de tablas Markdown' })).toBeVisible();
  });

  test('Convertir CSV con encabezados', async ({ page }) => {
    await entrada(page).fill('Nombre,Precio,Estado\nleft,right,center\nAna,12.50,Activo');
    await expect(resultado(page)).toHaveValue('| Nombre | Precio | Estado |\n| :--- | ---: | :---: |\n| Ana | 12.50 | Activo |');
    await revisarAccesibilidad(page);
  });

  test('Rechazar comillas CSV sin cerrar', async ({ page }) => {
    await entrada(page).fill('Nombre\n"Ana');
    await expect(page.getByRole('alert')).toHaveText('El CSV contiene una celda con comillas sin cerrar.');
    await revisarAccesibilidad(page);
  });

  test('Escapar barras verticales en las celdas', async ({ page }) => {
    await entrada(page).fill('Dato\nA|B');
    await expect(resultado(page)).toHaveValue('| Dato |\n| :--- |\n| A\\|B |');
    await revisarAccesibilidad(page);
  });

  test('Convertir celdas separadas por tabuladores', async ({ page }) => {
    await page.getByRole('radio', { name: 'Celdas (tabuladores)' }).check();
    await entrada(page).fill('Nombre\tEdad\nAna\t30');
    await expect(resultado(page)).toHaveValue('| Nombre | Edad |\n| :--- | :--- |\n| Ana | 30 |');
    await revisarAccesibilidad(page);
  });
});