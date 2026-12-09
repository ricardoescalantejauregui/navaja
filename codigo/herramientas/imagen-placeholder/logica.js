// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';

function normalizarColor(color) {
  if (typeof color !== 'string') throw new ErrorHerramienta('MARCADOR_COLOR');
  let hexadecimal = color.trim().replace(/^#/u, '');
  if (!/^(?:[\da-f]{3}|[\da-f]{6})$/iu.test(hexadecimal)) throw new ErrorHerramienta('MARCADOR_COLOR');
  if (hexadecimal.length === 3) hexadecimal = Array.from(hexadecimal, (digito) => `${digito}${digito}`).join('');
  return `#${hexadecimal.toUpperCase()}`;
}

function escaparXml(texto) {
  return texto.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

export function prepararMarcador(ancho, alto, color, texto) {
  if (!Number.isInteger(ancho) || !Number.isInteger(alto)
    || ancho < 1 || alto < 1 || ancho > 4096 || alto > 4096 || ancho * alto > 16_000_000) {
    throw new ErrorHerramienta('MARCADOR_DIMENSIONES');
  }
  if (typeof texto !== 'string' || texto.length > 500) throw new ErrorHerramienta('MARCADOR_TEXTO');
  return {
    ancho,
    alto,
    color: normalizarColor(color),
    texto: texto === '' ? `${ancho}×${alto}` : texto,
  };
}

export function generarSvgMarcador(marcador) {
  const { ancho, alto, color, texto } = marcador;
  const canales = [1, 3, 5].map((indice) => Number.parseInt(color.slice(indice, indice + 2), 16) / 255);
  const luminancia = (0.2126 * canales[0] + 0.7152 * canales[1] + 0.0722 * canales[2]);
  const colorTexto = luminancia > 0.5 ? '#1A1A1A' : '#FFFFFF';
  const tamanoTexto = Math.max(12, Math.min(48, Math.round(Math.min(ancho, alto) / 10)));
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${ancho}" height="${alto}" viewBox="0 0 ${ancho} ${alto}">`,
    `<rect width="${ancho}" height="${alto}" fill="${color}"/>`,
    `<text x="50%" y="50%" text-anchor="middle" dominant-baseline="middle" font-family="sans-serif" font-size="${tamanoTexto}px" fill="${colorTexto}">${escaparXml(texto)}</text>`,
    '</svg>',
  ].join('');
}