// SPDX-License-Identifier: AGPL-3.0-only
import { crearMarco } from '../../componentes/marco-herramienta/marco-herramienta.js';
import { el } from '../../nucleo/dom.js';
import { t } from '../../nucleo/i18n.js';
import { probarRegexEnWorker } from './adaptador.js';

const ID = 'regex';
const PREFIJO = `herramientas.${ID}`;

function cargarEstilos() {
  if (document.querySelector(`link[data-herramienta="${ID}"]`)) return;
  const enlace = el('link', {
    rel: 'stylesheet',
    href: new URL('./regex.css', import.meta.url).pathname,
    'data-herramienta': ID,
  });
  document.head.append(enlace);
}

function crearVistaMarcada(texto, coincidencias) {
  const contenido = [];
  let posicion = 0;
  for (const coincidencia of coincidencias) {
    if (coincidencia.inicio < posicion) continue;
    if (coincidencia.inicio > posicion) contenido.push(texto.slice(posicion, coincidencia.inicio));
    contenido.push(
      el('mark', { clase: 'regex__resaltado' }, coincidencia.valor || t(`${PREFIJO}.coincidenciaVacia`)),
    );
    posicion = coincidencia.fin;
  }
  if (posicion < texto.length) contenido.push(texto.slice(posicion));
  if (contenido.length === 0) contenido.push(t(`${PREFIJO}.textoVacio`));
  return el(
    'pre',
    { clase: 'regex__vista', tabindex: '0', 'aria-label': t(`${PREFIJO}.etiquetaVista`) },
    contenido,
  );
}

function describirGrupos(coincidencia) {
  const numerados = coincidencia.grupos.map((valor, indice) =>
    t(`${PREFIJO}.grupoNumerado`, {
      numero: indice + 1,
      valor: valor ?? t(`${PREFIJO}.sinCaptura`),
    }),
  );
  const nombrados = Object.entries(coincidencia.gruposNombrados).map(([nombre, valor]) =>
    t(`${PREFIJO}.grupoNombrado`, {
      nombre,
      valor: valor ?? t(`${PREFIJO}.sinCaptura`),
    }),
  );
  return [...numerados, ...nombrados];
}

function crearSalida() {
  let resultadoActual = null;
  const contenedor = el('div', { clase: 'regex__salida' });

  function pintar(resultado) {
    const lista = el('ol', { clase: 'regex__lista' });
    for (const [indice, coincidencia] of resultado.coincidencias.entries()) {
      const grupos = describirGrupos(coincidencia);
      lista.append(
        el(
          'li',
          { clase: 'regex__coincidencia' },
          el('p', {}, t(`${PREFIJO}.coincidencia`, { numero: indice + 1, posicion: coincidencia.inicio + 1 })),
          el('code', { clase: 'regex__valor' }, coincidencia.valor || t(`${PREFIJO}.coincidenciaVacia`)),
          el('p', { clase: 'regex__grupos' }, grupos.length
            ? t(`${PREFIJO}.grupos`, { valores: grupos.join(', ') })
            : t(`${PREFIJO}.sinGrupos`)),
        ),
      );
    }

    const bloques = [
      el(
        'section',
        { clase: 'regex__bloque' },
        el('h3', { clase: 'regex__titulo' }, t(`${PREFIJO}.etiquetaVista`)),
        crearVistaMarcada(resultado.texto, resultado.coincidencias),
      ),
      el(
        'section',
        { clase: 'regex__bloque' },
        el('h3', { clase: 'regex__titulo' }, t(`${PREFIJO}.etiquetaCoincidencias`, { cantidad: resultado.coincidencias.length })),
        resultado.coincidencias.length ? lista : el('p', { clase: 'regex__vacio' }, t(`${PREFIJO}.sinCoincidencias`)),
      ),
      el(
        'section',
        { clase: 'regex__bloque' },
        el('h3', { clase: 'regex__titulo' }, t(`${PREFIJO}.etiquetaReemplazo`)),
        el('pre', { clase: 'regex__reemplazo', tabindex: '0' }, resultado.reemplazo || t(`${PREFIJO}.textoVacio`)),
      ),
    ];
    contenedor.replaceChildren(...bloques);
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
    textoACopiar: () => resultadoActual?.reemplazo ?? '',
    descargas: [
      {
        etiqueta: t(`${PREFIJO}.descargarReemplazo`),
        obtener: () => ({
          blob: new Blob([resultadoActual?.reemplazo ?? ''], { type: 'text/plain' }),
          nombre: t(`${PREFIJO}.archivoReemplazo`),
        }),
      },
    ],
  };
}

export function crearVista() {
  cargarEstilos();
  return crearMarco({
    id: ID,
    campos: [
      { nombre: 'patron' },
      { nombre: 'banderas', inicial: 'g' },
      { nombre: 'reemplazo' },
    ],
    entrada: {
      hayEntrada: ({ texto, campos }) => texto !== '' || campos.patron !== '' || campos.reemplazo !== '',
    },
    salida: crearSalida(),
    procesar: ({ texto, campos }) => probarRegexEnWorker({
      patron: campos.patron,
      banderas: campos.banderas,
      texto,
      reemplazo: campos.reemplazo,
    }),
  });
}