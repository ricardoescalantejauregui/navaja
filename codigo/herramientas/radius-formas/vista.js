// SPDX-License-Identifier: AGPL-3.0-only
import { crearMarco } from '../../componentes/marco-herramienta/marco-herramienta.js';
import { generarCssForma } from './logica.js';

export function crearVista() {
  return crearMarco({
    id: 'radius-formas',
    entrada: { inicial: ' ', visibleSi: () => false, hayEntrada: () => true },
    opciones: [{ nombre: 'tipo', valores: ['rectangulo', 'personalizado', 'pildora', 'circulo'] }],
    campos: [
      { nombre: 'arribaIzquierda', tipo: 'number', inicial: '1', visibleSi: (opciones) => opciones.tipo === 'personalizado' },
      { nombre: 'arribaDerecha', tipo: 'number', inicial: '1', visibleSi: (opciones) => opciones.tipo === 'personalizado' },
      { nombre: 'abajoDerecha', tipo: 'number', inicial: '1', visibleSi: (opciones) => opciones.tipo === 'personalizado' },
      { nombre: 'abajoIzquierda', tipo: 'number', inicial: '1', visibleSi: (opciones) => opciones.tipo === 'personalizado' },
    ],
    procesar: ({ opciones, campos }) => generarCssForma(opciones.tipo, [
      Number(campos.arribaIzquierda),
      Number(campos.arribaDerecha),
      Number(campos.abajoDerecha),
      Number(campos.abajoIzquierda),
    ]),
  });
}