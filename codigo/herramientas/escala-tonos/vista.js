// SPDX-License-Identifier: AGPL-3.0-only
import { crearMarco } from '../../componentes/marco-herramienta/marco-herramienta.js';
import { t } from '../../nucleo/i18n.js';
import { generarEscalaTonos } from './logica.js';

const PREFIJO = 'herramientas.escala-tonos';

export function crearVista() {
  return crearMarco({
    id: 'escala-tonos',
    procesar: ({ texto }) => generarEscalaTonos(texto)
      .map((color, indice) => t(`${PREFIJO}.color`, { numero: indice + 1, color }))
      .join('\n'),
  });
}