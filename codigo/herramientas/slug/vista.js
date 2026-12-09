// SPDX-License-Identifier: AGPL-3.0-only
import { crearMarco } from '../../componentes/marco-herramienta/marco-herramienta.js';
import { generarSlug } from './logica.js';

export function crearVista() {
  return crearMarco({
    id: 'slug',
    procesar: ({ texto }) => generarSlug(texto),
  });
}