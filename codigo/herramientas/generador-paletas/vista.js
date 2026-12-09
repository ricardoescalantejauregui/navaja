// SPDX-License-Identifier: AGPL-3.0-only
import { crearMarco } from '../../componentes/marco-herramienta/marco-herramienta.js';
import { t } from '../../nucleo/i18n.js';
import { generarPaleta } from './logica.js';

const PREFIJO = 'herramientas.generador-paletas';

export function crearVista() {
  return crearMarco({
    id: 'generador-paletas',
    opciones: [{ nombre: 'armonia', valores: ['complementaria', 'analoga', 'triadica', 'tetradica', 'monocromatica'] }],
    procesar: ({ texto, opciones }) => generarPaleta(texto, opciones.armonia)
      .map((color, indice) => t(`${PREFIJO}.color`, { numero: indice + 1, color }))
      .join('\n'),
  });
}