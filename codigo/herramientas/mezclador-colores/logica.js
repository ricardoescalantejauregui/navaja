// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';

const MODELOS_ADMITIDOS = new Set(['rgb', 'hsl']);

function parsearHexadecimal(color) {
  if (typeof color !== 'string') throw new ErrorHerramienta('COLOR_INVALIDO');
  let hexadecimal = color.trim().replace(/^#/u, '');
  if (!/^(?:[\da-f]{3}|[\da-f]{6})$/iu.test(hexadecimal)) throw new ErrorHerramienta('COLOR_INVALIDO');
  if (hexadecimal.length === 3) hexadecimal = Array.from(hexadecimal, (digito) => `${digito}${digito}`).join('');
  return {
    hexadecimal: `#${hexadecimal.toUpperCase()}`,
    canales: [0, 2, 4].map((indice) => Number.parseInt(hexadecimal.slice(indice, indice + 2), 16)),
  };
}

function convertirRgbAHsl(canales) {
  const [rojo, verde, azul] = canales.map((canal) => canal / 255);
  const maximo = Math.max(rojo, verde, azul);
  const minimo = Math.min(rojo, verde, azul);
  const diferencia = maximo - minimo;
  const luminancia = (maximo + minimo) / 2;
  const saturacion = diferencia === 0 ? 0 : diferencia / (1 - Math.abs(2 * luminancia - 1));
  let tono = 0;
  if (diferencia !== 0) {
    if (maximo === rojo) tono = ((verde - azul) / diferencia) % 6;
    else if (maximo === verde) tono = (azul - rojo) / diferencia + 2;
    else tono = (rojo - verde) / diferencia + 4;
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

export function mezclarColores(colorA, colorB, proporcion, modelo = 'rgb') {
  if (!Number.isInteger(proporcion) || proporcion < 0 || proporcion > 100) {
    throw new ErrorHerramienta('PROPORCION_INVALIDA');
  }
  if (!MODELOS_ADMITIDOS.has(modelo)) throw new ErrorHerramienta('MODELO_NO_ADMITIDO', { modelo });
  const primero = parsearHexadecimal(colorA);
  const segundo = parsearHexadecimal(colorB);
  if (proporcion === 100) return primero.hexadecimal;
  if (proporcion === 0) return segundo.hexadecimal;

  const pesoPrimero = proporcion / 100;
  if (modelo === 'rgb') {
    const canales = primero.canales.map((canal, indice) =>
      Math.round(canal * pesoPrimero + segundo.canales[indice] * (1 - pesoPrimero)),
    );
    return `#${canales.map((canal) => canal.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
  }

  const hslPrimero = convertirRgbAHsl(primero.canales);
  const hslSegundo = convertirRgbAHsl(segundo.canales);
  const distanciaTono = ((hslSegundo.tono - hslPrimero.tono + 540) % 360) - 180;
  const tono = hslPrimero.tono + distanciaTono * (1 - pesoPrimero);
  const saturacion = hslPrimero.saturacion * pesoPrimero + hslSegundo.saturacion * (1 - pesoPrimero);
  const luminancia = hslPrimero.luminancia * pesoPrimero + hslSegundo.luminancia * (1 - pesoPrimero);
  return convertirHslAHexadecimal(tono, saturacion, luminancia);
}