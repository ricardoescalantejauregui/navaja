// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';

function avanzarIndice(texto, indice, unicode) {
  if (!unicode) return indice + 1;
  const codigo = texto.codePointAt(indice);
  return indice + (codigo > 0xffff ? 2 : 1);
}

function compilarRegex(patron, banderas) {
  try {
    return new RegExp(patron, banderas);
  } catch (fallo) {
    throw new ErrorHerramienta('REGEX_INVALIDA', { detalle: fallo.message });
  }
}

export function probarRegex(patron, banderas, texto, reemplazo = '') {
  if (typeof patron !== 'string') throw new ErrorHerramienta('REGEX_PATRON_REQUERIDO');
  const expresion = compilarRegex(patron, banderas);
  const coincidencias = [];
  let resultado;

  while ((resultado = expresion.exec(texto)) !== null) {
    coincidencias.push({
      valor: resultado[0],
      inicio: resultado.index,
      fin: resultado.index + resultado[0].length,
      grupos: resultado.slice(1),
      gruposNombrados: { ...(resultado.groups ?? {}) },
    });
    if (!expresion.global) break;
    if (resultado[0] === '') {
      if (resultado.index >= texto.length) break;
      expresion.lastIndex = avanzarIndice(texto, expresion.lastIndex, expresion.unicode || expresion.unicodeSets);
    }
  }

  const reemplazoCalculado = texto.replace(compilarRegex(patron, banderas), reemplazo);
  return { texto, coincidencias, reemplazo: reemplazoCalculado };
}