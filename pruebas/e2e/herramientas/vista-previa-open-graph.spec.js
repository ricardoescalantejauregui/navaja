// SPDX-License-Identifier: AGPL-3.0-only
// DIS-29 Vista previa Open Graph: los nombres de prueba coinciden con los escenarios.
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const titulo = (page) => page.getByLabel('Título');
const descripcion = (page) => page.getByLabel('Descripción');
const imagen = (page) => page.getByLabel('URL de imagen (no se carga)');
const salida = (page) => page.getByRole('textbox', { name: 'Resultado' });

async function revisarAccesibilidad(page) {
  const { violations: violaciones } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violaciones.map(({ id, nodes }) => `${id}: ${nodes[0].target}`)).toEqual([]);
}

test.describe('DIS-29 Vista previa Open Graph', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/vista-previa-open-graph/');
    await expect(page.getByRole('heading', { level: 1, name: 'Vista previa Open Graph' })).toBeVisible();
  });

  test('Generar una tarjeta y sus meta tags', async ({ page }) => {
    await titulo(page).fill('Página de prueba');
    await descripcion(page).fill('Una descripción breve');
    await page.getByLabel('Nombre del sitio').fill('Sitio Demo');
    await page.getByLabel('URL de la página').fill('https://ejemplo.test/');
    await imagen(page).fill('https://ejemplo.test/imagen.png');
    await expect(page.getByRole('article', { name: 'Vista previa de tarjeta social' })).toContainText('Página de prueba');
    await expect(salida(page)).toHaveValue(/property="og:title"/);
    await expect(salida(page)).toHaveValue(/name="twitter:card"/);
    await revisarAccesibilidad(page);
  });

  test('Rechazar un título vacío', async ({ page }) => {
    await descripcion(page).fill('Una descripción para activar la validación');
    await titulo(page).fill('');
    await expect(page.getByRole('alert')).toHaveText('Escribe un título para la vista previa.');
    await revisarAccesibilidad(page);
  });

  test('No solicitar la imagen remota en la vista previa', async ({ page }) => {
    const solicitudesExternas = [];
    page.on('request', (solicitud) => {
      if (solicitud.url().startsWith('https://')) solicitudesExternas.push(solicitud.url());
    });
    await titulo(page).fill('Sitio');
    await imagen(page).fill('https://ejemplo.test/recurso.png');
    await expect(page.getByText('Referencia de imagen: https://ejemplo.test/recurso.png')).toBeVisible();
    expect(solicitudesExternas).toEqual([]);
    await revisarAccesibilidad(page);
  });
});