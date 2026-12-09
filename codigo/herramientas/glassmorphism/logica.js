// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';

function convertirColorRgb(color) {
  if (typeof color !== 'string') throw new ErrorHerramienta('GLASS_COLOR');
  let hexadecimal = color.trim().replace(/^#/u, '');
  if (!/^(?:[\da-f]{3}|[\da-f]{6})$/iu.test(hexadecimal)) throw new ErrorHerramienta('GLASS_COLOR');
  if (hexadecimal.length === 3) hexadecimal = Array.from(hexadecimal, (digito) => `${digito}${digito}`).join('');
  return [0, 2, 4].map((indice) => Number.parseInt(hexadecimal.slice(indice, indice + 2), 16));
}

function validarPorcentaje(valor) {
  return Number.isInteger(valor) && valor >= 0 && valor <= 100;
}

export function generarGlassmorphism(color, opacidad, desenfoque, opacidadBorde) {
  if (!validarPorcentaje(opacidad) || !Number.isInteger(desenfoque) || desenfoque < 0 || desenfoque > 40 || !validarPorcentaje(opacidadBorde)) {
    throw new ErrorHerramienta('GLASS_PARAMETROS');
  }
  const [rojo, verde, azul] = convertirColorRgb(color);
  const alphaFondo = String(Number((opacidad / 100).toFixed(2)));
  const alphaBorde = String(Number((opacidadBorde / 100).toFixed(2)));
  return [
    `background-color: rgba(${rojo}, ${verde}, ${azul}, ${alphaFondo});`,
    `backdrop-filter: blur(${desenfoque}px);`,
    `-webkit-backdrop-filter: blur(${desenfoque}px);`,
    `border: 1px solid rgba(${rojo}, ${verde}, ${azul}, ${alphaBorde});`,
  ].join('\n');
}