// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';

export function validarTextoMuestra(texto) {
  if (typeof texto !== 'string' || texto.trim() === '' || texto.length > 5000) {
    throw new ErrorHerramienta('FUENTE_MUESTRA_INVALIDA');
  }
  return texto;
}