// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';
import { normalizarColorHexadecimal } from './logica.js';

export async function leerColorDePantalla(EyeDropperApi = globalThis.EyeDropper) {
  if (typeof EyeDropperApi !== 'function') throw new ErrorHerramienta('CUENTAGOTAS_NO_DISPONIBLE');
  try {
    const resultado = await new EyeDropperApi().open();
    return normalizarColorHexadecimal(resultado.sRGBHex);
  } catch (fallo) {
    if (fallo instanceof ErrorHerramienta) throw fallo;
    if (fallo?.name === 'AbortError') throw new ErrorHerramienta('CUENTAGOTAS_CANCELADO');
    throw new ErrorHerramienta('CUENTAGOTAS_ERROR');
  }
}