// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';

function redondear(valor, decimales = 4) {
  return Number(valor.toFixed(decimales));
}

function convertirLineal(canal) {
  const valor = canal / 255;
  return valor <= 0.04045 ? valor / 12.92 : ((valor + 0.055) / 1.055) ** 2.4;
}

function calcularTono(rojo, verde, azul, delta, maximo) {
  if (delta === 0) return 0;
  let tono;
  if (maximo === rojo) tono = ((verde - azul) / delta) % 6;
  else if (maximo === verde) tono = (azul - rojo) / delta + 2;
  else tono = (rojo - verde) / delta + 4;
  return redondear((tono * 60 + 360) % 360, 2);
}

function convertirAOklch(rojo, verde, azul) {
  const r = convertirLineal(rojo);
  const g = convertirLineal(verde);
  const b = convertirLineal(azul);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const luminancia = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const coordenadaB = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const croma = Math.sqrt(a ** 2 + coordenadaB ** 2);
  const tono = croma === 0 ? 0 : (Math.atan2(coordenadaB, a) * 180 / Math.PI + 360) % 360;
  return { luminancia: redondear(luminancia, 6), croma: redondear(croma, 6), tono: redondear(tono, 2) };
}

function convertirACmyk(rojo, verde, azul) {
  const r = rojo / 255;
  const g = verde / 255;
  const b = azul / 255;
  const negro = 1 - Math.max(r, g, b);
  if (negro === 1) return { cian: 0, magenta: 0, amarillo: 0, negro: 1, aproximado: true };
  return {
    cian: redondear((1 - r - negro) / (1 - negro)),
    magenta: redondear((1 - g - negro) / (1 - negro)),
    amarillo: redondear((1 - b - negro) / (1 - negro)),
    negro: redondear(negro),
    aproximado: true,
  };
}

export function convertirDesdeRgb(rojo, verde, azul, alfa = 1) {
  const canales = [rojo, verde, azul];
  if (canales.some((canal) => !Number.isInteger(canal) || canal < 0 || canal > 255)
    || typeof alfa !== 'number' || !Number.isFinite(alfa) || alfa < 0 || alfa > 1) {
    throw new ErrorHerramienta('COLOR_COMPONENTE_INVALIDO');
  }

  const r = rojo / 255;
  const g = verde / 255;
  const b = azul / 255;
  const maximo = Math.max(r, g, b);
  const minimo = Math.min(r, g, b);
  const delta = maximo - minimo;
  const luminancia = (maximo + minimo) / 2;
  const saturacion = delta === 0 ? 0 : delta / (1 - Math.abs(2 * luminancia - 1));
  const tono = calcularTono(r, g, b, delta, maximo);
  const hexadecimal = [rojo, verde, azul, ...(alfa < 1 ? [Math.round(alfa * 255)] : [])]
    .map((canal) => canal.toString(16).padStart(2, '0').toUpperCase())
    .join('');

  return {
    hexadecimal: `#${hexadecimal}`,
    rgb: { rojo, verde, azul, alfa: redondear(alfa) },
    hsl: { tono, saturacion: redondear(saturacion), luminancia: redondear(luminancia) },
    hwb: { tono, blanco: redondear(minimo), negro: redondear(1 - maximo) },
    oklch: convertirAOklch(rojo, verde, azul),
    cmyk: convertirACmyk(rojo, verde, azul),
  };
}