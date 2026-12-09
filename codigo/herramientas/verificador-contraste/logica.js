// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';

function parsearHexadecimal(color, campo) {
  if (typeof color !== 'string') throw new ErrorHerramienta('COLOR_INVALIDO', { campo });
  let hexadecimal = color.trim().replace(/^#/u, '');
  if (!/^(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/iu.test(hexadecimal)) {
    throw new ErrorHerramienta('COLOR_INVALIDO', { campo });
  }
  if (hexadecimal.length === 3 || hexadecimal.length === 4) {
    hexadecimal = Array.from(hexadecimal, (digito) => `${digito}${digito}`).join('');
  }
  const canales = [0, 2, 4].map((indice) => Number.parseInt(hexadecimal.slice(indice, indice + 2), 16));
  const alfa = hexadecimal.length === 8 ? Number.parseInt(hexadecimal.slice(6, 8), 16) / 255 : 1;
  return { rojo: canales[0] / 255, verde: canales[1] / 255, azul: canales[2] / 255, alfa };
}

function componerColor(superior, fondo) {
  const alfa = superior.alfa + fondo.alfa * (1 - superior.alfa);
  return {
    rojo: alfa === 0 ? 0 : (superior.rojo * superior.alfa + fondo.rojo * fondo.alfa * (1 - superior.alfa)) / alfa,
    verde: alfa === 0 ? 0 : (superior.verde * superior.alfa + fondo.verde * fondo.alfa * (1 - superior.alfa)) / alfa,
    azul: alfa === 0 ? 0 : (superior.azul * superior.alfa + fondo.azul * fondo.alfa * (1 - superior.alfa)) / alfa,
    alfa,
  };
}

function linealizar(canal) {
  return canal <= 0.04045 ? canal / 12.92 : ((canal + 0.055) / 1.055) ** 2.4;
}

function luminanciaRelativa(color) {
  return 0.2126 * linealizar(color.rojo) + 0.7152 * linealizar(color.verde) + 0.0722 * linealizar(color.azul);
}

export function calcularContraste(colorTexto, colorFondo) {
  const texto = parsearHexadecimal(colorTexto, 'texto');
  const fondo = componerColor(parsearHexadecimal(colorFondo, 'fondo'), { rojo: 1, verde: 1, azul: 1, alfa: 1 });
  const textoCompuesto = componerColor(texto, fondo);
  const luminanciaTexto = luminanciaRelativa(textoCompuesto);
  const luminanciaFondo = luminanciaRelativa(fondo);
  const mayor = Math.max(luminanciaTexto, luminanciaFondo);
  const menor = Math.min(luminanciaTexto, luminanciaFondo);
  const relacionExacta = (mayor + 0.05) / (menor + 0.05);
  const relacion = Number(relacionExacta.toFixed(2));

  return {
    relacion,
    cumpleAaNormal: relacionExacta >= 4.5,
    cumpleAaGrande: relacionExacta >= 3,
    cumpleAaaNormal: relacionExacta >= 7,
    cumpleAaaGrande: relacionExacta >= 4.5,
  };
}