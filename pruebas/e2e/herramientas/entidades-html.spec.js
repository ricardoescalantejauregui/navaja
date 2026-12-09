// SPDX-License-Identifier: AGPL-3.0-only
// DEV-15 Entidades HTML: cada prueba lleva el nombre exacto de su escenario.
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const entrada = (page) => page.getByRole('textbox', { name: 'Texto' });
const resultado = (page) => page.getByRole('textbox', { name: 'Resultado' });

async function revisarAccesibilidad(page) {
  const { violations: violaciones } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violaciones.map(({ id, nodes }) => `${id}: ${nodes[0].target}`)).toEqual([]);
}

test.describe('DEV-15 Entidades HTML', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/entidades-html/');
    await expect(page.getByRole('heading', { level: 1, name: 'Entidades HTML' })).toBeVisible();
  });

  test('Codificar los caracteres especiales de HTML', async ({ page }) => {
    await entrada(page).fill(`<p título="uno">Tomás & 'Ana'</p>`);
    await expect(resultado(page)).toHaveValue(
      '&lt;p título=&quot;uno&quot;&gt;Tomás &amp; &#39;Ana&#39;&lt;/p&gt;',
    );

    const descarga = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Descargar' }).click();
    expect((await descarga).suggestedFilename()).toBe('entidades-html.txt');
    await revisarAccesibilidad(page);
  });

  test('Decodificar entidades con nombre y numéricas', async ({ page }) => {
    await page.getByRole('radio', { name: 'Decodificar' }).check();
    await entrada(page).fill('&lt;p&gt;Caf&#233; &#x2615;&lt;/p&gt;');
    await expect(resultado(page)).toHaveValue('<p>Café ☕</p>');
    await revisarAccesibilidad(page);
  });

  test('Rechazar una entidad desconocida', async ({ page }) => {
    await page.getByRole('radio', { name: 'Decodificar' }).check();
    await entrada(page).fill('&desconocida;');
    await expect(page.getByRole('alert')).toHaveText('La entidad &desconocida; no es una entidad HTML admitida.');
    await expect(entrada(page)).toHaveAttribute('aria-invalid', 'true');
    await expect(resultado(page)).toHaveValue('');
    await revisarAccesibilidad(page);
  });

  test('Codificar todo carácter no ASCII', async ({ page }) => {
    await page.getByRole('radio', { name: 'También caracteres no ASCII' }).check();
    await entrada(page).fill('Café ☕ 😀');
    await expect(resultado(page)).toHaveValue('Caf&#233; &#9749; &#128512;');

    await page.getByRole('radio', { name: 'Decodificar' }).check();
    await entrada(page).fill('Caf&#233; &#9749; &#128512;');
    await expect(resultado(page)).toHaveValue('Café ☕ 😀');
    await revisarAccesibilidad(page);
  });
});