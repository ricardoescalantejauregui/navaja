// SPDX-License-Identifier: AGPL-3.0-only
import { crearMarco, crearSalidaTexto } from '../../componentes/marco-herramienta/marco-herramienta.js';
import { t } from '../../nucleo/i18n.js';
import { convertirCurl } from './logica.js';

const ID = 'curl-a-codigo';

export function crearVista() {
  return crearMarco({
    id: ID,
    opciones: [
      {
        nombre: 'destino',
        valores: ['fetch', 'python', 'csharp'],
        inicial: 'fetch',
      },
    ],
    entrada: {},
    salida: crearSalidaTexto({
      archivo: {
        nombre: t(`herramientas.${ID}.archivo`),
        tipo: 'text/plain',
      },
    }),
    procesar: ({ texto, opciones }) => convertirCurl(texto, opciones.destino),
  });
}