// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';

export function normalizarColorHexadecimal(color) {
  if (typeof color !== 'string') throw new ErrorHerramienta('COLOR_INVALIDO');
  const hexadecimal = color.trim().replace(/^#/u, '');
  if (!/^(?:[\da-f]{3}|[\da-f]{4}|[\da-f]{6}|[\da-f]{8})$/iu.test(hexadecimal)) {
    throw new ErrorHerramienta('COLOR_INVALIDO');
  }
  const expandido = hexadecimal.length <= 4
    ? Array.from(hexadecimal, (digito) => `${digito}${digito}`).join('')
    : hexadecimal;
  return `#${expandido.toUpperCase()}`;
}