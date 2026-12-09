// SPDX-License-Identifier: AGPL-3.0-only
import { crearMarco } from '../../componentes/marco-herramienta/marco-herramienta.js';
import { crearDegradado } from './logica.js';

export function crearVista() {
  return crearMarco({
    id: 'generador-degradados',
    campos: [
      { nombre: 'colorInicio', inicial: '#FF0000' },
      { nombre: 'colorFin', inicial: '#0000FF' },
    ],
    opciones: [
      { nombre: 'tipo', valores: ['lineal', 'radial'] },
      {
        nombre: 'direccion',
        valores: ['0deg', '45deg', '90deg', '135deg', '180deg', '225deg', '270deg', '315deg'],
        inicial: '90deg',
        visibleSi: (opciones) => opciones.tipo === 'lineal',
      },
    ],
    entrada: {
      inicial: ' ',
      visibleSi: () => false,
      hayEntrada: ({ campos }) => Boolean(campos.colorInicio || campos.colorFin),
    },
    procesar: ({ opciones, campos }) => crearDegradado(campos.colorInicio, campos.colorFin, opciones.tipo, opciones.direccion),
  });
}