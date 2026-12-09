// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';

const RATIOS_ADMITIDOS = new Set([1.125, 1.2, 1.25, 1.333, 1.5, 1.618]);
const PASOS = [
  { nombre: 'pequeno', potencia: -1 },
  { nombre: 'cuerpo', potencia: 0 },
  { nombre: 'h6', potencia: 1 },
  { nombre: 'h5', potencia: 2 },
  { nombre: 'h4', potencia: 3 },
  { nombre: 'h3', potencia: 4 },
  { nombre: 'h2', potencia: 5 },
  { nombre: 'h1', potencia: 6 },
];

export function generarEscalaTipografica(base, ratio) {
  if (!Number.isInteger(base) || base < 8 || base > 32) throw new ErrorHerramienta('BASE_INVALIDA');
  if (!RATIOS_ADMITIDOS.has(ratio)) throw new ErrorHerramienta('RATIO_NO_ADMITIDO', { ratio });
  return PASOS.map(({ nombre, potencia }) => {
    const pixeles = Number((base * ratio ** potencia).toFixed(2));
    return { nombre, pixeles, rem: Number((pixeles / 10).toFixed(3)) };
  });
}