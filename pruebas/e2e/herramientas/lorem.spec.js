// SPDX-License-Identifier: AGPL-3.0-only
// DEV-24 Generador Lorem ipsum: los nombres de prueba coinciden con los escenarios.
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const cantidad = (page) => page.getByRole('textbox', { name: 'Cantidad (1–1000)' });
const resultado = (page) => page.getByRole('textbox', { name: 'Resultado' });

async function revisarAccesibilidad(page) {
  const { violations: violaciones } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violaciones.map(({ id, nodes }) => `${id}: ${nodes[0].target}`)).toEqual([]);
}

test.describe('DEV-24 Generador Lorem ipsum', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/lorem/');
    await expect(page.getByRole('heading', { level: 1, name: 'Generador Lorem ipsum' })).toBeVisible();
  });

  test('Generar palabras en español', async ({ page }) => {
    await page.getByRole('radio', { name: 'Español' }).check();
    await cantidad(page).fill('12');
    await expect(resultado(page)).toHaveValue(/\S+/);
    const texto = await resultado(page).inputValue();
    expect(texto.match(/\p{L}+/gu)).toHaveLength(12);
    await revisarAccesibilidad(page);
  });

  test('Generar frases en latín', async ({ page }) => {
    await page.getByRole('radio', { name: 'Frases' }).check();
    await cantidad(page).fill('4');
    await expect(resultado(page)).toHaveValue(/\S+/);
    const texto = await resultado(page).inputValue();
    expect(texto.match(/[.!?](?=\s|$)/g)).toHaveLength(4);
    await revisarAccesibilidad(page);
  });

  test('Generar exactamente un párrafo', async ({ page }) => {
    await page.getByRole('radio', { name: 'Párrafos' }).check();
    await page.getByRole('radio', { name: 'Latín' }).check();
    await cantidad(page).fill('1');
    await expect(resultado(page)).toHaveValue(/\S+/);
    expect((await resultado(page).inputValue()).split('\n\n')).toHaveLength(1);
    await revisarAccesibilidad(page);
  });

  test('Rechazar una cantidad fuera del rango', async ({ page }) => {
    await page.getByRole('radio', { name: 'Frases' }).check();
    await cantidad(page).fill('0');
    await expect(page.getByRole('alert')).toHaveText('La cantidad debe ser un entero entre 1 y 1000.');
    await expect(resultado(page)).toHaveValue('');
    await revisarAccesibilidad(page);
  });
});