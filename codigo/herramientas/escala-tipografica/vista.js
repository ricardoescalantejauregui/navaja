// SPDX-License-Identifier: AGPL-3.0-only
import { crearMarco, crearSalidaTexto } from '../../componentes/marco-herramienta/marco-herramienta.js';
import { el } from '../../nucleo/dom.js';
import { t } from '../../nucleo/i18n.js';
import { generarEscalaTipografica } from './logica.js';

const ID = 'escala-tipografica';
const PREFIJO = `herramientas.${ID}`;
const ANCHO_VISTA_PREVIA = 1000;

function cargarEstilos() {
  if (document.querySelector(`link[data-herramienta="${ID}"]`)) return;
  const enlace = el('link', {
    rel: 'stylesheet',
    href: new URL('./escala-tipografica.css', import.meta.url).pathname,
    'data-herramienta': ID,
  });
  document.head.append(enlace);
}

function dibujarVistaPrevia(lienzo, pasos, textoMuestra) {
  const lineas = textoMuestra.split(/\r\n|\r|\n/);
  const alturas = pasos.map(({ pixeles }) => Math.max(48, pixeles * 1.35 * lineas.length + 32));
  lienzo.width = ANCHO_VISTA_PREVIA;
  lienzo.height = Math.ceil(alturas.reduce((suma, altura) => suma + altura, 0) + 32);
  const contexto = lienzo.getContext('2d');
  const estilos = getComputedStyle(document.documentElement);
  contexto.fillStyle = estilos.getPropertyValue('--color-resultado-fondo').trim();
  contexto.fillRect(0, 0, lienzo.width, lienzo.height);
  let posicionY = 16;

  pasos.forEach((paso, indice) => {
    contexto.fillStyle = estilos.getPropertyValue('--color-resultado-texto').trim();
    contexto.font = `14px ${estilos.getPropertyValue('--tipografia-codigo').trim()}`;
    contexto.textBaseline = 'top';
    contexto.fillText(t(`${PREFIJO}.pasos.${paso.nombre}`), 16, posicionY);
    contexto.font = `${paso.pixeles}px ${estilos.getPropertyValue('--tipografia-texto').trim()}`;
    lineas.forEach((linea, numeroLinea) => {
      contexto.fillText(linea, 220, posicionY + 22 + numeroLinea * paso.pixeles * 1.2, ANCHO_VISTA_PREVIA - 240);
    });
    posicionY += alturas[indice];
  });
}

function crearSalida() {
  const salidaTexto = crearSalidaTexto({
    archivo: { nombre: t(`${PREFIJO}.archivoCss`), tipo: 'text/css' },
  });
  const panelTexto = el('div', { clase: 'escala-tipografica__codigo' });
  salidaTexto.elemento.forEach((elemento) => panelTexto.append(elemento));
  const lienzo = el('canvas', {
    clase: 'escala-tipografica__vista',
    role: 'img',
    'aria-label': t(`${PREFIJO}.etiquetaVistaPrevia`),
    hidden: true,
  });
  const contenedor = el('div', { clase: 'escala-tipografica__salida' }, panelTexto, lienzo);

  return {
    elemento: contenedor,
    mostrar: (resultado) => {
      salidaTexto.mostrar({ texto: resultado.css });
      panelTexto.hidden = false;
      lienzo.hidden = false;
      dibujarVistaPrevia(lienzo, resultado.pasos, resultado.textoMuestra);
    },
    limpiar: () => {
      salidaTexto.limpiar();
      panelTexto.hidden = false;
      lienzo.hidden = true;
      lienzo.width = 0;
      lienzo.height = 0;
    },
    textoACopiar: () => salidaTexto.textoACopiar(),
    descargas: salidaTexto.descargas,
  };
}

export function crearVista() {
  cargarEstilos();
  return crearMarco({
    id: ID,
    entrada: { inicial: '16' },
    campos: [{ nombre: 'textoMuestra', tipo: 'textarea', inicial: t(`${PREFIJO}.textoMuestraInicial`) }],
    opciones: [{ nombre: 'ratio', valores: ['1.125', '1.2', '1.25', '1.333', '1.5', '1.618'], inicial: '1.2' }],
    salida: crearSalida(),
    procesar: ({ texto, campos, opciones }) => {
      const pasos = generarEscalaTipografica(Number(texto.trim()), Number(opciones.ratio));
      const variables = pasos.map(({ nombre, pixeles, rem }) => `  --texto-${nombre}: ${rem}rem; /* ${pixeles} px */`);
      return {
        css: `:root {\n${variables.join('\n')}\n}`,
        pasos,
        textoMuestra: campos.textoMuestra,
      };
    },
  });
}