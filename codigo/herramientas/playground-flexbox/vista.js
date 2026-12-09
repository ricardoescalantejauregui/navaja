// SPDX-License-Identifier: AGPL-3.0-only
import { crearMarco } from '../../componentes/marco-herramienta/marco-herramienta.js';
import { el } from '../../nucleo/dom.js';
import { t } from '../../nucleo/i18n.js';
import { generarCssFlexbox } from './logica.js';

const ID = 'playground-flexbox';
const PREFIJO = `herramientas.${ID}`;
const CLASES_SEPARACION = { 0: 'cero', 0.5: 'medio', 1: 'uno', 1.5: 'uno-medio', 2: 'dos' };

function cargarEstilos() {
  if (document.querySelector(`link[data-herramienta="${ID}"]`)) return;
  const enlace = el('link', {
    rel: 'stylesheet',
    href: new URL('./playground-flexbox.css', import.meta.url).pathname,
    'data-herramienta': ID,
  });
  document.head.append(enlace);
}

function crearSalida() {
  const vista = el('div', { clase: 'flexbox__vista', role: 'region', 'aria-label': t(`${PREFIJO}.etiquetaVistaPrevia`) });
  const codigo = el('pre', { clase: 'flexbox__codigo', tabindex: '0' });
  const contenedor = el('div', { clase: 'flexbox__salida' }, vista, codigo);

  return {
    elemento: contenedor,
    mostrar: ({ css, opciones }) => {
      const claseSeparacion = CLASES_SEPARACION[Number(opciones.separacion)];
      vista.className = [
        'flexbox__vista',
        `flexbox__vista--direccion-${opciones.direccion}`,
        `flexbox__vista--justificacion-${opciones.justificacion}`,
        `flexbox__vista--alineacion-${opciones.alineacion}`,
        `flexbox__vista--envoltura-${opciones.envoltura}`,
        `flexbox__vista--separacion-${claseSeparacion}`,
      ].join(' ');
      vista.replaceChildren(...Array.from({ length: Number(opciones.cantidadElementos) }, (_, indice) =>
        el('span', { clase: 'flexbox__elemento' }, String(indice + 1)),
      ));
      codigo.textContent = css;
    },
    limpiar: () => {
      vista.replaceChildren();
      codigo.textContent = '';
    },
    textoACopiar: () => codigo.textContent,
  };
}

export function crearVista() {
  cargarEstilos();
  return crearMarco({
    id: ID,
    entrada: { inicial: ' ', visibleSi: () => false, hayEntrada: () => true },
    opciones: [
      { nombre: 'direccion', valores: ['row', 'row-reverse', 'column', 'column-reverse'] },
      { nombre: 'justificacion', valores: ['flex-start', 'center', 'flex-end', 'space-between', 'space-around', 'space-evenly'] },
      { nombre: 'alineacion', valores: ['stretch', 'flex-start', 'center', 'flex-end', 'baseline'] },
      { nombre: 'envoltura', valores: ['nowrap', 'wrap', 'wrap-reverse'] },
      { nombre: 'cantidadElementos', valores: ['3', '5', '8'], inicial: '5' },
    ],
    campos: [{ nombre: 'separacion', tipo: 'number', inicial: '1' }],
    salida: crearSalida(),
    procesar: ({ opciones, campos }) => {
      const configuracion = {
        ...opciones,
        separacion: Number(campos.separacion),
        cantidadElementos: Number(opciones.cantidadElementos),
      };
      return { css: generarCssFlexbox(configuracion), opciones: configuracion };
    },
  });
}