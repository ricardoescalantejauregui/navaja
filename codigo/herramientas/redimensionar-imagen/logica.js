// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';

const MAXIMA_DIMENSION = 8192;

export function validarDimensionesDestino(ancho, alto) {
  if (!Number.isInteger(ancho) || !Number.isInteger(alto)
    || ancho < 1 || alto < 1 || ancho > MAXIMA_DIMENSION || alto > MAXIMA_DIMENSION || ancho * alto > 40_000_000) {
    throw new ErrorHerramienta('DIMENSIONES_DESTINO_INVALIDAS');
  }
  return { ancho, alto };
}

export function calcularRectanguloRecorte(anchoOrigen, altoOrigen, anchoDestino, altoDestino) {
  validarDimensionesDestino(anchoDestino, altoDestino);
  if (!Number.isInteger(anchoOrigen) || !Number.isInteger(altoOrigen) || anchoOrigen < 1 || altoOrigen < 1) {
    throw new ErrorHerramienta('IMAGEN_ARCHIVO_INVALIDO');
  }

  const proporcionDestino = anchoDestino / altoDestino;
  const proporcionOrigen = anchoOrigen / altoOrigen;
  if (proporcionOrigen > proporcionDestino) {
    const ancho = altoOrigen * proporcionDestino;
    return { x: (anchoOrigen - ancho) / 2, y: 0, ancho, alto: altoOrigen };
  }
  const alto = anchoOrigen / proporcionDestino;
  return { x: 0, y: (altoOrigen - alto) / 2, ancho: anchoOrigen, alto };
}