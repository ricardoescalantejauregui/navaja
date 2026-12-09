// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';

const SENTIDOS_ADMITIDOS = new Set(['json-csv', 'csv-json']);
const SEPARADORES_ADMITIDOS = new Set([',', ';', '\t']);

function parsearCsv(texto, separador) {
  const filas = [];
  let fila = [];
  let celda = '';
  let entreComillas = false;
  let despuesDeComillas = false;
  let filaIniciada = false;

  function guardarFila() {
    const valores = [...fila, celda];
    if (valores.length > 1 || valores[0] !== '') filas.push(valores);
    fila = [];
    celda = '';
    filaIniciada = false;
    despuesDeComillas = false;
  }

  for (let indice = 0; indice < texto.length; indice += 1) {
    const caracter = texto[indice];
    if (entreComillas) {
      if (caracter === '"' && texto[indice + 1] === '"') {
        celda += '"';
        indice += 1;
      } else if (caracter === '"') {
        entreComillas = false;
        despuesDeComillas = true;
      } else {
        celda += caracter;
        filaIniciada = true;
      }
    } else if (despuesDeComillas) {
      if (caracter === separador) {
        fila.push(celda);
        celda = '';
        filaIniciada = true;
        despuesDeComillas = false;
      } else if (caracter === '\n' || caracter === '\r') {
        guardarFila();
        if (caracter === '\r' && texto[indice + 1] === '\n') indice += 1;
      } else {
        throw new ErrorHerramienta('CSV_INVALIDO');
      }
    } else if (caracter === '"') {
      if (celda !== '') throw new ErrorHerramienta('CSV_INVALIDO');
      entreComillas = true;
      filaIniciada = true;
    } else if (caracter === separador) {
      fila.push(celda);
      celda = '';
      filaIniciada = true;
    } else if (caracter === '\n' || caracter === '\r') {
      guardarFila();
      if (caracter === '\r' && texto[indice + 1] === '\n') indice += 1;
    } else {
      celda += caracter;
      filaIniciada = true;
    }
  }

  if (entreComillas) throw new ErrorHerramienta('CSV_INVALIDO');
  if (filaIniciada || fila.length > 0 || celda !== '') guardarFila();
  return filas;
}

function normalizarValor(valor) {
  if (valor === null) return 'null';
  if (typeof valor === 'object') return JSON.stringify(valor);
  return String(valor);
}

function escaparCsv(valor, separador) {
  const texto = String(valor);
  if (texto.includes(separador) || /["\r\n]/u.test(texto)) return `"${texto.replaceAll('"', '""')}"`;
  return texto;
}

function convertirJsonACsv(texto, separador) {
  let valores;
  try {
    valores = JSON.parse(texto);
  } catch {
    throw new ErrorHerramienta('JSON_INVALIDO');
  }
  if (!Array.isArray(valores) || valores.some((valor) => valor === null || Array.isArray(valor) || typeof valor !== 'object')) {
    throw new ErrorHerramienta('JSON_ARREGLO_REQUERIDO');
  }
  if (valores.length === 0) return '';

  const encabezados = [...new Set(valores.flatMap((valor) => Object.keys(valor)))];
  if (encabezados.length === 0) throw new ErrorHerramienta('JSON_ARREGLO_REQUERIDO');
  const filas = [
    encabezados,
    ...valores.map((valor) => encabezados.map((encabezado) =>
      Object.hasOwn(valor, encabezado) ? normalizarValor(valor[encabezado]) : '',
    )),
  ];
  return filas.map((fila) => fila.map((celda) => escaparCsv(celda, separador)).join(separador)).join('\n');
}

function convertirCsvAJson(texto, separador) {
  const filas = parsearCsv(texto, separador);
  if (filas.length === 0 || filas[0].length === 0 || filas[0].every((celda) => celda === '')) {
    throw new ErrorHerramienta('CSV_ENCABEZADOS');
  }
  const encabezados = filas.shift();
  if (new Set(encabezados).size !== encabezados.length) throw new ErrorHerramienta('CSV_ENCABEZADO_DUPLICADO');
  if (filas.some((fila) => fila.length !== encabezados.length)) throw new ErrorHerramienta('CSV_COLUMNAS');

  const objetos = filas.map((fila) => Object.fromEntries(encabezados.map((encabezado, indice) => [encabezado, fila[indice]])));
  return JSON.stringify(objetos, null, 2);
}

export function convertirJsonCsv(texto, sentido, separador = ',') {
  if (!SENTIDOS_ADMITIDOS.has(sentido)) throw new ErrorHerramienta('JSON_CSV_SENTIDO', { sentido });
  if (!SEPARADORES_ADMITIDOS.has(separador)) throw new ErrorHerramienta('CSV_SEPARADOR');
  return sentido === 'json-csv'
    ? convertirJsonACsv(texto, separador)
    : convertirCsvAJson(texto, separador);
}