// SPDX-License-Identifier: AGPL-3.0-only
import { crearMarco } from '../../componentes/marco-herramienta/marco-herramienta.js';
import { el } from '../../nucleo/dom.js';
import { t } from '../../nucleo/i18n.js';
import { extraerPaletaEnWorker } from './adaptador.js';

const ID = 'paleta-imagen';
const PREFIJO = `herramientas.${ID}`;
const ANCHO_MUESTRA = 8;
const ALTO_MUESTRA = 8;

function cargarEstilos() {
  if (document.querySelector(`link[data-herramienta="${ID}"]`)) return;
  const enlace = el('link', {
    rel: 'stylesheet',
    href: new URL('./paleta-imagen.css', import.meta.url).pathname,
    'data-herramienta': ID,
  });
  document.head.append(enlace);
}

function dibujarPaleta(colores) {
  const lienzo = el('canvas', {
    clase: 'paleta-imagen__lienzo',
    width: colores.length * ANCHO_MUESTRA,
    height: ALTO_MUESTRA,
    role: 'img',
    'aria-label': t(`${PREFIJO}.etiquetaImagen`),
  });
  const contexto = lienzo.getContext('2d');
  colores.forEach((color, indice) => {
    contexto.fillStyle = color;
    contexto.fillRect(indice * ANCHO_MUESTRA, 0, ANCHO_MUESTRA, ALTO_MUESTRA);
  });
  return lienzo;
}

function crearSalida() {
  let coloresActuales = [];
  const contenedor = el('div', { clase: 'paleta-imagen__salida' });

  return {
    elemento: contenedor,
    mostrar: (colores) => {
      coloresActuales = colores;
      const lista = el('ul', { clase: 'paleta-imagen__lista' });
      colores.forEach((color, indice) => {
        lista.append(el('li', { clase: 'paleta-imagen__color' }, t(`${PREFIJO}.color`, { numero: indice + 1, color })));
      });
      contenedor.replaceChildren(dibujarPaleta(colores), lista);
    },
    limpiar: () => {
      coloresActuales = [];
      contenedor.replaceChildren();
    },
    textoACopiar: () => coloresActuales.join('\n'),
  };
}

export function crearVista() {
  cargarEstilos();
  return crearMarco({
    id: ID,
    entrada: { tipo: 'archivo', aceptar: 'image/*' },
    opciones: [{ nombre: 'cantidad', valores: ['3', '5', '8', '10'], inicial: '5' }],
    salida: crearSalida(),
    procesar: ({ archivo, opciones }) => extraerPaletaEnWorker(archivo, Number(opciones.cantidad)),
  });
}