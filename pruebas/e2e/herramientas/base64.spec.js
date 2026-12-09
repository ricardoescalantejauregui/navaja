// SPDX-License-Identifier: AGPL-3.0-only
// DEV-12 Base64 de texto: los nombres de prueba coinciden con los escenarios.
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

test.describe('DEV-12 Base64 de texto', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/base64/');
    await expect(page.getByRole('heading', { level: 1, name: 'Base64 de texto' })).toBeVisible();
  });

  test('Codificar acentos en UTF-8', async ({ page }) => {
    await entrada(page).fill('ñandú');
    await expect(resultado(page)).toHaveValue('w7FhbmTDug==');
    await revisarAccesibilidad(page);
  });

  test('Rechazar caracteres Base64 inválidos', async ({ page }) => {
    await page.getByRole('radio', { name: 'Decodificar' }).check();
    await entrada(page).fill('a$b');
    await expect(page.getByRole('alert')).toHaveText('El texto no es Base64 válido. Revisa que no falten caracteres.');
    await revisarAccesibilidad(page);
  });

  test('Decodificar Base64 URL sin relleno', async ({ page }) => {
    await page.getByRole('radio', { name: 'Decodificar' }).check();
    await page.getByRole('radio', { name: 'Segura para URL' }).check();
    await entrada(page).fill('Pj4-Pz8_');
    await expect(resultado(page)).toHaveValue('>>>???');
    await revisarAccesibilidad(page);
  });
});