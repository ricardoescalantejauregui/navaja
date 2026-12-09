// SPDX-License-Identifier: AGPL-3.0-only
import { crearMarco } from '../../componentes/marco-herramienta/marco-herramienta.js';
import { generarPatronCss } from './logica.js';

export function crearVista() {
  return crearMarco({
    id: 'generador-patrones',
    entrada: { inicial: ' ', visibleSi: () => false, hayEntrada: ({ campos }) => Boolean(campos.colorFondo || campos.colorAcento) },
    campos: [
      { nombre: 'colorFondo', inicial: '#FFFFFF' },
      { nombre: 'colorAcento', inicial: '#000000' },
      { nombre: 'tamano', tipo: 'number', inicial: '20' },
    ],
    opciones: [{ nombre: 'tipo', valores: ['cuadricula', 'puntos', 'tablero', 'rayas'] }],
    procesar: ({ campos, opciones }) => generarPatronCss(
      opciones.tipo,
      campos.colorFondo,
      campos.colorAcento,
      Number(campos.tamano),
    ),
  });
}