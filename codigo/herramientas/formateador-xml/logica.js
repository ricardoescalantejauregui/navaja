// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';

const ACCIONES_ADMITIDAS = new Set(['formatear', 'minificar']);

function escaparTexto(valor) {
  return valor.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

function escaparAtributo(valor) {
  return escaparTexto(valor).replaceAll('"', '&quot;');
}

function serializarNodo(nodo, nivel, accion, preservarPadre = false) {
  if (nodo.tipo === 'documento') {
    const nodos = nodo.hijos.map((hijo) => serializarNodo(hijo, 0, accion));
    const separador = accion === 'formatear' ? '\n' : '';
    const cuerpo = nodos.join(separador);
    return nodo.declaracion ? `${nodo.declaracion}${cuerpo ? `${separador}${cuerpo}` : ''}` : cuerpo;
  }
  if (nodo.tipo === 'texto') return escaparTexto(nodo.valor);
  if (nodo.tipo === 'cdata') return `<![CDATA[${nodo.valor}]]>`;
  if (nodo.tipo === 'comentario') return `<!--${nodo.valor}-->`;
  if (nodo.tipo === 'instruccion') return `<?${nodo.nombre}${nodo.valor ? ` ${nodo.valor}` : ''}?>`;
  if (nodo.tipo !== 'elemento') throw new ErrorHerramienta('XML_NODO_NO_ADMITIDO', { tipo: nodo.tipo });

  const atributos = nodo.atributos.map(({ nombre, valor }) => ` ${nombre}="${escaparAtributo(valor)}"`).join('');
  const apertura = `<${nodo.nombre}${atributos}`;
  if (nodo.hijos.length === 0) return `${apertura}/>`;

  const espacio = nodo.atributos.find(({ nombre }) => nombre === 'xml:space')?.valor;
  const preservar = espacio === 'preserve' || (espacio !== 'default' && preservarPadre);
  const tieneTexto = nodo.hijos.some((hijo) => hijo.tipo === 'texto' && /\S/u.test(hijo.valor));
  const tieneNodosEstructurales = nodo.hijos.some((hijo) => hijo.tipo !== 'texto');
  const aperturaCompleta = `${apertura}>`;

  if (accion === 'minificar') {
    const hijos = !preservar && !tieneTexto && tieneNodosEstructurales
      ? nodo.hijos.filter((hijo) => hijo.tipo !== 'texto' || /\S/u.test(hijo.valor))
      : nodo.hijos;
    const contenido = hijos.map((hijo) => serializarNodo(hijo, nivel + 1, accion, preservar)).join('');
    return `${aperturaCompleta}${contenido}</${nodo.nombre}>`;
  }
  if (preservar || tieneTexto || !tieneNodosEstructurales) {
    const contenido = nodo.hijos.map((hijo) => serializarNodo(hijo, nivel + 1, accion, preservar)).join('');
    return `${aperturaCompleta}${contenido}</${nodo.nombre}>`;
  }

  const hijos = nodo.hijos.filter((hijo) => hijo.tipo !== 'texto' || /\S/u.test(hijo.valor));
  if (hijos.length === 0) return `${apertura}/>`;
  const sangria = '  '.repeat(nivel);
  const hijosFormateados = hijos
    .map((hijo) => `${'  '.repeat(nivel + 1)}${serializarNodo(hijo, nivel + 1, accion, preservar)}`)
    .join('\n');
  return `${aperturaCompleta}\n${hijosFormateados}\n${sangria}</${nodo.nombre}>`;
}

export function formatearXml(arbol, accion = 'formatear') {
  if (!ACCIONES_ADMITIDAS.has(accion)) throw new ErrorHerramienta('XML_ACCION_NO_ADMITIDA', { accion });
  return serializarNodo(arbol, 0, accion);
}