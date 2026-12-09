// SPDX-License-Identifier: AGPL-3.0-only
// DIS-12 Probador de fuentes locales: los nombres de prueba coinciden con los escenarios.
import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const textoMuestra = (page) => page.getByLabel('Texto de muestra (editable)');
const vistaPrevia = (page) => page.getByRole('img', { name: 'Vista previa de fuente local' });
const entradaFuente = (page) => page.locator('input[type="file"]');
const fuenteProyecto = new URL('../../../codigo/tipografias/atkinson-hyperlegible-next.woff2', import.meta.url);

async function revisarAccesibilidad(page) {
  const { violations: violaciones } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violaciones.map(({ id, nodes }) => `${id}: ${nodes[0].target}`)).toEqual([]);
}

test.describe('DIS-12 Probador de fuentes locales', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/probador-fuentes/');
    await expect(page.getByRole('heading', { level: 1, name: 'Probador de fuentes locales' })).toBeVisible();
  });

  test('Previsualizar una fuente local', async ({ page }) => {
    const fuente = await readFile(fuenteProyecto);
    await entradaFuente(page).setInputFiles({ name: 'fuente-local.woff2', mimeType: 'font/woff2', buffer: fuente });
    await expect(vistaPrevia(page)).toBeVisible();
    const familias = await page.evaluate(() => Array.from(document.fonts, ({ family }) => family));
    expect(familias).toContain('FuenteLocal1');
    await revisarAccesibilidad(page);
    await page.getByRole('link', { name: 'Ir al inicio de Navaja' }).click();
    await expect(page.getByRole('heading', { level: 1, name: '¿Qué necesitas resolver?' })).toBeVisible();
    const familiasTrasNavegar = await page.evaluate(() => Array.from(document.fonts, ({ family }) => family));
    expect(familiasTrasNavegar).not.toContain('FuenteLocal1');
  });

  test('Rechazar un archivo de fuente inválido', async ({ page }) => {
    await entradaFuente(page).setInputFiles({ name: 'fuente-invalida.woff2', mimeType: 'font/woff2', buffer: Buffer.from('no es una fuente') });
    await expect(page.getByRole('alert')).toHaveText('El archivo de fuente no es válido o no se puede cargar.');
    await revisarAccesibilidad(page);
  });

  test('Cambiar el texto de muestra', async ({ page }) => {
    const fuente = await readFile(fuenteProyecto);
    await entradaFuente(page).setInputFiles({ name: 'fuente-local.woff2', mimeType: 'font/woff2', buffer: fuente });
    await expect(vistaPrevia(page)).toBeVisible();
    const imagenInicial = await vistaPrevia(page).evaluate((lienzo) => lienzo.toDataURL());
    await textoMuestra(page).fill('Muestra actualizada');
    await expect.poll(() => vistaPrevia(page).evaluate((lienzo) => lienzo.toDataURL())).not.toBe(imagenInicial);
    await revisarAccesibilidad(page);
  });
});