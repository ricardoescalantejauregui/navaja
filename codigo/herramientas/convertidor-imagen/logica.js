// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';

const FORMATOS = {
  png: { mime: 'image/png', extension: 'png' },
  jpeg: { mime: 'image/jpeg', extension: 'jpg' },
  webp: { mime: 'image/webp', extension: 'webp' },
};

export function validarOpcionesImagen(formato, calidad) {
  const especificacion = FORMATOS[formato];
  if (!especificacion) throw new ErrorHerramienta('IMAGEN_OPCIONES');
  if (formato !== 'png' && (typeof calidad !== 'number' || !Number.isFinite(calidad) || calidad < 0.1 || calidad > 1)) {
    throw new ErrorHerramienta('IMAGEN_OPCIONES');
  }
  return {
    ...especificacion,
    calidad: formato === 'png' ? 1 : calidad,
  };
}