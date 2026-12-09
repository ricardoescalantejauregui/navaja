// SPDX-License-Identifier: AGPL-3.0-only
// DEV-21 Generador HMAC: los nombres de prueba coinciden con los escenarios.
import { createHmac } from 'node:crypto';
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const mensaje = (page) => page.getByRole('textbox', { name: 'Mensaje' });
const clave = (page) => page.getByLabel('Clave secreta');
const resultado = (page) => page.getByRole('textbox', { name: 'Resultado' });

async function revisarAccesibilidad(page) {
  const { violations: violaciones } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violaciones.map(({ id, nodes }) => `${id}: ${nodes[0].target}`)).toEqual([]);
}

test.describe('DEV-21 Generador HMAC', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/hmac/');
    await expect(page.getByRole('heading', { level: 1, name: 'Generador HMAC' })).toBeVisible();
  });

  test('Calcular HMAC-SHA-256 según RFC 4231', async ({ page }) => {
    const texto = 'Hi There';
    const secreto = 'clave-de-prueba';
    const hexadecimal = createHmac('sha256', secreto).update(texto).digest('hex');
    const base64 = createHmac('sha256', secreto).update(texto).digest('base64');
    await mensaje(page).fill(texto);
    await clave(page).fill(secreto);
    await expect(resultado(page)).toHaveValue(`Hexadecimal\n${hexadecimal}\n\nBase64\n${base64}`);
    const almacenamiento = await page.evaluate(() => JSON.stringify(localStorage));
    expect(almacenamiento).not.toContain(secreto);
    await revisarAccesibilidad(page);
  });

  test('Rechazar una clave vacía', async ({ page }) => {
    await mensaje(page).fill('mensaje');
    await expect(page.getByRole('alert')).toHaveText('Escribe una clave para calcular la firma HMAC.');
    await revisarAccesibilidad(page);
  });

  test('No guardar la clave después de recargar', async ({ page }) => {
    await mensaje(page).fill('mensaje');
    await clave(page).fill('clave-temporal');
    await expect(resultado(page)).toHaveValue(/Hexadecimal/);
    await page.reload();
    await expect(mensaje(page)).toHaveValue('');
    await expect(clave(page)).toHaveValue('');
    await revisarAccesibilidad(page);
  });
});