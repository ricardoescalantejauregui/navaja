// SPDX-License-Identifier: AGPL-3.0-only
import { crearMarco } from '../../componentes/marco-herramienta/marco-herramienta.js';
import { generarEscalaEspaciado } from './logica.js';

export function crearVista() {
  return crearMarco({
    id: 'escala-espaciado',
    entrada: { inicial: '4' },
    procesar: ({ texto }) => {
      const pasos = generarEscalaEspaciado(Number(texto.trim()));
      const variables = pasos.map(({ nombre, pixeles, rem }) => `  --espacio-${nombre}: ${rem}rem; /* ${pixeles} px */`);
      return `:root {\n${variables.join('\n')}\n}`;
    },
  });
}