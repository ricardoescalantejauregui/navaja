// SPDX-License-Identifier: AGPL-3.0-only
import { crearMarco } from '../../componentes/marco-herramienta/marco-herramienta.js';
import { el } from '../../nucleo/dom.js';
import { t } from '../../nucleo/i18n.js';
import { buscarCodigosHttp } from './logica.js';

const PREFIJO = 'herramientas.codigos-http';

function cargarEstilos() {
  if (document.querySelector('link[data-herramienta="codigos-http"]')) return;
  const enlace = el('link', {
    rel: 'stylesheet',
    href: new URL('./codigos-http.css', import.meta.url).pathname,
    'data-herramienta': 'codigos-http',
  });
  document.head.append(enlace);
}

function crearSalida() {
  let resultadosActuales = [];
  const contenedor = el('div', { clase: 'codigos-http__lista' });

  return {
    elemento: contenedor,
    mostrar: (resultados) => {
      resultadosActuales = resultados;
      if (resultados.length === 0) {
        contenedor.replaceChildren(el('p', { clase: 'codigos-http__vacio' }, t(`${PREFIJO}.sinResultados`)));
        return;
      }
      contenedor.replaceChildren(...resultados.map(({ codigo, familia }) => el(
        'article',
        { clase: 'codigos-http__elemento' },
        el('h3', { clase: 'codigos-http__titulo' }, `${codigo} — ${t(`${PREFIJO}.codigos.${codigo}.nombre`)}`),
        el('p', { clase: 'codigos-http__descripcion' }, t(`${PREFIJO}.codigos.${codigo}.descripcion`)),
        el('p', { clase: 'codigos-http__familia' }, t(`${PREFIJO}.etiquetaFamilia`, {
          familia: t(`${PREFIJO}.familias.${familia}`),
        })),
      )));
    },
    limpiar: () => {
      resultadosActuales = [];
      contenedor.replaceChildren();
    },
    textoACopiar: () => resultadosActuales.map(({ codigo }) =>
      `${codigo} — ${t(`${PREFIJO}.codigos.${codigo}.nombre`)}: ${t(`${PREFIJO}.codigos.${codigo}.descripcion`)}`,
    ).join('\n'),
  };
}

export function crearVista() {
  cargarEstilos();
  return crearMarco({
    id: 'codigos-http',
    opciones: [{ nombre: 'familia', valores: ['todos', 'informacion', 'exito', 'redireccion', 'error-cliente', 'error-servidor'] }],
    entrada: { hayEntrada: () => true },
    salida: crearSalida(),
    procesar: ({ texto, opciones }) => buscarCodigosHttp(texto, opciones.familia),
  });
}