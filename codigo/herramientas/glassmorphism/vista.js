// SPDX-License-Identifier: AGPL-3.0-only
import { crearMarco } from '../../componentes/marco-herramienta/marco-herramienta.js';
import { generarGlassmorphism } from './logica.js';

export function crearVista() {
  return crearMarco({
    id: 'glassmorphism',
    entrada: { inicial: ' ', visibleSi: () => false, hayEntrada: ({ campos }) => Boolean(campos.color) },
    campos: [
      { nombre: 'color', inicial: '#FFFFFF' },
      { nombre: 'opacidad', tipo: 'number', inicial: '20' },
      { nombre: 'desenfoque', tipo: 'number', inicial: '12' },
      { nombre: 'opacidadBorde', tipo: 'number', inicial: '30' },
    ],
    procesar: ({ campos }) => generarGlassmorphism(
      campos.color,
      Number(campos.opacidad),
      Number(campos.desenfoque),
      Number(campos.opacidadBorde),
    ),
  });
}