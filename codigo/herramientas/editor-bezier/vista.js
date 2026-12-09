// SPDX-License-Identifier: AGPL-3.0-only
import { crearMarco, crearSalidaTexto } from '../../componentes/marco-herramienta/marco-herramienta.js';
import { el } from '../../nucleo/dom.js';
import { t } from '../../nucleo/i18n.js';
import { generarCurvaBezier } from './logica.js';

const ID = 'editor-bezier';
const PREFIJO = `herramientas.${ID}`;
const ANCHO = 600;
const ALTO = 300;
const MARGEN = 32;

function cargarEstilos() {
  if (document.querySelector(`link[data-herramienta="${ID}"]`)) return;
  const enlace = el('link', {
    rel: 'stylesheet',
    href: new URL('./editor-bezier.css', import.meta.url).pathname,
    'data-herramienta': ID,
  });
  document.head.append(enlace);
}

function convertirX(x) {
  return MARGEN + x * (ANCHO - MARGEN * 2);
}

function convertirY(y) {
  return MARGEN + ((2 - y) / 4) * (ALTO - MARGEN * 2);
}

function dibujarCurva(lienzo, puntos, x1, y1, x2, y2) {
  lienzo.width = ANCHO;
  lienzo.height = ALTO;
  const contexto = lienzo.getContext('2d');
  const estilos = getComputedStyle(document.documentElement);
  contexto.fillStyle = estilos.getPropertyValue('--color-resultado-fondo').trim();
  contexto.fillRect(0, 0, ANCHO, ALTO);
  contexto.strokeStyle = estilos.getPropertyValue('--color-resultado-division').trim();
  contexto.lineWidth = 1;
  contexto.strokeRect(MARGEN, MARGEN, ANCHO - MARGEN * 2, ALTO - MARGEN * 2);
  contexto.setLineDash([6, 6]);
  contexto.beginPath();
  contexto.moveTo(convertirX(0), convertirY(0));
  contexto.lineTo(convertirX(x1), convertirY(y1));
  contexto.moveTo(convertirX(x2), convertirY(y2));
  contexto.lineTo(convertirX(1), convertirY(1));
  contexto.stroke();
  contexto.setLineDash([]);
  contexto.strokeStyle = estilos.getPropertyValue('--color-remache').trim();
  contexto.lineWidth = 3;
  contexto.beginPath();
  puntos.forEach(({ x, y }, indice) => {
    if (indice === 0) contexto.moveTo(convertirX(x), convertirY(y));
    else contexto.lineTo(convertirX(x), convertirY(y));
  });
  contexto.stroke();
}

function crearSalida() {
  const salidaTexto = crearSalidaTexto();
  const lienzo = el('canvas', {
    clase: 'editor-bezier__curva',
    role: 'img',
    'aria-label': t(`${PREFIJO}.etiquetaCurva`),
  });
  const contenedorTexto = el('div', { clase: 'editor-bezier__codigo' });
  salidaTexto.elemento.forEach((elemento) => contenedorTexto.append(elemento));
  const contenedor = el('div', { clase: 'editor-bezier__salida' }, lienzo, contenedorTexto);

  return {
    elemento: contenedor,
    mostrar: (resultado) => {
      dibujarCurva(lienzo, resultado.puntos, resultado.x1, resultado.y1, resultado.x2, resultado.y2);
      salidaTexto.mostrar(resultado.css);
    },
    limpiar: () => {
      lienzo.width = 0;
      lienzo.height = 0;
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
    entrada: { inicial: ' ', visibleSi: () => false, hayEntrada: () => true },
    campos: [
      { nombre: 'x1', tipo: 'number', inicial: '0.25' },
      { nombre: 'y1', tipo: 'number', inicial: '0.1' },
      { nombre: 'x2', tipo: 'number', inicial: '0.25' },
      { nombre: 'y2', tipo: 'number', inicial: '1' },
    ],
    salida: crearSalida(),
    procesar: ({ campos }) => ({
      ...generarCurvaBezier(Number(campos.x1), Number(campos.y1), Number(campos.x2), Number(campos.y2)),
      x1: Number(campos.x1),
      y1: Number(campos.y1),
      x2: Number(campos.x2),
      y2: Number(campos.y2),
    }),
  });
}