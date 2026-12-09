// SPDX-License-Identifier: AGPL-3.0-only
import { crearMarco } from '../../componentes/marco-herramienta/marco-herramienta.js';
import { t } from '../../nucleo/i18n.js';
import { mezclarColores } from './logica.js';

const PREFIJO = 'herramientas.mezclador-colores';

export function crearVista() {
  return crearMarco({
    id: 'mezclador-colores',
    campos: [
      { nombre: 'colorA', inicial: '#FF0000' },
      { nombre: 'colorB', inicial: '#0000FF' },
    ],
    opciones: [
      { nombre: 'proporcion', valores: ['0', '25', '50', '75', '100'], inicial: '50' },
      { nombre: 'modelo', valores: ['rgb', 'hsl'], inicial: 'rgb' },
    ],
    entrada: {
      inicial: ' ',
      visibleSi: () => false,
      hayEntrada: ({ campos }) => Boolean(campos.colorA || campos.colorB),
    },
    procesar: ({ campos, opciones }) => t(`${PREFIJO}.resultado`, {
      color: mezclarColores(campos.colorA, campos.colorB, Number(opciones.proporcion), opciones.modelo),
    }),
  });
}