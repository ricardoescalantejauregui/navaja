// SPDX-License-Identifier: AGPL-3.0-only
// DEV-29 Comparador de archivos: cada prueba lleva el nombre exacto de su escenario.
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const original = (page) => page.getByRole('textbox', { name: 'Versión original' });
const nuevo = (page) => page.getByRole('textbox', { name: 'Versión nueva' });
const resumen = (page) => page.locator('.comparador__resumen');
const MENSAJE_IDENTICOS = 'No hay diferencias: las dos versiones son idénticas.';

async function revisarAccesibilidad(page) {
  const { violations: violaciones } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violaciones.map(({ id, nodes }) => `${id}: ${nodes[0].target}`)).toEqual([]);
}

async function archivoEnPanel(page, indice, nombre, contenido) {
  await page.locator('.comparador__entradas input[type=file]').nth(indice).setInputFiles({
    name: nombre,
    mimeType: 'text/plain',
    buffer: Buffer.from(contenido),
  });
}

test.describe('DEV-29 Comparador de archivos', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/comparador-texto/');
    await expect(page.getByRole('heading', { level: 1, name: 'Comparador de archivos' })).toBeVisible();
  });

  test('Comparar las versiones de ejemplo', async ({ page }) => {
    await page.getByRole('button', { name: 'Cargar ejemplo' }).click();
    await expect(resumen(page)).toHaveText(/1 agregada.*0 eliminadas.*4 modificadas/);
    await expect(page.locator('.comparador__linea--agregada', { hasText: 'sinConexion: true,' })).toBeVisible();
    await expect(page.locator('ins.comparador__resalte', { hasText: '1.1.0' })).toBeVisible();
    await expect(page.locator('del.comparador__resalte', { hasText: '1.0.0' })).toBeVisible();
    await revisarAccesibilidad(page);
  });

  test('Comparar dos archivos de texto', async ({ page }) => {
    await archivoEnPanel(page, 0, 'v1.txt', 'uno\ndos\ntres\n');
    await archivoEnPanel(page, 1, 'v2.txt', 'uno\ntres\ncuatro\n');
    await expect(page.getByText('v1.txt (13 B)')).toBeVisible();
    await expect(page.getByText('v2.txt (16 B)')).toBeVisible();
    await expect(resumen(page)).toHaveText(/1 agregada.*1 eliminada.*0 modificadas/);
  });

  test('Versiones idénticas', async ({ page }) => {
    await original(page).fill('mismo texto\nen dos líneas');
    await nuevo(page).fill('mismo texto\nen dos líneas');
    await expect(page.getByText(MENSAJE_IDENTICOS)).toBeVisible();
    await expect(page.getByRole('button', { name: 'Descargar .diff' })).toBeDisabled();
  });

  test('Ignorar diferencias de espacios', async ({ page }) => {
    await original(page).fill('a  =  1');
    await nuevo(page).fill('a = 1');
    await expect(resumen(page)).toHaveText(/1 modificada/);
    await page.getByRole('radio', { name: 'Ignorar' }).check();
    await expect(page.getByText(MENSAJE_IDENTICOS)).toBeVisible();
  });

  test('Cambiar a la vista unificada y descargar el diff', async ({ page }) => {
    await page.getByRole('button', { name: 'Cargar ejemplo' }).click();
    await expect(page.locator('.comparador__tabla--lado')).toBeVisible();
    await page.getByRole('radio', { name: 'Unificada' }).check();
    await expect(page.locator('.comparador__tabla--unificada')).toBeVisible();
    const descarga = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Descargar .diff' }).click();
    const archivo = await descarga;
    expect(archivo.suggestedFilename()).toBe('comparacion.diff');
    const contenido = await (await archivo.createReadStream()).toArray();
    const texto = Buffer.concat(contenido).toString('utf8');
    expect(texto.startsWith('--- original\n+++ nuevo\n@@ ')).toBe(true);
    expect(texto).toContain('+  sinConexion: true,');
    await revisarAccesibilidad(page);
  });

  test('Intercambiar las versiones', async ({ page }) => {
    await page.getByRole('button', { name: 'Cargar ejemplo' }).click();
    await expect(resumen(page)).toHaveText(/1 agregada/);
    await page.getByRole('button', { name: 'Intercambiar versiones' }).click();
    await expect(resumen(page)).toHaveText(/0 agregadas.*1 eliminada.*4 modificadas/);
  });

  test('Archivo binario', async ({ page }) => {
    await page.locator('.comparador__entradas input[type=file]').first().setInputFiles({
      name: 'imagen.png',
      mimeType: 'image/png',
      buffer: Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x00, 0x00, 0x0d, 0x0a]),
    });
    await expect(page.getByRole('alert')).toHaveText(
      'El archivo parece binario. Solo se pueden comparar archivos de texto.',
    );
    await expect(original(page)).toHaveAttribute('aria-invalid', 'true');
  });

  test('Archivos grandes', async ({ page }) => {
    const lineas = Array.from({ length: 6000 }, (_, indice) => `línea ${indice}`);
    const cambiadas = [...lineas];
    cambiadas[3000] = 'línea cambiada';
    await archivoEnPanel(page, 0, 'grande-1.txt', lineas.join('\n'));
    await archivoEnPanel(page, 1, 'grande-2.txt', cambiadas.join('\n'));
    await expect(resumen(page)).toHaveText(/0 agregadas.*0 eliminadas.*1 modificada/);
    await expect(page.getByRole('button', { name: /Mostrar \d+ líneas sin cambios/ }).first()).toBeVisible();
    expect(await page.locator('.comparador__fila').count()).toBeLessThan(20);
    await page.getByRole('button', { name: /Mostrar \d+ líneas sin cambios/ }).first().click();
    expect(await page.locator('.comparador__fila').count()).toBeGreaterThan(2900);
  });
});
