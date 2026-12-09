// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';

const TAMANOS_REQUERIDOS = [16, 32, 48, 180, 192, 512];
const CODIGO_CRC = 0xedb88320;

function crearTablaCrc() {
  return Uint32Array.from({ length: 256 }, (_, indice) => {
    let valor = indice;
    for (let bit = 0; bit < 8; bit += 1) valor = (valor & 1) ? (valor >>> 1) ^ CODIGO_CRC : valor >>> 1;
    return valor >>> 0;
  });
}

const TABLA_CRC = crearTablaCrc();

function calcularCrc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) crc = TABLA_CRC[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function combinarBytes(fragmentos) {
  const longitud = fragmentos.reduce((suma, fragmento) => suma + fragmento.length, 0);
  const resultado = new Uint8Array(longitud);
  let posicion = 0;
  for (const fragmento of fragmentos) {
    resultado.set(fragmento, posicion);
    posicion += fragmento.length;
  }
  return resultado;
}

function crearIconoIco(iconos) {
  const tamanos = [16, 32, 48];
  const bytesImagenes = tamanos.map((tamano) => iconos[tamano]);
  const cabecera = new Uint8Array(6 + tamanos.length * 16);
  const vista = new DataView(cabecera.buffer);
  vista.setUint16(0, 0, true);
  vista.setUint16(2, 1, true);
  vista.setUint16(4, tamanos.length, true);
  const imagenes = [];
  let desplazamiento = cabecera.length;

  tamanos.forEach((tamano, indice) => {
    const entrada = 6 + indice * 16;
    cabecera[entrada] = tamano;
    cabecera[entrada + 1] = tamano;
    vista.setUint16(entrada + 4, 1, true);
    vista.setUint16(entrada + 6, 32, true);
    vista.setUint32(entrada + 8, bytesImagenes[indice].length, true);
    vista.setUint32(entrada + 12, desplazamiento, true);
    imagenes.push(bytesImagenes[indice]);
    desplazamiento += bytesImagenes[indice].length;
  });
  return combinarBytes([cabecera, ...imagenes]);
}

function crearEntradaLocal(nombreBytes, contenido, crc) {
  const cabecera = new Uint8Array(30 + nombreBytes.length);
  const vista = new DataView(cabecera.buffer);
  vista.setUint32(0, 0x04034b50, true);
  vista.setUint16(4, 20, true);
  vista.setUint16(6, 0x0800, true);
  vista.setUint16(8, 0, true);
  vista.setUint16(10, 0, true);
  vista.setUint16(12, 0x0021, true);
  vista.setUint32(14, crc, true);
  vista.setUint32(18, contenido.length, true);
  vista.setUint32(22, contenido.length, true);
  vista.setUint16(26, nombreBytes.length, true);
  vista.setUint16(28, 0, true);
  cabecera.set(nombreBytes, 30);
  return combinarBytes([cabecera, contenido]);
}

function crearEntradaCentral(nombreBytes, contenido, crc, desplazamientoLocal) {
  const cabecera = new Uint8Array(46 + nombreBytes.length);
  const vista = new DataView(cabecera.buffer);
  vista.setUint32(0, 0x02014b50, true);
  vista.setUint16(4, 20, true);
  vista.setUint16(6, 20, true);
  vista.setUint16(8, 0x0800, true);
  vista.setUint16(10, 0, true);
  vista.setUint16(12, 0, true);
  vista.setUint16(14, 0x0021, true);
  vista.setUint32(16, crc, true);
  vista.setUint32(20, contenido.length, true);
  vista.setUint32(24, contenido.length, true);
  vista.setUint16(28, nombreBytes.length, true);
  vista.setUint16(30, 0, true);
  vista.setUint16(32, 0, true);
  vista.setUint16(34, 0, true);
  vista.setUint16(36, 0, true);
  vista.setUint32(38, 0, true);
  vista.setUint32(42, desplazamientoLocal, true);
  cabecera.set(nombreBytes, 46);
  return cabecera;
}

function crearZip(archivos) {
  const codificador = new TextEncoder();
  const registrosLocales = [];
  const registrosCentrales = [];
  let desplazamientoLocal = 0;
  for (const archivo of archivos) {
    const nombreBytes = codificador.encode(archivo.nombre);
    const contenido = archivo.contenido instanceof Uint8Array ? archivo.contenido : codificador.encode(archivo.contenido);
    const crc = calcularCrc32(contenido);
    const local = crearEntradaLocal(nombreBytes, contenido, crc);
    registrosLocales.push(local);
    registrosCentrales.push(crearEntradaCentral(nombreBytes, contenido, crc, desplazamientoLocal));
    desplazamientoLocal += local.length;
  }

  const central = combinarBytes(registrosCentrales);
  const cierre = new Uint8Array(22);
  const vista = new DataView(cierre.buffer);
  vista.setUint32(0, 0x06054b50, true);
  vista.setUint16(8, archivos.length, true);
  vista.setUint16(10, archivos.length, true);
  vista.setUint32(12, central.length, true);
  vista.setUint32(16, desplazamientoLocal, true);
  return combinarBytes([...registrosLocales, central, cierre]);
}

export function crearPaqueteFavicon(iconos, nombre) {
  if (typeof nombre !== 'string' || nombre.trim() === '') throw new ErrorHerramienta('FAVICON_NOMBRE');
  if (!iconos || TAMANOS_REQUERIDOS.some((tamano) => !(iconos[tamano] instanceof Uint8Array))) {
    throw new ErrorHerramienta('FAVICON_ICONOS');
  }

  const nombreSitio = nombre.trim();
  const manifiesto = {
    name: nombreSitio,
    short_name: nombreSitio.slice(0, 12),
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    display: 'standalone',
  };
  const etiquetas = [
    '<link rel="icon" href="/favicon.ico">',
    '<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png">',
    '<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">',
    '<link rel="manifest" href="/manifest.webmanifest">',
  ].join('\n');
  const archivos = [
    { nombre: 'favicon.ico', contenido: crearIconoIco(iconos) },
    { nombre: 'favicon-16.png', contenido: iconos[16] },
    { nombre: 'favicon-32.png', contenido: iconos[32] },
    { nombre: 'apple-touch-icon.png', contenido: iconos[180] },
    { nombre: 'icon-192.png', contenido: iconos[192] },
    { nombre: 'icon-512.png', contenido: iconos[512] },
    { nombre: 'manifest.webmanifest', contenido: JSON.stringify(manifiesto, null, 2) },
    { nombre: 'meta-tags.html', contenido: etiquetas },
  ];
  return crearZip(archivos);
}