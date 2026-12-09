// SPDX-License-Identifier: AGPL-3.0-only
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { crearPaqueteFavicon } from './logica.js';

const ICONOS = Object.fromEntries([16, 32, 48, 180, 192, 512].map((tamano) => [tamano, Uint8Array.of(0x89, 0x50, 0x4e, 0x47, tamano)]));

function leerArchivosZip(zip) {
  const vista = new DataView(zip.buffer, zip.byteOffset, zip.byteLength);
  const decodificador = new TextDecoder();
  const archivos = new Map();
  let desplazamiento = 0;
  while (vista.getUint32(desplazamiento, true) === 0x04034b50) {
    const tamano = vista.getUint32(desplazamiento + 18, true);
    const tamanoNombre = vista.getUint16(desplazamiento + 26, true);
    const tamanoExtra = vista.getUint16(desplazamiento + 28, true);
    const inicioNombre = desplazamiento + 30;
    const nombre = decodificador.decode(zip.subarray(inicioNombre, inicioNombre + tamanoNombre));
    const inicioContenido = inicioNombre + tamanoNombre + tamanoExtra;
    archivos.set(nombre, zip.slice(inicioContenido, inicioContenido + tamano));
    desplazamiento = inicioContenido + tamano;
  }
  return { archivos, vista, desplazamiento };
}

describe('DIS-27 crearPaqueteFavicon', () => {
  test('empaqueta iconos, manifest, etiquetas y un ZIP sin compresión', () => {
    const zip = crearPaqueteFavicon(ICONOS, 'Mi sitio');
    const { archivos, vista, desplazamiento } = leerArchivosZip(zip);
    assert.deepEqual([...archivos.keys()], [
      'favicon.ico', 'favicon-16.png', 'favicon-32.png', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png',
      'manifest.webmanifest', 'meta-tags.html',
    ]);
    assert.equal(vista.getUint16(8, true), 0);
    assert.deepEqual(JSON.parse(new TextDecoder().decode(archivos.get('manifest.webmanifest'))).name, 'Mi sitio');
    assert.match(new TextDecoder().decode(archivos.get('meta-tags.html')), /rel="manifest"/);
    assert.equal(vista.getUint32(desplazamiento, true), 0x02014b50);
  });

  test('genera un ICO con tres entradas PNG de tamaños 16, 32 y 48', () => {
    const { archivos } = leerArchivosZip(crearPaqueteFavicon(ICONOS, 'Sitio'));
    const ico = archivos.get('favicon.ico');
    const vista = new DataView(ico.buffer, ico.byteOffset, ico.byteLength);
    assert.equal(vista.getUint16(0, true), 0);
    assert.equal(vista.getUint16(2, true), 1);
    assert.equal(vista.getUint16(4, true), 3);
    assert.deepEqual([ico[6], ico[22], ico[38]], [16, 32, 48]);
    assert.equal(ico[vista.getUint32(18, true)], 0x89);
  });

  test('rechaza iconos faltantes y nombres vacíos', () => {
    assert.throws(() => crearPaqueteFavicon({}, 'Sitio'), { codigo: 'FAVICON_ICONOS' });
    assert.throws(() => crearPaqueteFavicon(ICONOS, '  '), { codigo: 'FAVICON_NOMBRE' });
  });
});