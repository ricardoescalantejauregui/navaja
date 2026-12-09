// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';

const TIPOS_ADMITIDOS = new Set(['rectangulo', 'personalizado', 'pildora', 'circulo']);

function formatearRadio(valor) {
  return String(Number(valor.toFixed(2)));
}

export function generarCssForma(tipo, esquinas = []) {
  if (!TIPOS_ADMITIDOS.has(tipo)) throw new ErrorHerramienta('RADIO_TIPO', { tipo });
  if (tipo === 'rectangulo') return 'border-radius: 0;';
  if (tipo === 'pildora') return 'border-radius: 9999rem;';
  if (tipo === 'circulo') return 'aspect-ratio: 1;\nborder-radius: 50%;';
  if (!Array.isArray(esquinas) || esquinas.length !== 4
    || esquinas.some((valor) => typeof valor !== 'number' || !Number.isFinite(valor) || valor < 0 || valor > 50)) {
    throw new ErrorHerramienta('RADIO_ESQUINAS');
  }
  return `border-radius: ${esquinas.map((valor) => `${formatearRadio(valor)}rem`).join(' ')};`;
}