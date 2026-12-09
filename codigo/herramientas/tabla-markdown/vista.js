// SPDX-License-Identifier: AGPL-3.0-only
import { crearMarco } from '../../componentes/marco-herramienta/marco-herramienta.js';
import { generarTablaMarkdown } from './logica.js';

export function crearVista() {
  return crearMarco({
    id: 'tabla-markdown',
    opciones: [
      { nombre: 'modo', valores: ['csv', 'tabuladores'] },
      { nombre: 'alineacion', valores: ['automatica', 'izquierda', 'centrada', 'derecha'] },
    ],
    procesar: ({ texto, opciones }) => generarTablaMarkdown(texto, opciones.modo, opciones.alineacion),
  });
}