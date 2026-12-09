// SPDX-License-Identifier: AGPL-3.0-only
import { crearMarco } from '../../componentes/marco-herramienta/marco-herramienta.js';
import { t } from '../../nucleo/i18n.js';
import { generarHmac } from './logica.js';

const PREFIJO = 'herramientas.hmac';

export function crearVista() {
  return crearMarco({
    id: 'hmac',
    campos: [{ nombre: 'clave', tipo: 'password' }],
    opciones: [{ nombre: 'algoritmo', valores: ['SHA-256', 'SHA-384', 'SHA-512', 'SHA-1'] }],
    entrada: {
      hayEntrada: ({ texto, campos }) => texto !== '' || campos.clave !== '',
    },
    procesar: async ({ texto, opciones, campos }) => {
      const { hexadecimal, base64 } = await generarHmac(texto, campos.clave, opciones.algoritmo);
      return t(`${PREFIJO}.resultado`, { hexadecimal, base64 });
    },
  });
}