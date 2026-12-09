// SPDX-License-Identifier: AGPL-3.0-only
import { crearMarco, crearSalidaTexto } from '../../componentes/marco-herramienta/marco-herramienta.js';
import { t } from '../../nucleo/i18n.js';
import { convertirSvgAComponente } from './adaptador.js';

const PREFIJO = 'herramientas.svg-a-componente';
const TIPOS_ARCHIVO = { jsx: 'text/javascript', vue: 'text/plain', 'data-uri': 'text/plain' };

function crearSalida() {
  const salidaTexto = crearSalidaTexto();
  let formatoActual = 'jsx';
  return {
    ...salidaTexto,
    mostrar: ({ texto, formato }) => {
      formatoActual = formato;
      salidaTexto.mostrar(texto);
    },
    descargas: [
      {
        etiqueta: t(`${PREFIJO}.descargar`),
        obtener: () => ({
          blob: new Blob([salidaTexto.textoACopiar()], { type: TIPOS_ARCHIVO[formatoActual] }),
          nombre: `componente.${formatoActual === 'data-uri' ? 'txt' : formatoActual}`,
        }),
      },
    ],
  };
}

export function crearVista() {
  return crearMarco({
    id: 'svg-a-componente',
    campos: [{ nombre: 'nombreComponente', inicial: 'Icono' }],
    opciones: [{ nombre: 'formato', valores: ['jsx', 'vue', 'data-uri'] }],
    salida: crearSalida(),
    procesar: ({ texto, campos, opciones }) => ({
      texto: convertirSvgAComponente(texto, opciones.formato, campos.nombreComponente),
      formato: opciones.formato,
    }),
  });
}