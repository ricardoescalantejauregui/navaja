// SPDX-License-Identifier: AGPL-3.0-only
import { crearMarco } from '../../componentes/marco-herramienta/marco-herramienta.js';
import { analizarXml } from './adaptador.js';
import { formatearXml } from './logica.js';

export function crearVista() {
  return crearMarco({
    id: 'formateador-xml',
    opciones: [{ nombre: 'accion', valores: ['formatear', 'minificar'] }],
    procesar: ({ texto, opciones }) => formatearXml(analizarXml(texto), opciones.accion),
  });
}