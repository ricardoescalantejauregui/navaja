// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';

function redondear(valor) {
  return Number(valor.toFixed(4));
}

function formatearNumero(valor) {
  return String(redondear(valor));
}

function calcularCoordenada(tiempo, puntoUno, puntoDos) {
  const inverso = 1 - tiempo;
  return 3 * inverso ** 2 * tiempo * puntoUno + 3 * inverso * tiempo ** 2 * puntoDos + tiempo ** 3;
}

export function generarCurvaBezier(x1, y1, x2, y2) {
  const valores = [x1, y1, x2, y2];
  if (valores.some((valor) => typeof valor !== 'number' || !Number.isFinite(valor))) {
    throw new ErrorHerramienta('BEZIER_X_INVALIDA');
  }
  if (x1 < 0 || x1 > 1 || x2 < 0 || x2 > 1) throw new ErrorHerramienta('BEZIER_X_INVALIDA');
  if (y1 < -2 || y1 > 2 || y2 < -2 || y2 > 2) throw new ErrorHerramienta('BEZIER_Y_INVALIDA');

  const puntos = Array.from({ length: 21 }, (_, indice) => {
    const tiempo = indice / 20;
    return {
      x: redondear(calcularCoordenada(tiempo, x1, x2)),
      y: redondear(calcularCoordenada(tiempo, y1, y2)),
    };
  });
  return {
    css: `cubic-bezier(${[x1, y1, x2, y2].map(formatearNumero).join(', ')})`,
    puntos,
  };
}