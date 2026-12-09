// SPDX-License-Identifier: AGPL-3.0-only
// DEV-34 Vista previa Markdown: los nombres de prueba coinciden con los escenarios.
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const entrada = (page) => page.getByRole('textbox', { name: 'Entrada' });
const resultado = (page) => page.getByRole('textbox', { name: 'Resultado' });

async function revisarAccesibilidad(page) {
  const { violations: violaciones } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violaciones.map(({ id, nodes }) => `${id}: ${nodes[0].target}`)).toEqual([]);
}

test.describe('DEV-34 Vista previa Markdown', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/vista-previa-markdown/');
    await expect(page.getByRole('heading', { level: 1, name: 'Vista previa Markdown' })).toBeVisible();
  });

  test('Previsualizar títulos, listas y enlaces', async ({ page }) => {
    await entrada(page).fill('# Título\n\n**Hola** [enlace](https://ejemplo.test)\n\n- Uno\n- Dos');
    await expect(page.getByRole('heading', { level: 3, name: 'Título' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'enlace' })).toHaveAttribute('href', 'https://ejemplo.test');
    await expect(page.getByRole('listitem')).toHaveCount(2);
    await revisarAccesibilidad(page);
  });

  test('Escapar HTML activo del usuario', async ({ page }) => {
    await entrada(page).fill('<script>alert(1)</script>\n\n<img src=x onerror=alert(1)>');
    const vista = page.locator('.documento');
    await expect(vista.locator('script')).toHaveCount(0);
    await expect(vista.locator('img')).toHaveCount(0);
    await expect(vista).toContainText('<script>alert(1)</script>');
    await revisarAccesibilidad(page);
  });

  test('Mostrar el HTML generado', async ({ page }) => {
    await page.getByRole('radio', { name: 'HTML' }).check();
    await entrada(page).fill('**Seguro**');
    await expect(resultado(page)).toHaveValue('<p><strong>Seguro</strong></p>');
    await revisarAccesibilidad(page);
  });
});