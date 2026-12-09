// SPDX-License-Identifier: AGPL-3.0-only
// DEV-38 Códigos HTTP: los nombres de prueba coinciden con los escenarios.
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const entrada = (page) => page.getByRole('textbox', { name: 'Buscar código o nombre' });

async function revisarAccesibilidad(page) {
  const { violations: violaciones } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violaciones.map(({ id, nodes }) => `${id}: ${nodes[0].target}`)).toEqual([]);
}

test.describe('DEV-38 Códigos HTTP', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/codigos-http/');
    await expect(page.getByRole('heading', { level: 1, name: 'Códigos HTTP' })).toBeVisible();
  });

  test('Buscar un código HTTP por número', async ({ page }) => {
    await entrada(page).fill('404');
    await expect(page.getByRole('heading', { level: 3, name: '404 — No encontrado' })).toBeVisible();
    await expect(page.getByText('El servidor no encontró el recurso solicitado.')).toBeVisible();
    await revisarAccesibilidad(page);
  });

  test('Filtrar códigos de error de servidor', async ({ page }) => {
    await page.getByRole('radio', { name: 'Error del servidor 5xx' }).check();
    await expect(page.getByRole('heading', { level: 3, name: '504 — Tiempo de espera de puerta de enlace' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 3, name: '404 — No encontrado' })).toHaveCount(0);
    await revisarAccesibilidad(page);
  });

  test('Mostrar cuando no hay coincidencias', async ({ page }) => {
    await entrada(page).fill('código inexistente');
    await expect(page.getByText('No se encontraron códigos HTTP para esta búsqueda.')).toBeVisible();
    await revisarAccesibilidad(page);
  });
});