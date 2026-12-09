// SPDX-License-Identifier: AGPL-3.0-only
import { crearMarco } from '../../componentes/marco-herramienta/marco-herramienta.js';
import { generarGridCss } from './logica.js';

export function crearVista() {
  return crearMarco({
    id: 'generador-grid',
    entrada: { inicial: '3' },
    campos: [
      { nombre: 'filas', tipo: 'number', inicial: '2' },
      { nombre: 'separacion', tipo: 'number', inicial: '1.5' },
    ],
    opciones: [{ nombre: 'unidad', valores: ['rem', 'px'], inicial: 'rem' }],
    procesar: ({ texto, campos, opciones }) => generarGridCss(
      Number(texto.trim()),
      Number(campos.filas),
      Number(campos.separacion),
      opciones.unidad,
    ),
  });
}