// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';

const MODOS_ADMITIDOS = new Set(['csv', 'tabuladores']);
const ALINEACIONES_ADMITIDAS = new Set(['automatica', 'izquierda', 'centrada', 'derecha']);
const ALINEACIONES_CSV = new Set(['left', 'center', 'right']);
const MARCADORES_ALINEACION = { left: ':---', center: ':---:', right: '---:' };
const MARCADORES_GLOBALES = { izquierda: ':---', centrada: ':---:', derecha: '---:' };

function parsearFilas(texto, separador) {
  if (texto === '') return [];
  const filas = [];
  let fila = [];
  let celda = '';
  let entreComillas = false;

  for (let indice = 0; indice < texto.length; indice += 1) {
    const caracter = texto[indice];
    if (entreComillas) {
      if (caracter === '"' && texto[indice + 1] === '"') {
        celda += '"';
        indice += 1;
      } else if (caracter === '"') {
        entreComillas = false;
      } else {
        celda += caracter;
      }
    } else if (caracter === '"' && celda === '') {
      entreComillas = true;
    } else if (caracter === separador) {
      fila.push(celda);
      celda = '';
    } else if (caracter === '\n' || caracter === '\r') {
      fila.push(celda);
      filas.push(fila);
      fila = [];
      celda = '';
      if (caracter === '\r' && texto[indice + 1] === '\n') indice += 1;
    } else {
      celda += caracter;
    }
  }

  if (entreComillas) throw new ErrorHerramienta('CSV_COMILLAS');
  if (celda !== '' || fila.length > 0) {
    fila.push(celda);
    filas.push(fila);
  }
  return filas;
}

function obtenerAlineaciones(filas, cantidadColumnas, alineacion) {
  if (alineacion !== 'automatica') return Array(cantidadColumnas).fill(MARCADORES_GLOBALES[alineacion]);

  const primeraFila = filas[0];
  const contieneAlineacion = primeraFila?.length === cantidadColumnas
    && primeraFila.every((celda) => ALINEACIONES_CSV.has(celda.trim().toLowerCase()));
  if (contieneAlineacion) {
    filas.shift();
    return primeraFila.map((celda) => MARCADORES_ALINEACION[celda.trim().toLowerCase()]);
  }
  return Array(cantidadColumnas).fill(':---');
}

function escaparCelda(valor) {
  return String(valor)
    .replaceAll('\\', '\\\\')
    .replaceAll('|', '\\|')
    .replace(/\r\n|\r|\n/g, '<br>');
}

function crearFilaMarkdown(celdas) {
  return `| ${celdas.map(escaparCelda).join(' | ')} |`;
}

export function generarTablaMarkdown(texto, modo = 'csv', alineacion = 'automatica') {
  if (!MODOS_ADMITIDOS.has(modo)) throw new ErrorHerramienta('TABLA_MODO', { modo });
  if (!ALINEACIONES_ADMITIDAS.has(alineacion)) throw new ErrorHerramienta('TABLA_ALINEACION', { alineacion });

  const separador = modo === 'csv' ? ',' : '\t';
  const filas = parsearFilas(texto, separador);
  if (filas.length === 0 || filas[0].every((celda) => celda.trim() === '')) return '';

  const encabezadosOriginales = filas.shift();
  const cantidadColumnas = Math.max(encabezadosOriginales.length, ...filas.map((fila) => fila.length));
  const encabezados = Array.from({ length: cantidadColumnas }, (_, indice) =>
    encabezadosOriginales[indice] ?? `Columna ${indice + 1}`,
  );
  const alineaciones = obtenerAlineaciones(filas, encabezadosOriginales.length, alineacion);
  while (alineaciones.length < cantidadColumnas) alineaciones.push(alineacion === 'automatica' ? ':---' : MARCADORES_GLOBALES[alineacion]);
  const filasNormalizadas = filas.map((fila) =>
    Array.from({ length: cantidadColumnas }, (_, indice) => fila[indice] ?? ''),
  );

  return [crearFilaMarkdown(encabezados), crearFilaMarkdown(alineaciones), ...filasNormalizadas.map(crearFilaMarkdown)].join('\n');
}