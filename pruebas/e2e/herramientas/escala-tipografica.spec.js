// SPDX-License-Identifier: AGPL-3.0-only
// DIS-10 Escala tipográfica: los nombres de prueba coinciden con los escenarios.
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const entrada = (page) => page.getByRole('textbox', { name: 'Tamaño base en píxeles' });
const resultado = (page) => page.getByRole('textbox', { name: 'Resultado' });

async function revisarAccesibilidad(page) {
  const { violations: violaciones } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violaciones.map(({ id, nodes }) => `${id}: ${nodes[0].target}`)).toEqual([]);
}

const textoMuestra = (page) => page.getByLabel('Texto de muestra (editable)');
const vistaPrevia = (page) => page.getByRole('img', { name: 'Vista previa de escala tipográfica' });

test.describe('DIS-10 Escala tipográfica', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/escala-tipografica/');
    await expect(page.getByRole('heading', { level: 1, name: 'Escala tipográfica' })).toBeVisible();
  });

  test('Generar tamaños para títulos, cuerpo y pequeño', async ({ page }) => {
    await entrada(page).fill('16');
    await expect(resultado(page)).toHaveValue(/--texto-cuerpo: 1\.6rem; \/\* 16 px \*\//);
    await expect(resultado(page)).toHaveValue(/--texto-h1:/);
    await expect(resultado(page)).toHaveValue(/--texto-h6:/);
    expect((await resultado(page).inputValue()).match(/--texto-/g)).toHaveLength(8);
    await expect(vistaPrevia(page)).toBeVisible();
    await revisarAccesibilidad(page);
  });

  test('Rechazar una base fuera del rango', async ({ page }) => {
    await entrada(page).fill('33');
    await expect(page.getByRole('alert')).toHaveText('La base debe ser un entero entre 8 y 32 píxeles.');
    await revisarAccesibilidad(page);
  });

  test('Incluir la base de ocho píxeles', async ({ page }) => {
    await entrada(page).fill('8');
    await expect(resultado(page)).toHaveValue(/--texto-cuerpo: 0\.8rem; \/\* 8 px \*\//);
    await revisarAccesibilidad(page);
  });

  test('Editar el texto de vista previa', async ({ page }) => {
    await expect(vistaPrevia(page)).toBeVisible();
    const imagenInicial = await vistaPrevia(page).evaluate((lienzo) => lienzo.toDataURL());
    await textoMuestra(page).fill('Texto nuevo');
    await expect.poll(() => vistaPrevia(page).evaluate((lienzo) => lienzo.toDataURL())).not.toBe(imagenInicial);
    await revisarAccesibilidad(page);
  });
});