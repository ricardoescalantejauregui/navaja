// SPDX-License-Identifier: AGPL-3.0-only
import { crearMarco } from '../../componentes/marco-herramienta/marco-herramienta.js';
import { leerImagenQr } from './adaptador.js';

export function crearVista() {
  return crearMarco({
    id: 'lector-qr',
    entrada: { tipo: 'archivo', aceptar: 'image/*' },
    procesar: ({ archivo }) => leerImagenQr(archivo),
  });
}