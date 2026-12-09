// SPDX-License-Identifier: AGPL-3.0-only
import { crearMarco } from '../../componentes/marco-herramienta/marco-herramienta.js';
import { convertirTokensDiseno } from './logica.js';

export function crearVista() {
  return crearMarco({
    id: 'tokens-diseno',
    opciones: [{ nombre: 'formato', valores: ['css', 'scss', 'javascript'] }],
    procesar: ({ texto, opciones }) => convertirTokensDiseno(texto, opciones.formato),
  });
}