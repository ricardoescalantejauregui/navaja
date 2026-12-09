// SPDX-License-Identifier: AGPL-3.0-only
// DIS-27 Generador de favicons: los nombres de prueba coinciden con los escenarios.
import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const imagen = (page) => page.locator('input[type="file"]');
const vistaPrevia = (page) => page.getByRole('img', { name: 'Vista previa del favicon de 192 píxeles' });

async function crearPng(page, ancho, alto) {
  const bytes = await page.evaluate(async ({ anchoImagen, altoImagen }) => {
    const lienzo = document.createElement('canvas');
    lienzo.width = anchoImagen;
    lienzo.height = altoImagen;
    const contexto = lienzo.getContext('2d');
    contexto.fillStyle = '#FF0000';
    contexto.fillRect(0, 0, anchoImagen, altoImagen);
    const blob = await new Promise((resolver) => lienzo.toBlob(resolver, 'image/png'));
    return Array.from(new Uint8Array(await blob.arrayBuffer()));
  }, { anchoImagen: ancho, altoImagen: alto });
  return Buffer.from(bytes);
}

function leerArchivosZip(bytes) {
  const archivos = new Map();
  let desplazamiento = 0;
  while (bytes.readUInt32LE(desplazamiento) === 0x04034b50) {
    const tamano = bytes.readUInt32LE(desplazamiento + 18);
    const tamanoNombre = bytes.readUInt16LE(desplazamiento + 26);
    const tamanoExtra = bytes.readUInt16LE(desplazamiento + 28);
    const inicioNombre = desplazamiento + 30;
    const nombre = bytes.toString('utf8', inicioNombre, inicioNombre + tamanoNombre);
    const inicioContenido = inicioNombre + tamanoNombre + tamanoExtra;
    archivos.set(nombre, bytes.subarray(inicioContenido, inicioContenido + tamano));
    desplazamiento = inicioContenido + tamano;
  }
  return archivos;
}

async function revisarAccesibilidad(page) {
  const { violations: violaciones } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violaciones.map(({ id, nodes }) => `${id}: ${nodes[0].target}`)).toEqual([]);
}

test.describe('DIS-27 Generador de favicons', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/favicon/');
    await expect(page.getByRole('heading', { level: 1, name: 'Generador de favicons' })).toBeVisible();
  });

  test('Generar el paquete de favicons', async ({ page }) => {
    await page.getByLabel('Nombre del sitio').fill('Sitio Demo');
    await imagen(page).setInputFiles({ name: 'logo.png', mimeType: 'image/png', buffer: await crearPng(page, 64, 64) });
    await expect(vistaPrevia(page)).toBeVisible();
    await expect(page.getByText('Paquete para Sitio Demo: ocho archivos')).toBeVisible();
    const descarga = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Descargar paquete ZIP' }).click();
    const archivo = await descarga;
    expect(archivo.suggestedFilename()).toBe('paquete-favicon.zip');
    const zip = leerArchivosZip(await readFile(await archivo.path()));
    expect([...zip.keys()]).toContain('manifest.webmanifest');
    expect([...zip.keys()]).toContain('meta-tags.html');
    expect(JSON.parse(zip.get('manifest.webmanifest').toString('utf8')).name).toBe('Sitio Demo');
    await revisarAccesibilidad(page);
  });

  test('Rechazar una imagen no cuadrada', async ({ page }) => {
    await imagen(page).setInputFiles({ name: 'banner.png', mimeType: 'image/png', buffer: await crearPng(page, 64, 32) });
    await expect(page.getByRole('alert')).toHaveText('La imagen debe ser cuadrada.');
    await revisarAccesibilidad(page);
  });

  test('Incluir los tamaños requeridos en el ICO', async ({ page }) => {
    await imagen(page).setInputFiles({ name: 'logo.png', mimeType: 'image/png', buffer: await crearPng(page, 32, 32) });
    await expect(vistaPrevia(page)).toBeVisible();
    const descarga = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Descargar paquete ZIP' }).click();
    const zip = leerArchivosZip(await readFile(await (await descarga).path()));
    const ico = zip.get('favicon.ico');
    expect(ico.readUInt16LE(4)).toBe(3);
    expect([ico[6], ico[22], ico[38]]).toEqual([16, 32, 48]);
    await revisarAccesibilidad(page);
  });
});