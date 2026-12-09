// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';

export function calcularReduccion(bytesAntes, bytesDespues) {
  if (!Number.isInteger(bytesAntes) || !Number.isInteger(bytesDespues) || bytesAntes < 0 || bytesDespues < 0) {
    throw new ErrorHerramienta('IMAGEN_TAMANOS_INVALIDOS');
  }
  const reduccionPorcentaje = bytesAntes === 0
    ? 0
    : Number((((bytesAntes - bytesDespues) / bytesAntes) * 100).toFixed(2));
  return { bytesAntes, bytesDespues, reduccionPorcentaje };
}