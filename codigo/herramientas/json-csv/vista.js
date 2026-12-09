// SPDX-License-Identifier: AGPL-3.0-only
import { crearMarco } from '../../componentes/marco-herramienta/marco-herramienta.js';
import { convertirJsonCsv } from './logica.js';

const SEPARADORES = { coma: ',', puntoComa: ';', tabulador: '\t' };

export function crearVista() {
  return crearMarco({
    id: 'json-csv',
    opciones: [
      { nombre: 'sentido', valores: ['json-csv', 'csv-json'] },
      { nombre: 'separador', valores: ['coma', 'puntoComa', 'tabulador'] },
    ],
    procesar: ({ texto, opciones }) => convertirJsonCsv(texto, opciones.sentido, SEPARADORES[opciones.separador]),
  });
}