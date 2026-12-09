// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';
import { formatearXml } from '../formateador-xml/logica.js';

const FORMATOS_ADMITIDOS = new Set(['jsx', 'vue', 'data-uri']);

function normalizarNombreComponente(nombre) {
  if (typeof nombre !== 'string') throw new ErrorHerramienta('SVG_COMPONENTE_NOMBRE');
  const palabras = nombre.normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean);
  let resultado = palabras.map((palabra) => palabra.charAt(0).toUpperCase() + palabra.slice(1)).join('');
  if (!resultado) throw new ErrorHerramienta('SVG_COMPONENTE_NOMBRE');
  if (/^\d/u.test(resultado)) resultado = `Componente${resultado}`;
  return resultado;
}

function nombreAtributoJsx(nombre) {
  if (nombre === 'class') return 'className';
  if (nombre === 'for') return 'htmlFor';
  if (nombre.startsWith('aria-') || nombre.startsWith('data-')) return nombre;
  if (nombre.startsWith('xlink:')) return `xlink${nombre.slice(6).replace(/(^|-)([a-z])/gu, (_, separador, letra) => letra.toUpperCase())}`;
  if (nombre.startsWith('xml:')) return `xml${nombre.slice(4).replace(/(^|-)([a-z])/gu, (_, separador, letra) => letra.toUpperCase())}`;
  return nombre.replace(/-([a-z])/gu, (_, letra) => letra.toUpperCase());
}

function convertirNombreEstilo(nombre) {
  return nombre.replace(/-([a-z])/gu, (_, letra) => letra.toUpperCase());
}

function analizarEstilo(estilo) {
  const valores = estilo.split(';').map((declaracion) => declaracion.trim()).filter(Boolean);
  return valores.map((declaracion) => {
    const separador = declaracion.indexOf(':');
    const propiedad = convertirNombreEstilo(declaracion.slice(0, separador).trim());
    const valor = declaracion.slice(separador + 1).trim();
    return [propiedad, valor];
  });
}

function estiloAObjetoJsx(estilo) {
  const propiedades = analizarEstilo(estilo).map(([propiedad, valor]) => `${JSON.stringify(propiedad)}: ${JSON.stringify(valor)}`);
  return `style={{ ${propiedades.join(', ')} }}`;
}

function estiloAObjetoVue(estilo) {
  const propiedades = analizarEstilo(estilo).map(([propiedad, valor]) => `${JSON.stringify(propiedad)}: ${JSON.stringify(valor)}`);
  return `"style": { ${propiedades.join(', ')} }`;
}

function atributosJsx(atributos) {
  return atributos.map(({ nombre, valor }) => {
    if (nombre === '__spreadProps') return ' {...props}';
    if (nombre === 'style') return ` ${estiloAObjetoJsx(valor)}`;
    return ` ${nombreAtributoJsx(nombre)}={${JSON.stringify(valor)}}`;
  }).join('');
}

function serializarJsx(nodo, nivel) {
  const sangria = '  '.repeat(nivel);
  if (nodo.tipo === 'texto' || nodo.tipo === 'cdata') return `${sangria}{${JSON.stringify(nodo.valor)}}`;
  if (nodo.tipo !== 'elemento') return '';
  const apertura = `<${nodo.nombre}${atributosJsx(nodo.atributos)}`;
  if (nodo.hijos.length === 0) return `${sangria}${apertura} />`;
  const hijos = nodo.hijos.map((hijo) => serializarJsx(hijo, nivel + 1)).filter(Boolean);
  return `${sangria}${apertura}>\n${hijos.join('\n')}\n${sangria}</${nodo.nombre}>`;
}

function serializarVue(nodo) {
  if (nodo.tipo === 'texto' || nodo.tipo === 'cdata') return JSON.stringify(nodo.valor);
  if (nodo.tipo !== 'elemento') return 'null';
  const propiedades = nodo.atributos.map(({ nombre, valor }) => {
    if (nombre === 'style') return estiloAObjetoVue(valor);
    return `${JSON.stringify(nombre)}: ${JSON.stringify(valor)}`;
  });
  const hijos = nodo.hijos.map(serializarVue);
  return `h(${JSON.stringify(nodo.nombre)}, { ${propiedades.join(', ')} }${hijos.length ? `, [${hijos.join(', ')}]` : ''})`;
}

function raizSvg(arbol) {
  if (arbol?.tipo !== 'documento') throw new ErrorHerramienta('SVG_RAIZ_NO_ADMITIDA');
  const raiz = arbol.hijos.find((nodo) => nodo.tipo === 'elemento');
  if (!raiz || raiz.nombre.split(':').at(-1).toLowerCase() !== 'svg') throw new ErrorHerramienta('SVG_RAIZ_NO_ADMITIDA');
  return raiz;
}

export function generarComponenteSvg(arbol, formato, nombreComponente = 'Icono') {
  if (!FORMATOS_ADMITIDOS.has(formato)) throw new ErrorHerramienta('SVG_COMPONENTE_FORMATO', { formato });
  const raiz = raizSvg(arbol);
  if (formato === 'data-uri') {
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(formatearXml({ tipo: 'documento', declaracion: '', hijos: [raiz] }, 'minificar'))}`;
  }
  const nombre = normalizarNombreComponente(nombreComponente);
  if (formato === 'jsx') {
    return `import React from 'react';\n\nexport default function ${nombre}(props) {\n  return (\n${serializarJsx({ ...raiz, atributos: [{ nombre: '__spreadProps', valor: '' }, ...raiz.atributos] }, 2)}\n  );\n}`;
  }
  return `import { h } from 'vue';\n\nexport default {\n  name: ${JSON.stringify(nombre)},\n  render() {\n    return ${serializarVue(raiz)};\n  },\n}`;
}