// SPDX-License-Identifier: AGPL-3.0-only
import { crearMarco } from '../../componentes/marco-herramienta/marco-herramienta.js';
import { el } from '../../nucleo/dom.js';
import { t } from '../../nucleo/i18n.js';
import { validarEsquemaEnWorker } from './adaptador.js';

const ID = 'validador-esquema-json';
const PREFIJO = `herramientas.${ID}`;

function cargarEstilos() {
  if (document.querySelector(`link[data-herramienta="${ID}"]`)) return;
  const enlace = el('link', {
    rel: 'stylesheet',
    href: new URL('./validador-esquema-json.css', import.meta.url).pathname,
    'data-herramienta': ID,
  });
  document.head.append(enlace);
}

function crearSalida() {
  let resultadoActual = null;
  const contenedor = el('div', { clase: 'validador-esquema__salida' });

  function pintar(resultado) {
    if (resultado.valido) {
      contenedor.replaceChildren(el('p', { clase: 'validador-esquema__valido' }, t(`${PREFIJO}.resultadoValido`)));
      return;
    }

    const lista = el('ol', { clase: 'validador-esquema__errores' });
    for (const error of resultado.errores) {
      lista.append(
        el(
          'li',
          { clase: 'validador-esquema__error' },
          el('code', { clase: 'validador-esquema__ruta' }, error.ruta),
          el('span', {}, t(`${PREFIJO}.errores.${error.codigo}`, error.datos)),
        ),
      );
    }
    const elementos = [
      el('p', { clase: 'validador-esquema__resumen' }, t(`${PREFIJO}.resultadoInvalido`, { cantidad: resultado.errores.length })),
      lista,
    ];
    if (resultado.erroresTruncados) elementos.push(el('p', { clase: 'validador-esquema__truncado' }, t(`${PREFIJO}.erroresTruncados`)));
    contenedor.replaceChildren(...elementos);
  }

  return {
    elemento: contenedor,
    mostrar: (resultado) => {
      resultadoActual = resultado;
      pintar(resultado);
    },
    limpiar: () => {
      resultadoActual = null;
      contenedor.replaceChildren();
    },
    textoACopiar: () => resultadoActual ? JSON.stringify(resultadoActual, null, 2) : '',
    descargas: [
      {
        etiqueta: t(`${PREFIJO}.descargarErrores`),
        obtener: () => ({
          blob: new Blob([JSON.stringify(resultadoActual ?? {}, null, 2)], { type: 'application/json' }),
          nombre: t(`${PREFIJO}.archivoErrores`),
        }),
      },
    ],
  };
}

export function crearVista() {
  cargarEstilos();
  return crearMarco({
    id: ID,
    campos: [{ nombre: 'esquema', tipo: 'textarea' }],
    entrada: {
      hayEntrada: ({ texto, campos }) => texto !== '' && campos.esquema !== '',
    },
    salida: crearSalida(),
    procesar: ({ texto, campos }) => validarEsquemaEnWorker({ json: texto, esquema: campos.esquema }),
  });
}