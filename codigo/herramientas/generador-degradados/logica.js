// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';

const TIPOS_ADMITIDOS = new Set(['lineal', 'radial']);
const DIRECCIONES_ADMITIDAS = new Set(['0deg', '45deg', '90deg', '135deg', '180deg', '225deg', '270deg', '315deg']);

function normalizarHexadecimal(color) {
  if (typeof color !== 'string') throw new ErrorHerramienta('COLOR_INVALIDO');
  let hexadecimal = color.trim().replace(/^#/u, '');
  if (!/^(?:[\da-f]{3}|[\da-f]{6})$/iu.test(hexadecimal)) throw new ErrorHerramienta('COLOR_INVALIDO');
  if (hexadecimal.length === 3) hexadecimal = Array.from(hexadecimal, (digito) => `${digito}${digito}`).join('');
  return `#${hexadecimal.toUpperCase()}`;
}

export function crearDegradado(colorInicio, colorFin, tipo = 'lineal', direccion = '90deg') {
  if (!TIPOS_ADMITIDOS.has(tipo)) throw new ErrorHerramienta('DEGRADADO_TIPO', { tipo });
  if (tipo === 'lineal' && !DIRECCIONES_ADMITIDAS.has(direccion)) {
    throw new ErrorHerramienta('DEGRADADO_DIRECCION', { direccion });
  }
  const inicio = normalizarHexadecimal(colorInicio);
  const fin = normalizarHexadecimal(colorFin);
  return tipo === 'lineal'
    ? `linear-gradient(${direccion}, ${inicio} 0%, ${fin} 100%)`
    : `radial-gradient(circle, ${inicio} 0%, ${fin} 100%)`;
}