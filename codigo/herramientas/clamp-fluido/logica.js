// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';

function redondear(valor) {
  const resultado = Number(valor.toFixed(4));
  return Object.is(resultado, -0) ? 0 : resultado;
}

function formatearNumero(valor) {
  return String(redondear(valor));
}

export function generarClampFluido(tamanoMinimo, tamanoMaximo, anchoMinimo, anchoMaximo) {
  const parametros = [tamanoMinimo, tamanoMaximo, anchoMinimo, anchoMaximo];
  if (parametros.some((valor) => typeof valor !== 'number' || !Number.isFinite(valor))) {
    throw new ErrorHerramienta('CLAMP_PARAMETRO_INVALIDO');
  }
  if (tamanoMinimo < 1 || tamanoMinimo > 100 || tamanoMaximo < 1 || tamanoMaximo > 100
    || anchoMinimo < 100 || anchoMinimo > 10000 || anchoMaximo < 100 || anchoMaximo > 10000) {
    throw new ErrorHerramienta('CLAMP_PARAMETRO_INVALIDO');
  }
  if (tamanoMaximo <= tamanoMinimo || anchoMaximo <= anchoMinimo) {
    throw new ErrorHerramienta('CLAMP_RANGO_INVALIDO');
  }

  const pendiente = ((tamanoMaximo - tamanoMinimo) / (anchoMaximo - anchoMinimo)) * 100;
  const interceptoRem = (tamanoMinimo - (pendiente * anchoMinimo) / 100) / 10;
  const signo = interceptoRem < 0 ? '-' : '+';
  return `clamp(${formatearNumero(tamanoMinimo / 10)}rem, calc(${formatearNumero(pendiente)}vw ${signo} ${formatearNumero(Math.abs(interceptoRem))}rem), ${formatearNumero(tamanoMaximo / 10)}rem)`;
}