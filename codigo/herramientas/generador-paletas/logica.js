// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';

const ARMONIAS_ADMITIDAS = new Set(['complementaria', 'analoga', 'triadica', 'tetradica', 'monocromatica']);

function parsearHexadecimal(color) {
  if (typeof color !== 'string') throw new ErrorHerramienta('COLOR_INVALIDO');
  let hexadecimal = color.trim().replace(/^#/u, '');
  if (!/^(?:[\da-f]{3}|[\da-f]{6})$/iu.test(hexadecimal)) throw new ErrorHerramienta('COLOR_INVALIDO');
  if (hexadecimal.length === 3) hexadecimal = Array.from(hexadecimal, (digito) => `${digito}${digito}`).join('');
  return [0, 2, 4].map((indice) => Number.parseInt(hexadecimal.slice(indice, indice + 2), 16));
}

function convertirRgbAHsl([rojo, verde, azul]) {
  const [r, g, b] = [rojo, verde, azul].map((canal) => canal / 255);
  const maximo = Math.max(r, g, b);
  const minimo = Math.min(r, g, b);
  const diferencia = maximo - minimo;
  const luminancia = (maximo + minimo) / 2;
  const saturacion = diferencia === 0 ? 0 : diferencia / (1 - Math.abs(2 * luminancia - 1));
  let tono = 0;
  if (diferencia !== 0) {
    if (maximo === r) tono = ((g - b) / diferencia) % 6;
    else if (maximo === g) tono = (b - r) / diferencia + 2;
    else tono = (r - g) / diferencia + 4;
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

function obtenerColoresHsl(colorBase, armonia) {
  const { tono, saturacion, luminancia } = convertirRgbAHsl(parsearHexadecimal(colorBase));
  if (armonia === 'complementaria') return [tono, tono + 180].map((valor) => convertirHslAHexadecimal(valor, saturacion, luminancia));
  if (armonia === 'analoga') return [-30, -15, 0, 15, 30].map((paso) => convertirHslAHexadecimal(tono + paso, saturacion, luminancia));
  if (armonia === 'triadica') return [tono, tono + 120, tono + 240].map((valor) => convertirHslAHexadecimal(valor, saturacion, luminancia));
  if (armonia === 'tetradica') return [tono, tono + 90, tono + 180, tono + 270].map((valor) => convertirHslAHexadecimal(valor, saturacion, luminancia));
  return [0.2, 0.35, luminancia, 0.65, 0.8].map((valor) => convertirHslAHexadecimal(tono, saturacion, valor));
}

export function generarPaleta(colorBase, armonia) {
  if (!ARMONIAS_ADMITIDAS.has(armonia)) throw new ErrorHerramienta('ARMONIA_NO_ADMITIDA', { armonia });
  return obtenerColoresHsl(colorBase, armonia);
}