// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';

const TIPOS_ADMITIDOS = new Set(['cuadricula', 'puntos', 'tablero', 'rayas']);

function normalizarColor(color) {
  if (typeof color !== 'string') throw new ErrorHerramienta('PATRON_COLOR');
  let hexadecimal = color.trim().replace(/^#/u, '');
  if (!/^(?:[\da-f]{3}|[\da-f]{6})$/iu.test(hexadecimal)) throw new ErrorHerramienta('PATRON_COLOR');
  if (hexadecimal.length === 3) hexadecimal = Array.from(hexadecimal, (digito) => `${digito}${digito}`).join('');
  return `#${hexadecimal.toUpperCase()}`;
}

export function generarPatronCss(tipo, colorFondo, colorAcento, tamano) {
  if (!TIPOS_ADMITIDOS.has(tipo)) throw new ErrorHerramienta('PATRON_TIPO', { tipo });
  if (!Number.isInteger(tamano) || tamano < 2 || tamano > 100) throw new ErrorHerramienta('PATRON_TAMANO');
  const fondo = normalizarColor(colorFondo);
  const acento = normalizarColor(colorAcento);

  if (tipo === 'cuadricula') {
    return `background-color: ${fondo};\nbackground-image: linear-gradient(${acento} 1px, transparent 1px), linear-gradient(90deg, ${acento} 1px, transparent 1px);\nbackground-size: ${tamano}px ${tamano}px;`;
  }
  if (tipo === 'puntos') {
    return `background-color: ${fondo};\nbackground-image: radial-gradient(${acento} 1px, transparent 1px);\nbackground-size: ${tamano}px ${tamano}px;`;
  }
  if (tipo === 'tablero') {
    return `background-color: ${fondo};\nbackground-image: conic-gradient(${acento} 25%, ${fondo} 0 50%, ${acento} 0 75%, ${fondo} 0);\nbackground-size: ${tamano * 2}px ${tamano * 2}px;`;
  }
  const mitad = tamano / 2;
  return `background-color: ${fondo};\nbackground-image: repeating-linear-gradient(45deg, ${fondo} 0 ${mitad}px, ${acento} ${mitad}px ${tamano}px);`;
}