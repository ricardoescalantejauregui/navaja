// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';

export function extraerTextoQr(resultados) {
  if (!Array.isArray(resultados)) throw new ErrorHerramienta('QR_LECTOR_ERROR');
  const valores = resultados
    .map(({ rawValue }) => rawValue)
    .filter((valor) => typeof valor === 'string' && valor !== '');
  if (valores.length === 0) throw new ErrorHerramienta('QR_NO_DETECTADO');
  return valores.join('\n');
}