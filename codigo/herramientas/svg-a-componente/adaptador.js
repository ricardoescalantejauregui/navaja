// SPDX-License-Identifier: AGPL-3.0-only
import { analizarXml } from '../formateador-xml/adaptador.js';
import { optimizarSvgTexto } from '../optimizador-svg/adaptador.js';
import { generarComponenteSvg } from './logica.js';

export function convertirSvgAComponente(texto, formato, nombreComponente) {
  const svgOptimizado = optimizarSvgTexto(texto);
  const arbol = analizarXml(svgOptimizado.svg);
  return generarComponenteSvg(arbol, formato, nombreComponente);
}