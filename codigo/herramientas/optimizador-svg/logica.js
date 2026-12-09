// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';
import { formatearXml } from '../formateador-xml/logica.js';

const ELEMENTOS_ACTIVOS = new Set(['animate', 'animatemotion', 'animatetransform', 'embed', 'foreignobject', 'iframe', 'object', 'script', 'set']);
const REFERENCIAS_EXTERNAS = /url\s*\(\s*(['"]?)(?!#)/iu;

function esAtributoSeguro(atributo) {
  const nombre = atributo.nombre.toLowerCase();
  const valor = atributo.valor.trim();
  if (/^on[a-z]/iu.test(nombre) || nombre === 'src' || nombre === 'srcset') return false;
  if (/^(?:xlink:)?href$/u.test(nombre) && !valor.startsWith('#')) return false;
  if (/@import\b|expression\s*\(/iu.test(valor) || REFERENCIAS_EXTERNAS.test(valor)) return false;
  return true;
}

function limpiarNodo(nodo, conteo) {
  if (nodo.tipo === 'documento') {
    const hijos = nodo.hijos.map((hijo) => limpiarNodo(hijo, conteo)).filter(Boolean);
    return { ...nodo, hijos };
  }
  if (nodo.tipo === 'comentario') {
    conteo.nodosEliminados += 1;
    return null;
  }
  if (nodo.tipo !== 'elemento') return nodo;

  const nombreLocal = nodo.nombre.split(':').at(-1).toLowerCase();
  const estilo = nodo.hijos.filter((hijo) => hijo.tipo === 'texto' || hijo.tipo === 'cdata').map((hijo) => hijo.valor).join(' ');
  if (ELEMENTOS_ACTIVOS.has(nombreLocal)
    || (nombreLocal === 'style' && (/@import\b|expression\s*\(/iu.test(estilo) || REFERENCIAS_EXTERNAS.test(estilo)))) {
    conteo.nodosEliminados += 1;
    return null;
  }
  const atributos = nodo.atributos.filter((atributo) => {
    const seguro = esAtributoSeguro(atributo);
    if (!seguro) conteo.atributosEliminados += 1;
    return seguro;
  });
  const hijos = nodo.hijos.map((hijo) => limpiarNodo(hijo, conteo)).filter(Boolean);
  return { ...nodo, atributos, hijos };
}

export function optimizarSvg(arbol) {
  if (arbol?.tipo !== 'documento') throw new ErrorHerramienta('SVG_RAIZ_NO_ADMITIDA');
  const raiz = arbol.hijos.find((nodo) => nodo.tipo === 'elemento');
  if (!raiz || raiz.nombre.split(':').at(-1).toLowerCase() !== 'svg') {
    throw new ErrorHerramienta('SVG_RAIZ_NO_ADMITIDA');
  }
  const conteo = { nodosEliminados: 0, atributosEliminados: 0 };
  const documentoLimpio = limpiarNodo(arbol, conteo);
  return { svg: formatearXml(documentoLimpio, 'minificar'), ...conteo };
}