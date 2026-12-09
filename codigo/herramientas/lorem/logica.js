// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';

const CORPUS = {
  latin: {
    palabras: [
      'lorem', 'ipsum', 'dolor', 'sit', 'amet', 'consectetur', 'adipiscing', 'elit', 'sed', 'do',
      'eiusmod', 'tempor', 'incididunt', 'ut', 'labore', 'et', 'dolore', 'magna', 'aliqua',
    ],
    frases: [
      'Lorem ipsum dolor sit amet, consectetur adipiscing elit.',
      'Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
      'Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.',
      'Nisi ut aliquip ex ea commodo consequat, duis aute irure dolor.',
      'In reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.',
    ],
  },
  espanol: {
    palabras: [
      'texto', 'de', 'relleno', 'para', 'diseñar', 'interfaces', 'con', 'contenido', 'claro', 'y',
      'útil', 'mientras', 'revisas', 'formas', 'espacios', 'y', 'lectura',
    ],
    frases: [
      'Este texto ayuda a revisar el diseño de una interfaz.',
      'Las palabras muestran cómo se organizan los espacios y la lectura.',
      'Un contenido de ejemplo facilita probar tamaños, colores y formas.',
      'La composición permite evaluar cada pantalla antes de publicar.',
      'El texto ficticio no representa información de una persona real.',
    ],
  },
};

const UNIDADES_ADMITIDAS = new Set(['palabras', 'frases', 'parrafos']);
const IDIOMAS_ADMITIDOS = new Set(Object.keys(CORPUS));

function validarCantidad(cantidad) {
  if (!Number.isInteger(cantidad) || cantidad < 1 || cantidad > 1000) {
    throw new ErrorHerramienta('CANTIDAD_INVALIDA');
  }
}

function capitalizar(texto) {
  return texto.charAt(0).toLocaleUpperCase('es-MX') + texto.slice(1);
}

function generarPalabras(cantidad, palabras) {
  const resultado = Array.from({ length: cantidad }, (_, indice) => palabras[indice % palabras.length]);
  resultado[0] = capitalizar(resultado[0]);
  return `${resultado.join(' ')}.`;
}

function generarFrases(cantidad, frases, inicio = 0) {
  return Array.from({ length: cantidad }, (_, indice) => frases[(inicio + indice) % frases.length]).join(' ');
}

function generarParrafos(cantidad, frases) {
  return Array.from({ length: cantidad }, (_, indice) => generarFrases(3, frases, indice)).join('\n\n');
}

export function generarLorem(cantidad, unidad, idioma) {
  validarCantidad(cantidad);
  if (!UNIDADES_ADMITIDAS.has(unidad)) throw new ErrorHerramienta('UNIDAD_NO_ADMITIDA', { unidad });
  if (!IDIOMAS_ADMITIDOS.has(idioma)) throw new ErrorHerramienta('IDIOMA_NO_ADMITIDO', { idioma });

  const corpus = CORPUS[idioma];
  if (unidad === 'palabras') return generarPalabras(cantidad, corpus.palabras);
  if (unidad === 'frases') return generarFrases(cantidad, corpus.frases);
  return generarParrafos(cantidad, corpus.frases);
}