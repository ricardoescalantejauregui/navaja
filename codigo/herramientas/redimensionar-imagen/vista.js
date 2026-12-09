// SPDX-License-Identifier: AGPL-3.0-only
import { crearMarco } from '../../componentes/marco-herramienta/marco-herramienta.js';
import { formatearTamano, el } from '../../nucleo/dom.js';
import { t } from '../../nucleo/i18n.js';
import { redimensionarImagenEnWorker } from './adaptador.js';

const PREFIJO = 'herramientas.redimensionar-imagen';

function crearSalida() {
  let urlActual = null;
  let resultadoActual = null;
  const imagen = el('img', {
    clase: 'redimensionar-imagen__vista',
    alt: t(`${PREFIJO}.etiquetaVistaPrevia`),
    hidden: true,
  });
  const resumen = el('p', { clase: 'redimensionar-imagen__resumen', hidden: true });
  const contenedor = el('div', { clase: 'redimensionar-imagen__salida' }, imagen, resumen);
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
    textoACopiar: () => resultadoActual ? `${resultadoActual.ancho} × ${resultadoActual.alto}` : '',
    descargas: [
      {
        etiqueta: t(`${PREFIJO}.descargar`),
        obtener: () => ({ blob: resultadoActual?.blob ?? new Blob(), nombre: 'imagen-redimensionada.png' }),
      },
    ],
    alDestruir: liberarUrl,
  };
}

export function crearVista() {
  const salida = crearSalida();
  return crearMarco({
    id: 'redimensionar-imagen',
    entrada: { tipo: 'archivo', aceptar: 'image/*' },
    opciones: [{ nombre: 'modo', valores: ['redimensionar', 'recortar'] }],
    campos: [
      { nombre: 'ancho', tipo: 'number', inicial: '200' },
      { nombre: 'alto', tipo: 'number', inicial: '100' },
    ],
    salida,
    alDestruir: salida.alDestruir,
    procesar: ({ archivo, opciones, campos }) => redimensionarImagenEnWorker(
      archivo,
      opciones.modo,
      Number(campos.ancho),
      Number(campos.alto),
    ),
  });
}