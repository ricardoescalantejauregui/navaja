// SPDX-License-Identifier: AGPL-3.0-only
import { crearMarco } from '../../componentes/marco-herramienta/marco-herramienta.js';
import { convertirJsonATipos } from './logica.js';

export function crearVista() {
  return crearMarco({
    id: 'json-a-tipos',
    opciones: [{ nombre: 'formato', valores: ['typescript', 'csharp', 'pydantic'] }],
    procesar: ({ texto, opciones }) => convertirJsonATipos(texto, opciones.formato),
  });
}