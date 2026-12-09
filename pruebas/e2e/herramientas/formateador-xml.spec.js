// SPDX-License-Identifier: AGPL-3.0-only
// DEV-03 Formateador XML: los nombres de prueba coinciden con los escenarios.
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const entrada = (page) => page.getByRole('textbox', { name: 'XML para procesar' });
const resultado = (page) => page.getByRole('textbox', { name: 'Resultado' });

async function revisarAccesibilidad(page) {
  const { violations: violaciones } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violaciones.map(({ id, nodes }) => `${id}: ${nodes[0].target}`)).toEqual([]);
}

test.describe('DEV-03 Formateador XML', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/formateador-xml/');
    await expect(page.getByRole('heading', { level: 1, name: 'Formateador XML' })).toBeVisible();
  });

  test('Formatear un documento anidado', async ({ page }) => {
    await entrada(page).fill('<biblioteca><libro id="1">Ejemplo</libro><libro id="2"/></biblioteca>');
    await expect(resultado(page)).toHaveValue('<biblioteca>\n  <libro id="1">Ejemplo</libro>\n  <libro id="2"/>\n</biblioteca>');
    await revisarAccesibilidad(page);
  });

  test('Rechazar XML mal formado', async ({ page }) => {
    await entrada(page).fill('<raiz><hijo></raiz>');
    await expect(page.getByRole('alert')).toContainText('El XML no es válido. Error de DOMParser:');
    await revisarAccesibilidad(page);
  });

  test('Conservar los espacios de contenido mixto', async ({ page }) => {
    await page.getByRole('radio', { name: 'Minificar' }).check();
    await entrada(page).fill('<p>Hola <em>mundo</em> final</p>');
    await expect(resultado(page)).toHaveValue('<p>Hola <em>mundo</em> final</p>');
    await revisarAccesibilidad(page);
  });

  test('Rechazar documentos con DOCTYPE', async ({ page }) => {
    await entrada(page).fill('<!DOCTYPE raiz><raiz/>');
    await expect(page.getByRole('alert')).toHaveText('Los documentos con DOCTYPE no se admiten para evitar perder declaraciones y entidades.');
    await revisarAccesibilidad(page);
  });
});