// SPDX-License-Identifier: AGPL-3.0-only
import { crearMarco } from '../../componentes/marco-herramienta/marco-herramienta.js';
import { formatearSql } from './logica.js';

export function crearVista() {
  return crearMarco({
    id: 'formateador-sql',
    procesar: ({ texto }) => formatearSql(texto),
  });
}