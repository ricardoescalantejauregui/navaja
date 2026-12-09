// SPDX-License-Identifier: AGPL-3.0-only
import { crearMarco } from '../../componentes/marco-herramienta/marco-herramienta.js';
import { procesarCadena } from './logica.js';

export function crearVista() {
  return crearMarco({
    id: 'escapar-cadenas',
    opciones: [
      { nombre: 'accion', valores: ['escapar', 'desescapar'] },
      { nombre: 'formato', valores: ['json', 'javascript', 'csharp', 'python', 'sql', 'html', 'url'] },
    ],
    procesar: ({ texto, opciones }) => procesarCadena(texto, opciones.accion, opciones.formato),
  });
}
