// SPDX-License-Identifier: AGPL-3.0-only
import { crearMarco, crearSalidaTexto } from '../../componentes/marco-herramienta/marco-herramienta.js';
import { t } from '../../nucleo/i18n.js';
import { codificarEntidades, decodificarEntidades } from './logica.js';

const ID = 'entidades-html';

export function crearVista() {
  return crearMarco({
    id: ID,
    opciones: [
      {
        nombre: 'accion',
        valores: ['codificar', 'decodificar'],
        inicial: 'codificar',
      },
      {
        nombre: 'alcance',
        valores: ['basico', 'no-ascii'],
        inicial: 'basico',
      },
    ],
    entrada: {},
    salida: crearSalidaTexto({
      archivo: {
        nombre: t(`herramientas.${ID}.archivo`),
        tipo: 'text/plain',
      },
    }),
    procesar: ({ texto, opciones }) =>
      opciones.accion === 'codificar' ? codificarEntidades(texto, opciones.alcance) : decodificarEntidades(texto),
  });
}