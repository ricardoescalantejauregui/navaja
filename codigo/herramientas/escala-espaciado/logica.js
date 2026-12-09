// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';

const PASOS = [
  { nombre: 'micro', factor: 0.25 },
  { nombre: 'muy-pequeno', factor: 0.5 },
  { nombre: 'base', factor: 1 },
  { nombre: 'medio', factor: 1.5 },
  { nombre: 'grande', factor: 2 },
  { nombre: 'muy-grande', factor: 3 },
  { nombre: 'amplio', factor: 4 },
  { nombre: 'extra-amplio', factor: 6 },
  { nombre: 'maximo', factor: 8 },
];

function redondear(valor, decimales) {
  return Number(valor.toFixed(decimales));
}

export function generarEscalaEspaciado(base) {
  if (typeof base !== 'number' || !Number.isFinite(base) || base < 1 || base > 32) {
    throw new ErrorHerramienta('ESPACIADO_BASE_INVALIDA');
  }
  return PASOS.map(({ nombre, factor }) => {
    const pixeles = redondear(base * factor, 2);
    return { nombre, factor, pixeles, rem: redondear(pixeles / 10, 3) };
  });
}