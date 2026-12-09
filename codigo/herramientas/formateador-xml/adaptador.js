// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';

function convertirNodo(nodo) {
  if (nodo.nodeType === Node.ELEMENT_NODE) {
    return {
      tipo: 'elemento',
      nombre: nodo.nodeName,
      atributos: Array.from(nodo.attributes, ({ name, value }) => ({ nombre: name, valor: value })),
      hijos: Array.from(nodo.childNodes, convertirNodo).filter(Boolean),
    };
  }
  if (nodo.nodeType === Node.TEXT_NODE) return { tipo: 'texto', valor: nodo.nodeValue };
  if (nodo.nodeType === Node.CDATA_SECTION_NODE) return { tipo: 'cdata', valor: nodo.nodeValue };
  if (nodo.nodeType === Node.COMMENT_NODE) return { tipo: 'comentario', valor: nodo.nodeValue };
  if (nodo.nodeType === Node.PROCESSING_INSTRUCTION_NODE) {
    return { tipo: 'instruccion', nombre: nodo.target, valor: nodo.data };
  }
  return null;
}

export function analizarXml(texto) {
  if (/<!DOCTYPE\b/i.test(texto)) throw new ErrorHerramienta('XML_DOCTYPE_NO_ADMITIDO');

  const documento = new DOMParser().parseFromString(texto, 'application/xml');
  const fallo = documento.getElementsByTagName('parsererror')[0];
  if (fallo) {
    const detalle = fallo.textContent.replace(/\s+/g, ' ').trim() || 'El documento no está bien formado.';
    throw new ErrorHerramienta('XML_INVALIDO', { detalle });
  }
  if (!documento.documentElement) {
    throw new ErrorHerramienta('XML_INVALIDO', { detalle: 'El documento no contiene un elemento raíz.' });
  }

  const declaracion = texto.match(/^\uFEFF?\s*(<\?xml\s+[^?]*\?>)/i)?.[1] ?? '';
  const hijos = Array.from(documento.childNodes, convertirNodo).filter(Boolean);
  return { tipo: 'documento', declaracion, hijos };
}