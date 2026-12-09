// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';

const BASES_ADMITIDAS = new Set([2, 8, 10, 16]);
const DIGITOS = '0123456789ABCDEF';

function valorDigito(digito) {
  return DIGITOS.indexOf(digito.toUpperCase());
}

function leerEntero(texto, base) {
  const limpio = texto.trim();
  const signo = limpio.startsWith('-') ? -1n : 1n;
  const digitos = /^[+-]/.test(limpio) ? limpio.slice(1) : limpio;
  if (digitos === '') throw new ErrorHerramienta('NUMERO_REQUERIDO');

  let resultado = 0n;
  for (const digito of digitos) {
    const valor = valorDigito(digito);
    if (valor < 0 || valor >= base) {
      throw new ErrorHerramienta('DIGITO_INVALIDO', { digito, base });
    }
    resultado = resultado * BigInt(base) + BigInt(valor);
  }
  return resultado * signo;
}

export function convertirBases(texto, baseOrigen) {
  const base = Number(baseOrigen);
  if (!BASES_ADMITIDAS.has(base)) {
    throw new ErrorHerramienta('BASE_NO_ADMITIDA', { base: baseOrigen });
  }

  const numero = leerEntero(texto, base);
  return {
    binario: numero.toString(2),
    octal: numero.toString(8),
    decimal: numero.toString(10),
    hexadecimal: numero.toString(16).toUpperCase(),
  };
}