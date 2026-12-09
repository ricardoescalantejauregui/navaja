// SPDX-License-Identifier: AGPL-3.0-only
import { crearMarco } from '../../componentes/marco-herramienta/marco-herramienta.js';
import { el } from '../../nucleo/dom.js';
import { t } from '../../nucleo/i18n.js';
import { cargarFuenteLocal } from './adaptador.js';
import { validarTextoMuestra } from './logica.js';

const ID = 'probador-fuentes-locales';
const PREFIJO = `herramientas.${ID}`;

function cargarEstilos() {
  if (document.querySelector(`link[data-herramienta="${ID}"]`)) return;
  const enlace = el('link', {
    rel: 'stylesheet',
    href: new URL('./probador-fuentes-locales.css', import.meta.url).pathname,
    'data-herramienta': ID,
  });
  document.head.append(enlace);
}

function dibujarMuestra(lienzo, texto, familia) {
  lienzo.width = 1000;
  lienzo.height = 180;
  const contexto = lienzo.getContext('2d');
  const estilos = getComputedStyle(document.documentElement);
  contexto.fillStyle = estilos.getPropertyValue('--color-resultado-fondo').trim();
  contexto.fillRect(0, 0, lienzo.width, lienzo.height);
  contexto.fillStyle = estilos.getPropertyValue('--color-resultado-texto').trim();
  contexto.font = `48px "${familia}", sans-serif`;
  contexto.textBaseline = 'middle';
  contexto.fillText(texto, 24, lienzo.height / 2, lienzo.width - 48);
}

function liberarFuente(estadoFuente) {
  if (estadoFuente.fuente) document.fonts.delete(estadoFuente.fuente);
  estadoFuente.fuente = null;
  estadoFuente.archivo = null;
  estadoFuente.turno += 1;
}

function crearSalida(estadoFuente) {
  let muestraActual = null;
  const lienzo = el('canvas', {
    clase: 'probador-fuentes-locales__lienzo',
    role: 'img',
    'aria-label': t(`${PREFIJO}.etiquetaVistaPrevia`),
  });
  return {
    elemento: lienzo,
    mostrar: (resultado) => {
      muestraActual = resultado;
      dibujarMuestra(lienzo, resultado.texto, resultado.familia);
    },
    limpiar: () => {
      muestraActual = null;
      lienzo.width = 0;
      lienzo.height = 0;
      liberarFuente(estadoFuente);
    },
    textoACopiar: () => muestraActual?.texto ?? '',
  };
}

export function crearVista() {
  cargarEstilos();
  const estadoFuente = { fuente: null, archivo: null, secuencia: 0, turno: 0, activa: true };

  return crearMarco({
    id: ID,
    entrada: { tipo: 'archivo', aceptar: '.woff,.woff2,.ttf,.otf,font/woff,font/woff2,font/ttf,font/otf' },
    campos: [{ nombre: 'textoMuestra', tipo: 'textarea', inicial: t(`${PREFIJO}.textoMuestraInicial`) }],
    salida: crearSalida(estadoFuente),
    procesar: async ({ archivo, campos }) => {
      const texto = validarTextoMuestra(campos.textoMuestra);
      if (estadoFuente.archivo !== archivo) {
        if (estadoFuente.fuente) document.fonts.delete(estadoFuente.fuente);
        estadoFuente.fuente = null;
        estadoFuente.archivo = archivo;
        estadoFuente.secuencia += 1;
        const turno = ++estadoFuente.turno;
        const nuevaFuente = await cargarFuenteLocal(archivo, `FuenteLocal${estadoFuente.secuencia}`);
        if (!estadoFuente.activa || turno !== estadoFuente.turno) {
          document.fonts.delete(nuevaFuente);
          return { texto, familia: nuevaFuente.family };
        }
        estadoFuente.fuente = nuevaFuente;
      }
      return { texto, familia: estadoFuente.fuente.family };
    },
    alDestruir: () => {
      estadoFuente.activa = false;
      liberarFuente(estadoFuente);
    },
  });
}