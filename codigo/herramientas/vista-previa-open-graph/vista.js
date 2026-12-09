// SPDX-License-Identifier: AGPL-3.0-only
import { crearMarco, crearSalidaTexto } from '../../componentes/marco-herramienta/marco-herramienta.js';
import { el } from '../../nucleo/dom.js';
import { t } from '../../nucleo/i18n.js';
import { generarMetadatosOpenGraph } from './logica.js';

const ID = 'vista-previa-open-graph';
const PREFIJO = `herramientas.${ID}`;

function cargarEstilos() {
  if (document.querySelector(`link[data-herramienta="${ID}"]`)) return;
  const enlace = el('link', {
    rel: 'stylesheet',
    href: new URL('./vista-previa-open-graph.css', import.meta.url).pathname,
    'data-herramienta': ID,
  });
  document.head.append(enlace);
}

function crearSalida() {
  const salidaTexto = crearSalidaTexto({ archivo: { nombre: 'meta-tags-open-graph.html', tipo: 'text/html' } });
  const panelCodigo = el('div', { clase: 'open-graph__codigo' });
  salidaTexto.elemento.forEach((elemento) => panelCodigo.append(elemento));
  const tarjeta = el('article', { clase: 'open-graph__tarjeta', 'aria-label': t(`${PREFIJO}.etiquetaTarjeta`) });
  const zonaImagen = el('div', { clase: 'open-graph__imagen' });
  const textoImagen = el('p', { clase: 'open-graph__imagen-texto' });
  const titulo = el('h3', { clase: 'open-graph__titulo' });
  const descripcion = el('p', { clase: 'open-graph__descripcion' });
  const sitio = el('p', { clase: 'open-graph__sitio' });
  zonaImagen.append(textoImagen);
  tarjeta.append(zonaImagen, titulo, descripcion, sitio);
  const contenedor = el('div', { clase: 'open-graph__salida' }, tarjeta, panelCodigo);

  return {
    elemento: contenedor,
    mostrar: (resultado) => {
      titulo.textContent = resultado.titulo;
      descripcion.textContent = resultado.descripcion;
      sitio.textContent = resultado.url || resultado.sitio;
      textoImagen.textContent = resultado.imagen
        ? t(`${PREFIJO}.etiquetaImagen`, { imagen: resultado.imagen })
        : t(`${PREFIJO}.sinImagen`);
      salidaTexto.mostrar(resultado.etiquetas);
    },
    limpiar: () => {
      titulo.textContent = '';
      descripcion.textContent = '';
      sitio.textContent = '';
      textoImagen.textContent = '';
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
    entrada: {
      inicial: ' ',
      visibleSi: () => false,
      hayEntrada: ({ campos }) => Boolean(campos.titulo || campos.descripcion || campos.sitio || campos.url || campos.imagen),
    },
    campos: [
      { nombre: 'titulo', tipo: 'text', inicial: t(`${PREFIJO}.tituloInicial`) },
      { nombre: 'descripcion', tipo: 'textarea', inicial: '' },
      { nombre: 'sitio' },
      { nombre: 'url', tipo: 'url' },
      { nombre: 'imagen', tipo: 'url' },
    ],
    salida: crearSalida(),
    procesar: ({ campos }) => ({
      ...campos,
      etiquetas: generarMetadatosOpenGraph(campos),
    }),
  });
}