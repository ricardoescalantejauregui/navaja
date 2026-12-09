// SPDX-License-Identifier: AGPL-3.0-only
import { crearMarco } from '../../componentes/marco-herramienta/marco-herramienta.js';
import { generarLorem } from './logica.js';

export function crearVista() {
  return crearMarco({
    id: 'lorem',
    opciones: [
      { nombre: 'unidad', valores: ['palabras', 'frases', 'parrafos'] },
      { nombre: 'idioma', valores: ['latin', 'espanol'] },
    ],
    procesar: ({ texto, opciones }) => generarLorem(Number(texto.trim()), opciones.unidad, opciones.idioma),
  });
}