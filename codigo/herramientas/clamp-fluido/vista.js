// SPDX-License-Identifier: AGPL-3.0-only
import { crearMarco } from '../../componentes/marco-herramienta/marco-herramienta.js';
import { generarClampFluido } from './logica.js';

export function crearVista() {
  return crearMarco({
    id: 'clamp-fluido',
    entrada: { inicial: '16' },
    campos: [
      { nombre: 'tamanoMaximo', tipo: 'number', inicial: '24' },
      { nombre: 'anchoMinimo', tipo: 'number', inicial: '320' },
      { nombre: 'anchoMaximo', tipo: 'number', inicial: '1200' },
    ],
    procesar: ({ texto, campos }) => generarClampFluido(
      Number(texto.trim()),
      Number(campos.tamanoMaximo),
      Number(campos.anchoMinimo),
      Number(campos.anchoMaximo),
    ),
  });
}