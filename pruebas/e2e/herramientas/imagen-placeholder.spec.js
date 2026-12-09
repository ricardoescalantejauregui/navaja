// SPDX-License-Identifier: AGPL-3.0-only
// DIS-28 Imágenes placeholder: los nombres de prueba coinciden con los escenarios.
import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const ancho = (page) => page.getByLabel('Ancho (px)');
const alto = (page) => page.getByLabel('Alto (px)');
const texto = (page) => page.getByLabel('Texto (opcional)');
const vistaPrevia = (page) => page.getByRole('img', { name: 'Vista previa de imagen placeholder' });

async function revisarAccesibilidad(page) {
  const { violations: violaciones } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violaciones.map(({ id, nodes }) => `${id}: ${nodes[0].target}`)).toEqual([]);
}

test.describe('DIS-28 Imágenes placeholder', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/imagen-marcador/');
    await expect(page.getByRole('heading', { level: 1, name: 'Imágenes placeholder' })).toBeVisible();
  });

  test('Generar un SVG con dimensiones y texto por defecto', async ({ page }) => {
    await expect(vistaPrevia(page)).toBeVisible();
    const descarga = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Descargar imagen' }).click();
    const archivo = await descarga;
    expect(archivo.suggestedFilename()).toBe('placeholder.svg');
    const svg = await readFile(await archivo.path(), 'utf8');
    expect(svg).toContain('width="320" height="180"');
    expect(svg).toContain('320×180');
    await revisarAccesibilidad(page);
  });

  test('Rechazar dimensiones que superan el límite de píxeles', async ({ page }) => {
    await ancho(page).fill('4096');
    await alto(page).fill('4096');
    await expect(page.getByRole('alert')).toHaveText('El ancho y el alto deben ser enteros entre 1 y 4096 y no superar 16 megapíxeles.');
    await revisarAccesibilidad(page);
  });

  test('Escapar texto del usuario en el SVG', async ({ page }) => {
    const urlInicial = await vistaPrevia(page).getAttribute('src');
    await texto(page).fill('<script>&');
    await expect.poll(() => vistaPrevia(page).getAttribute('src')).not.toBe(urlInicial);
    const descarga = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Descargar imagen' }).click();
    const svg = await readFile(await (await descarga).path(), 'utf8');
    expect(svg).toContain('&lt;script&gt;&amp;');
    expect(svg).not.toContain('<script>');
    await revisarAccesibilidad(page);
  });

  test('Generar una imagen PNG', async ({ page }) => {
    await page.getByRole('radio', { name: 'PNG' }).check();
    await ancho(page).fill('20');
    await alto(page).fill('10');
    await expect(vistaPrevia(page)).toBeVisible();
    const descarga = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Descargar imagen' }).click();
    const archivo = await descarga;
    expect(archivo.suggestedFilename()).toBe('placeholder.png');
    await revisarAccesibilidad(page);
  });
});