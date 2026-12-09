// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';

const OPERACIONES_ADMITIDAS = new Set(['union', 'interseccion', 'solo-a', 'solo-b', 'duplicados']);

function obtenerValores(texto) {
  return texto.split(/\r\n|\r|\n/).filter((valor) => valor !== '');
}

function normalizarValor(valor, opciones) {
  let resultado = opciones.ignorarEspacios ? valor.replace(/\s+/gu, '') : valor;
  if (opciones.ignorarMayusculas) resultado = resultado.toLocaleLowerCase('es-MX');
  return resultado;
}

function valoresUnicos(valores, opciones) {
  const vistos = new Set();
  return valores.filter((valor) => {
    const clave = normalizarValor(valor, opciones);
    if (vistos.has(clave)) return false;
    vistos.add(clave);
    return true;
  });
}

export function compararListas(textoA, textoB, operacion, opciones = {}) {
  if (!OPERACIONES_ADMITIDAS.has(operacion)) {
    throw new ErrorHerramienta('OPERACION_NO_ADMITIDA', { operacion });
  }
  const ajustes = opciones ?? {};
  const valoresA = obtenerValores(textoA);
  const valoresB = obtenerValores(textoB);
  const clavesA = new Set(valoresA.map((valor) => normalizarValor(valor, ajustes)));
  const clavesB = new Set(valoresB.map((valor) => normalizarValor(valor, ajustes)));

  if (operacion === 'union') return valoresUnicos([...valoresA, ...valoresB], ajustes);
  if (operacion === 'interseccion') return valoresUnicos(valoresA.filter((valor) => clavesB.has(normalizarValor(valor, ajustes))), ajustes);
  if (operacion === 'solo-a') return valoresUnicos(valoresA.filter((valor) => !clavesB.has(normalizarValor(valor, ajustes))), ajustes);
  if (operacion === 'solo-b') return valoresUnicos(valoresB.filter((valor) => !clavesA.has(normalizarValor(valor, ajustes))), ajustes);

  const valoresCombinados = [...valoresA, ...valoresB];
  const frecuencias = new Map();
  for (const valor of valoresCombinados) {
    const clave = normalizarValor(valor, ajustes);
    frecuencias.set(clave, (frecuencias.get(clave) ?? 0) + 1);
  }
  return valoresUnicos(valoresCombinados.filter((valor) => frecuencias.get(normalizarValor(valor, ajustes)) > 1), ajustes);
}