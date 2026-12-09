// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';

const UNIDADES_ADMITIDAS = new Set(['px', 'rem']);

function formatearNumero(valor) {
  return String(Number(valor.toFixed(2)));
}

export function generarGridCss(columnas, filas, separacion, unidad) {
  if (!Number.isInteger(columnas) || columnas < 1 || columnas > 12
    || !Number.isInteger(filas) || filas < 1 || filas > 12) {
    throw new ErrorHerramienta('GRID_DIMENSIONES');
  }
  if (typeof separacion !== 'number' || !Number.isFinite(separacion) || separacion < 0 || separacion > 20) {
    throw new ErrorHerramienta('GRID_SEPARACION');
  }
  if (!UNIDADES_ADMITIDAS.has(unidad)) throw new ErrorHerramienta('GRID_UNIDAD', { unidad });

  return [
    '.rejilla {',
    '  display: grid;',
    `  grid-template-columns: repeat(${columnas}, minmax(0, 1fr));`,
    `  grid-template-rows: repeat(${filas}, minmax(0, 1fr));`,
    `  gap: ${formatearNumero(separacion)}${unidad};`,
    '}',
  ].join('\n');
}