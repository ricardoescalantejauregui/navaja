// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';

function convertirHexadecimalARgb(color) {
  if (typeof color !== 'string') throw new ErrorHerramienta('COLOR_INVALIDO');
  let hexadecimal = color.trim().replace(/^#/u, '');
  if (!/^(?:[\da-f]{3}|[\da-f]{6})$/iu.test(hexadecimal)) throw new ErrorHerramienta('COLOR_INVALIDO');
  if (hexadecimal.length === 3) hexadecimal = Array.from(hexadecimal, (digito) => `${digito}${digito}`).join('');
  return [0, 2, 4].map((indice) => Number.parseInt(hexadecimal.slice(indice, indice + 2), 16));
}

function convertirRgbAHsl(canales) {
  const [rojo, verde, azul] = canales.map((canal) => canal / 255);
  const maximo = Math.max(rojo, verde, azul);
  const minimo = Math.min(rojo, verde, azul);
  const delta = maximo - minimo;
  const luminancia = (maximo + minimo) / 2;
  const saturacion = delta === 0 ? 0 : delta / (1 - Math.abs(2 * luminancia - 1));
  let tono = 0;
  if (delta !== 0) {
    if (maximo === rojo) tono = ((verde - azul) / delta) % 6;
    else if (maximo === verde) tono = (azul - rojo) / delta + 2;
    else tono = (rojo - verde) / delta + 4;
    tono = (tono * 60 + 360) % 360;
  }
  return { tono, saturacion, luminancia };
}

function convertirHslAHexadecimal(tono, saturacion, luminancia) {
  const h = ((tono % 360) + 360) % 360 / 60;
  const c = (1 - Math.abs(2 * luminancia - 1)) * saturacion;
  const x = c * (1 - Math.abs((h % 2) - 1));
  const m = luminancia - c / 2;
  const sectores = [
    [c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x],
  ];
  const canales = sectores[Math.floor(h)].map((canal) => Math.round((canal + m) * 255));
  return `#${canales.map((canal) => canal.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
}

function obtenerLuminosidades(luminancia) {
  if (luminancia < 0.05) {
    return Array.from({ length: 9 }, (_, indice) => luminancia + (0.95 - luminancia) * indice / 8);
  }
  if (luminancia > 0.95) {
    return Array.from({ length: 9 }, (_, indice) => luminancia - (luminancia - 0.05) * (8 - indice) / 8);
  }
  const oscuro = Math.max(0, luminancia - 0.45);
  const claro = Math.min(1, luminancia + 0.45);
  return Array.from({ length: 9 }, (_, indice) => indice <= 4
    ? oscuro + (luminancia - oscuro) * indice / 4
    : luminancia + (claro - luminancia) * (indice - 4) / 4);
}

export function generarEscalaTonos(colorBase) {
  const hsl = convertirRgbAHsl(convertirHexadecimalARgb(colorBase));
  return obtenerLuminosidades(hsl.luminancia)
    .map((luminancia) => convertirHslAHexadecimal(hsl.tono, hsl.saturacion, luminancia));
}