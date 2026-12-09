// SPDX-License-Identifier: AGPL-3.0-only
import { crearMarco } from '../../componentes/marco-herramienta/marco-herramienta.js';
import { el, formatearTamano } from '../../nucleo/dom.js';
import { t } from '../../nucleo/i18n.js';
import { convertirImagenEnWorker } from './adaptador.js';

const PREFIJO = 'herramientas.convertidor-imagen';

function crearSalida() {
  let urlActual = null;
  let resultadoActual = null;
  const imagen = el('img', {
    clase: 'convertidor-imagen__vista',
    alt: t(`${PREFIJO}.etiquetaVistaPrevia`),
    hidden: true,
  });
  const resumen = el('p', { clase: 'convertidor-imagen__resumen', hidden: true });
  const contenedor = el('div', { clase: 'convertidor-imagen__salida' }, imagen, resumen);

  function liberarUrl() {
    if (urlActual) URL.revokeObjectURL(urlActual);
    urlActual = null;
  }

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
        tamano: formatearTamano(resultado.blob.size),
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
          blob: resultadoActual ? new Blob([resultadoActual.blob], { type: 'text/plain' }) : new Blob(),
          nombre: `imagen-convertida.${resultadoActual?.extension ?? 'png'}`,
        }),
      },
    ],
    alDestruir: liberarUrl,
  };
}

export function crearVista() {
  const salida = crearSalida();
  return crearMarco({
    id: 'convertidor-imagen',
    entrada: { tipo: 'archivo', aceptar: 'image/*' },
    opciones: [
      { nombre: 'formato', valores: ['png', 'jpeg', 'webp'] },
      {
        nombre: 'calidad',
        valores: ['0.1', '0.3', '0.5', '0.7', '0.9', '1'],
        inicial: '0.9',
        visibleSi: (opciones) => opciones.formato !== 'png',
      },
    ],
    salida,
    alDestruir: salida.alDestruir,
    procesar: ({ archivo, opciones }) => convertirImagenEnWorker(archivo, opciones.formato, Number(opciones.calidad)),
  });
}