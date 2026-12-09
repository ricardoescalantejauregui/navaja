// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';

const DIRECCIONES = new Set(['row', 'row-reverse', 'column', 'column-reverse']);
const JUSTIFICACIONES = new Set(['flex-start', 'center', 'flex-end', 'space-between', 'space-around', 'space-evenly']);
const ALINEACIONES = new Set(['stretch', 'flex-start', 'center', 'flex-end', 'baseline']);
const ENVOLTURAS = new Set(['nowrap', 'wrap', 'wrap-reverse']);
const SEPARACIONES = new Set([0, 0.5, 1, 1.5, 2]);
const CANTIDADES = new Set([3, 5, 8]);

function validarConfiguracion({ direccion, justificacion, alineacion, envoltura, separacion, cantidadElementos }) {
  if (!DIRECCIONES.has(direccion)
    || !JUSTIFICACIONES.has(justificacion)
    || !ALINEACIONES.has(alineacion)
    || !ENVOLTURAS.has(envoltura)
    || !CANTIDADES.has(cantidadElementos)) {
    throw new ErrorHerramienta('FLEXBOX_CONFIGURACION');
  }
  if (!SEPARACIONES.has(separacion)) throw new ErrorHerramienta('FLEXBOX_SEPARACION');
}

export function generarCssFlexbox(configuracion) {
  validarConfiguracion(configuracion);
  const { direccion, justificacion, alineacion, envoltura, separacion } = configuracion;
  return [
    '.contenedor {',
    '  display: flex;',
    `  flex-direction: ${direccion};`,
    `  justify-content: ${justificacion};`,
    `  align-items: ${alineacion};`,
    `  flex-wrap: ${envoltura};`,
    `  gap: ${String(separacion).replace(/\.0$/u, '')}rem;`,
    '}',
  ].join('\n');
}