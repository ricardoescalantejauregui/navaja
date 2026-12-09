// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';

function convertirHexadecimalRgb(color) {
  if (typeof color !== 'string') throw new ErrorHerramienta('SOMBRA_COLOR');
  let hexadecimal = color.trim().replace(/^#/u, '');
  if (!/^(?:[\da-f]{3}|[\da-f]{6})$/iu.test(hexadecimal)) throw new ErrorHerramienta('SOMBRA_COLOR');
  if (hexadecimal.length === 3) hexadecimal = Array.from(hexadecimal, (digito) => `${digito}${digito}`).join('');
  return [0, 2, 4].map((indice) => Number.parseInt(hexadecimal.slice(indice, indice + 2), 16));
}

function formatearDecimal(valor) {
  return String(Number(valor.toFixed(2)));
}

export function generarSombra(configuracion) {
  const { desplazamientoX, desplazamientoY, desenfoque, expansion, color, opacidad, inset } = configuracion;
  const dimensiones = [desplazamientoX, desplazamientoY, desenfoque, expansion];
  if (dimensiones.some((valor) => !Number.isInteger(valor))
    || desplazamientoX < -100 || desplazamientoX > 100
    || desplazamientoY < -100 || desplazamientoY > 100
    || desenfoque < 0 || desenfoque > 100
    || expansion < -50 || expansion > 50
    || !Number.isInteger(opacidad) || opacidad < 0 || opacidad > 100
    || typeof inset !== 'boolean') {
    throw new ErrorHerramienta('SOMBRA_DIMENSIONES');
  }
  const [rojo, verde, azul] = convertirHexadecimalRgb(color);
  const transparencia = formatearDecimal(opacidad / 100);
  const interior = inset ? 'inset ' : '';
  return `box-shadow: ${interior}${desplazamientoX}px ${desplazamientoY}px ${desenfoque}px ${expansion}px rgba(${rojo}, ${verde}, ${azul}, ${transparencia});`;
}