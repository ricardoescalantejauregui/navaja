// SPDX-License-Identifier: AGPL-3.0-only
import { crearMarco } from '../../componentes/marco-herramienta/marco-herramienta.js';
import { generarSombra } from './logica.js';

export function crearVista() {
  return crearMarco({
    id: 'generador-sombras',
    entrada: {
      inicial: ' ',
      visibleSi: () => false,
      hayEntrada: ({ campos }) => Boolean(campos.color || campos.opacidad || campos.desenfoque),
    },
    campos: [
      { nombre: 'desplazamientoX', tipo: 'number', inicial: '0' },
      { nombre: 'desplazamientoY', tipo: 'number', inicial: '4' },
      { nombre: 'desenfoque', tipo: 'number', inicial: '12' },
      { nombre: 'expansion', tipo: 'number', inicial: '0' },
      { nombre: 'color', inicial: '#000000' },
      { nombre: 'opacidad', tipo: 'number', inicial: '20' },
    ],
    opciones: [{ nombre: 'modo', valores: ['exterior', 'interior'] }],
    procesar: ({ campos, opciones }) => generarSombra({
      desplazamientoX: Number(campos.desplazamientoX),
      desplazamientoY: Number(campos.desplazamientoY),
      desenfoque: Number(campos.desenfoque),
      expansion: Number(campos.expansion),
      color: campos.color,
      opacidad: Number(campos.opacidad),
      inset: opciones.modo === 'interior',
    }),
  });
}