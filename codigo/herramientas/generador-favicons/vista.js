// SPDX-License-Identifier: AGPL-3.0-only
import { crearMarco } from '../../componentes/marco-herramienta/marco-herramienta.js';
import { formatearTamano, el } from '../../nucleo/dom.js';
import { t } from '../../nucleo/i18n.js';
import { generarPaqueteFaviconEnWorker } from './adaptador.js';

const PREFIJO = 'herramientas.generador-favicons';

function crearSalida() {
  let urlActual = null;
  let resultadoActual = null;
  const imagen = el('img', {
    clase: 'generador-favicons__vista',
    alt: t(`${PREFIJO}.etiquetaVistaPrevia`),
    hidden: true,
  });
  const resumen = el('p', { clase: 'generador-favicons__resumen', hidden: true });
  const etiquetas = el('pre', { clase: 'generador-favicons__etiquetas', hidden: true }, t(`${PREFIJO}.etiquetasHtml`));
  const contenedor = el('div', { clase: 'generador-favicons__salida' }, imagen, resumen, etiquetas);
  const liberarUrl = () => {
    if (urlActual) URL.revokeObjectURL(urlActual);
    urlActual = null;
  };

  return {
    elemento: contenedor,
    mostrar: (resultado) => {
      liberarUrl();
      resultadoActual = resultado;
      urlActual = URL.createObjectURL(new Blob([resultado.icono], { type: 'image/png' }));
      imagen.src = urlActual;
      imagen.hidden = false;
      resumen.textContent = t(`${PREFIJO}.resumen`, {
        nombre: resultado.nombre,
        tamano: formatearTamano(resultado.paquete.length),
      });
      resumen.hidden = false;
      etiquetas.hidden = false;
    },
    limpiar: () => {
      liberarUrl();
      resultadoActual = null;
      imagen.removeAttribute('src');
      imagen.hidden = true;
      resumen.textContent = '';
      resumen.hidden = true;
      etiquetas.hidden = true;
    },
    textoACopiar: () => t(`${PREFIJO}.etiquetasHtml`),
    descargas: [
      {
        etiqueta: t(`${PREFIJO}.descargar`),
        obtener: () => ({
          blob: new Blob([resultadoActual?.paquete ?? new Uint8Array()], { type: 'application/zip' }),
          nombre: t(`${PREFIJO}.archivoPaquete`),
        }),
      },
    ],
    alDestruir: liberarUrl,
  };
}

export function crearVista() {
  const salida = crearSalida();
  return crearMarco({
    id: 'generador-favicons',
    entrada: { tipo: 'archivo', aceptar: 'image/*' },
    campos: [{ nombre: 'nombreSitio', inicial: t('aplicacion.nombre') }],
    salida,
    alDestruir: salida.alDestruir,
    procesar: ({ archivo, campos }) => generarPaqueteFaviconEnWorker(archivo, campos.nombreSitio),
  });
}