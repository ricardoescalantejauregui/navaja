// SPDX-License-Identifier: AGPL-3.0-only
import { crearMarco, crearSalidaTexto } from '../../componentes/marco-herramienta/marco-herramienta.js';
import { t } from '../../nucleo/i18n.js';
import { generarIdentificadores } from './logica.js';

const PREFIJO = 'herramientas.uuid';

export function crearVista() {
  return crearMarco({
    id: 'uuid',
    opciones: [{ nombre: 'tipo', valores: ['uuid-v4', 'uuid-v7', 'ulid', 'nanoid'] }],
    salida: crearSalidaTexto({
      archivo: { nombre: t(`${PREFIJO}.archivo`), tipo: 'text/plain' },
    }),
    procesar: ({ texto, opciones }) => generarIdentificadores(opciones.tipo, Number(texto.trim())).join('\n'),
  });
}