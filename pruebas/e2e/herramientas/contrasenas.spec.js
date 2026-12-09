// SPDX-License-Identifier: AGPL-3.0-only
// DEV-23 Generador de contraseñas: los nombres de prueba coinciden con los escenarios.
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const longitud = (page) => page.getByRole('textbox', { name: 'Longitud (8–128)' });
const resultado = (page) => page.getByRole('textbox', { name: 'Resultado' });

async function revisarAccesibilidad(page) {
  const { violations: violaciones } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violaciones.map(({ id, nodes }) => `${id}: ${nodes[0].target}`)).toEqual([]);
}

test.describe('DEV-23 Generador de contraseñas', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/contrasenas/');
    await expect(page.getByRole('heading', { level: 1, name: 'Generador de contraseñas' })).toBeVisible();
  });

  test('Generar una contraseña con los tipos elegidos', async ({ page }) => {
    await longitud(page).fill('16');
    const campoResultado = resultado(page);
    await expect(campoResultado).toHaveValue(/^[A-Za-z0-9!@#$%^&*()\-_=+\[\]{}:;,.?]{16}$/);
    const contrasena = await campoResultado.inputValue();
    expect(contrasena).toMatch(/[a-z]/);
    expect(contrasena).toMatch(/[A-Z]/);
    expect(contrasena).toMatch(/[0-9]/);
    expect(contrasena).toMatch(/[!@#$%^&*()\-_=+\[\]{}:;,.?]/);
    await expect(page.getByText(/^Entropía teórica:/)).toBeVisible();
    await revisarAccesibilidad(page);
  });

  test('Rechazar una longitud menor que el mínimo', async ({ page }) => {
    await longitud(page).fill('7');
    await expect(page.getByRole('alert')).toHaveText('La longitud debe ser un entero entre 8 y 128.');
    await expect(resultado(page)).toHaveValue('');
    await revisarAccesibilidad(page);
  });

  test('Exigir al menos un tipo de carácter', async ({ page }) => {
    for (const etiqueta of ['Minúsculas (a–z)', 'Mayúsculas (A–Z)', 'Números (0–9)', 'Símbolos']) {
      await page.getByLabel(etiqueta).uncheck();
    }
    await longitud(page).fill('16');
    await expect(page.getByRole('alert')).toHaveText('Selecciona al menos un tipo de carácter.');
    await revisarAccesibilidad(page);
  });

  test('No guardar la contraseña generada', async ({ page }) => {
    await longitud(page).fill('16');
    await expect(resultado(page)).toHaveValue(/^.{16}$/);
    const contrasena = await resultado(page).inputValue();
    const almacenamiento = await page.evaluate(() => JSON.stringify(localStorage));
    expect(almacenamiento).not.toContain(contrasena);
    await page.reload();
    await expect(longitud(page)).toHaveValue('');
    await expect(resultado(page)).toHaveValue('');
    await revisarAccesibilidad(page);
  });
});