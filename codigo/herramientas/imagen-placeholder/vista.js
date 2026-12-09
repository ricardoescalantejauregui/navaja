// SPDX-License-Identifier: AGPL-3.0-only
import { crearMarco } from '../../componentes/marco-herramienta/marco-herramienta.js';
import { el } from '../../nucleo/dom.js';
import { t } from '../../nucleo/i18n.js';
import { generarPngMarcador } from './adaptador.js';
import { generarSvgMarcador, prepararMarcador } from './logica.js';

const PREFIJO = 'herramientas.imagen-placeholder';

function crearSalida() {
  let urlActual = null;
  let resultadoActual = null;
  const imagen = el('img', {
    clase: 'imagen-placeholder__vista',
    alt: t(`${PREFIJO}.etiquetaVistaPrevia`),
    hidden: true,
  });
  const resumen = el('p', { clase: 'imagen-placeholder__resumen', hidden: true });
  const contenedor = el('div', { clase: 'imagen-placeholder__salida' }, imagen, resumen);
  const liberarUrl = () => {
    if (urlActual) URL.revokeObjectURL(urlActual);
    urlActual = null;
  };

  return {
    elemento: contenedor,
    mostrar: (resultado) => {
      liberarUrl();
      resultadoActual = resultado;
      urlActual = URL.createObjectURL(resultado.blob);
      imagen.src = urlActual;
      imagen.hidden = false;
      resumen.textContent = t(`${PREFIJO}.resumen`, {
        ancho: resultado.ancho,
        alto: resultado.alto,
        formato: resultado.formato.toUpperCase(),
      });
      resumen.hidden = false;
    },
    limpiar: () => {
      liberarUrl();
      resultadoActual = null;
      imagen.removeAttribute('src');
      imagen.hidden = true;
      resumen.textContent = '';
      resumen.hidden = true;
    },
    descargas: [
      {
        etiqueta: t(`${PREFIJO}.descargar`),
        obtener: () => ({
          blob: resultadoActual?.blob ?? new Blob(),
          nombre: `placeholder.${resultadoActual?.formato ?? 'svg'}`,
        }),
      },
    ],
    alDestruir: liberarUrl,
  };
}

export function crearVista() {
  const salida = crearSalida();
  return crearMarco({
    id: 'imagen-placeholder',
    entrada: { inicial: ' ', visibleSi: () => false, hayEntrada: () => true },
    campos: [
      { nombre: 'ancho', tipo: 'number', inicial: '320' },
      { nombre: 'alto', tipo: 'number', inicial: '180' },
      { nombre: 'color', inicial: '#E6E6E6' },
      { nombre: 'texto', tipo: 'textarea', inicial: '' },
    ],
    opciones: [{ nombre: 'formato', valores: ['svg', 'png'] }],
    salida,
    alDestruir: salida.alDestruir,
    procesar: async ({ opciones, campos }) => {
      const marcador = prepararMarcador(Number(campos.ancho), Number(campos.alto), campos.color, campos.texto);
      if (opciones.formato === 'svg') {
        return { blob: new Blob([generarSvgMarcador(marcador)], { type: 'image/svg+xml' }), ...marcador, formato: 'svg' };
      }
      const blob = await generarPngMarcador(marcador);
      return { blob, ...marcador, formato: 'png' };
    },
  });
}