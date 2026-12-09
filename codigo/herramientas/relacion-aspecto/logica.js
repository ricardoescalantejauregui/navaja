// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';

function maximoComunDivisor(primero, segundo) {
  let a = primero;
  let b = segundo;
  while (b !== 0) [a, b] = [b, a % b];
  return a;
}

export function calcularRelacionAspecto(ancho, alto) {
  if (!Number.isInteger(ancho) || !Number.isInteger(alto)
    || ancho < 1 || alto < 1 || ancho > 100000 || alto > 100000) {
    throw new ErrorHerramienta('DIMENSIONES_INVALIDAS');
  }
  const divisor = maximoComunDivisor(ancho, alto);
  return {
    proporcion: `${ancho / divisor}:${alto / divisor}`,
    factor: Number((ancho / alto).toFixed(4)),
  };
}