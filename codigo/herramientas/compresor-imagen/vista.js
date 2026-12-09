// SPDX-License-Identifier: AGPL-3.0-only
import { crearMarco } from '../../componentes/marco-herramienta/marco-herramienta.js';
import { el, formatearTamano } from '../../nucleo/dom.js';
import { t } from '../../nucleo/i18n.js';
import { comprimirImagen } from './adaptador.js';

const PREFIJO = 'herramientas.compresor-imagen';
const formatoPorcentaje = new Intl.NumberFormat('es-MX', { maximumFractionDigits: 2 });

function crearSalida() {
  let urlActual = null;
  let resultadoActual = null;
  const imagen = el('img', {
    clase: 'compresor-imagen__vista',
    alt: t(`${PREFIJO}.etiquetaVistaPrevia`),
    hidden: true,
  });
  const resumen = el('p', { clase: 'compresor-imagen__resumen', hidden: true });
  const contenedor = el('div', { clase: 'compresor-imagen__salida' }, imagen, resumen);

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
        antes: formatearTamano(resultado.bytesAntes),
        despues: formatearTamano(resultado.bytesDespues),
        porcentaje: formatoPorcentaje.format(resultado.reduccionPorcentaje),
        ancho: resultado.ancho,
        alto: resultado.alto,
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
          nombre: `imagen-comprimida.${resultadoActual?.extension ?? 'webp'}`,
        }),
      },
    ],
    alDestruir: liberarUrl,
  };
}

export function crearVista() {
  const salida = crearSalida();
  return crearMarco({
    id: 'compresor-imagen',
    entrada: { tipo: 'archivo', aceptar: 'image/*' },
    opciones: [
      { nombre: 'formato', valores: ['webp', 'jpeg'] },
      { nombre: 'calidad', valores: ['0.1', '0.3', '0.5', '0.7', '0.9'], inicial: '0.7' },
    ],
    salida,
    alDestruir: salida.alDestruir,
    procesar: ({ archivo, opciones }) => comprimirImagen(archivo, opciones.formato, Number(opciones.calidad)),
  });
}