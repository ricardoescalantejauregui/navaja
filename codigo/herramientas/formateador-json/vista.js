// SPDX-License-Identifier: AGPL-3.0-only
import { crearMarco, crearSalidaTexto } from '../../componentes/marco-herramienta/marco-herramienta.js';
import { el } from '../../nucleo/dom.js';
import { t } from '../../nucleo/i18n.js';
import { analizarJson, formatearJson, minificarJson } from './logica.js';

const ID = 'formateador-json';
const PREFIJO = `herramientas.${ID}`;

function cargarEstilos() {
  if (document.querySelector(`link[data-herramienta="${ID}"]`)) return;
  const enlace = el('link', {
    rel: 'stylesheet',
    href: new URL('./formateador-json.css', import.meta.url).pathname,
    'data-herramienta': ID,
  });
  document.head.append(enlace);
}

function crearNodoArbol(nombre, valor, raiz = false) {
  const esCompuesto = valor !== null && typeof valor === 'object';
  if (!esCompuesto) {
    const clave = raiz ? t(`${PREFIJO}.raiz`) : String(nombre);
    const contenido = valor === null ? t(`${PREFIJO}.valorNulo`) : JSON.stringify(valor);
    if (raiz) return el('p', { clase: 'json-arbol__valor' }, el('span', { clase: 'json-arbol__clave' }, `${clave}:`), el('code', { clase: 'json-arbol__contenido' }, contenido));
    return el(
      'li',
      { clase: 'json-arbol__valor' },
      el('span', { clase: 'json-arbol__clave' }, `${clave}:`),
      el('code', { clase: 'json-arbol__contenido' }, contenido),
    );
  }

  const esArreglo = Array.isArray(valor);
  const entradas = esArreglo ? valor.map((hijo, indice) => [indice, hijo]) : Object.entries(valor);
  const tipo = t(`${PREFIJO}.${esArreglo ? 'tipoArreglo' : 'tipoObjeto'}`, { cantidad: entradas.length });
  const clave = raiz ? t(`${PREFIJO}.raiz`) : String(nombre);
  const lista = el(esArreglo ? 'ol' : 'ul', { clase: 'json-arbol__lista' });
  for (const [nombreHijo, valorHijo] of entradas) lista.append(crearNodoArbol(nombreHijo, valorHijo));
  if (entradas.length === 0) lista.append(el('li', { clase: 'json-arbol__vacio' }, t(`${PREFIJO}.sinElementos`)));

  const detalle = el(
    'details',
    { clase: `json-arbol__nodo${raiz ? ' json-arbol__raiz' : ''}`, open: raiz },
    el('summary', { clase: 'json-arbol__resumen' }, `${clave}: ${tipo}`),
    lista,
  );
  return raiz ? detalle : el('li', { clase: 'json-arbol__elemento' }, detalle);
}

function crearSalida() {
  const salidaTexto = crearSalidaTexto({ archivo: { nombre: 'resultado.json', tipo: 'application/json' } });
  const contenedorTexto = el('div', { hidden: false });
  salidaTexto.elemento.forEach((elemento) => contenedorTexto.append(elemento));
  const contenedorArbol = el('div', { clase: 'json-arbol', hidden: true });
  const contenedor = el('div', { clase: 'json-arbol__salida' }, contenedorTexto, contenedorArbol);

  return {
    elemento: contenedor,
    mostrar: (resultado) => {
      if (resultado?.tipo === 'arbol') {
        salidaTexto.mostrar(formatearJson(JSON.stringify(resultado.datos), '2'));
        contenedorTexto.hidden = true;
        contenedorArbol.hidden = false;
        contenedorArbol.replaceChildren(crearNodoArbol(null, resultado.datos, true));
      } else {
        contenedorTexto.hidden = false;
        contenedorArbol.hidden = true;
        contenedorArbol.replaceChildren();
        salidaTexto.mostrar(resultado);
      }
    },
    limpiar: () => {
      contenedorTexto.hidden = false;
      contenedorArbol.hidden = true;
      contenedorArbol.replaceChildren();
      salidaTexto.limpiar();
    },
    textoACopiar: () => salidaTexto.textoACopiar(),
    descargas: salidaTexto.descargas,
  };
}

export function crearVista() {
  cargarEstilos();
  return crearMarco({
    id: ID,
    entrada: { archivoComoTexto: true },
    opciones: [
      { nombre: 'accion', valores: ['formatear', 'minificar', 'arbol'] },
      { nombre: 'sangria', valores: ['2', '4', 'tab'], visibleSi: (valores) => valores.accion === 'formatear' },
    ],
    salida: crearSalida(),
    procesar: ({ texto, opciones }) => {
      if (opciones.accion === 'minificar') return minificarJson(texto);
      if (opciones.accion === 'arbol') return { tipo: 'arbol', datos: analizarJson(texto) };
      return formatearJson(texto, opciones.sangria);
    },
  });
}
