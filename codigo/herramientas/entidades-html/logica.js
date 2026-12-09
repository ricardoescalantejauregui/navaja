// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';

const ENTIDADES_POR_CARACTER = new Map([
  ['&', '&amp;'],
  ['<', '&lt;'],
  ['>', '&gt;'],
  ['"', '&quot;'],
  ["'", '&#39;'],
]);

const CARACTERES_POR_ENTIDAD = new Map([
  ['amp', '&'],
  ['lt', '<'],
  ['gt', '>'],
  ['quot', '"'],
  ['apos', "'"],
]);

const ALCANCES = new Set(['basico', 'no-ascii']);
const PATRON_ENTIDAD = /&(?:#[xX]?[0-9A-Za-z]+|[A-Za-z][A-Za-z0-9]+);/g;

function lanzarEntidadInvalida(entidad) {
  throw new ErrorHerramienta('ENTIDAD_INVALIDA', { entidad });
}

function decodificarReferencia(entidad) {
  const contenido = entidad.slice(1, -1);
  if (!contenido.startsWith('#')) {
    const caracter = CARACTERES_POR_ENTIDAD.get(contenido);
    if (caracter === undefined) lanzarEntidadInvalida(entidad);
    return caracter;
  }

  const hexadecimal = contenido[1]?.toLowerCase() === 'x';
  const digitos = contenido.slice(hexadecimal ? 2 : 1);
  const patron = hexadecimal ? /^[0-9a-f]+$/i : /^\d+$/;
  if (!patron.test(digitos)) lanzarEntidadInvalida(entidad);

  const puntoCodigo = Number.parseInt(digitos, hexadecimal ? 16 : 10);
  if (puntoCodigo > 0x10ffff || (puntoCodigo >= 0xd800 && puntoCodigo <= 0xdfff)) {
    lanzarEntidadInvalida(entidad);
  }
  return String.fromCodePoint(puntoCodigo);
}

export function codificarEntidades(texto, alcance = 'basico') {
  if (!ALCANCES.has(alcance)) throw new ErrorHerramienta('ALCANCE_NO_ADMITIDO', { alcance });

  let resultado = '';
  for (const caracter of texto) {
    const entidad = ENTIDADES_POR_CARACTER.get(caracter);
    if (entidad !== undefined) resultado += entidad;
    else if (alcance === 'no-ascii' && caracter.codePointAt(0) > 0x7f) resultado += `&#${caracter.codePointAt(0)};`;
    else resultado += caracter;
  }
  return resultado;
}

export function decodificarEntidades(texto) {
  return texto.replace(PATRON_ENTIDAD, (entidad) => decodificarReferencia(entidad));
}