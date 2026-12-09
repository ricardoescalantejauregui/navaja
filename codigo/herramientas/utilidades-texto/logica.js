// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';

const ACCIONES_ADMITIDAS = new Set(['contar', 'ordenar', 'quitar-duplicados', 'cambiar-caso']);
const FORMATOS_ADMITIDOS = new Set(['camel', 'snake', 'kebab', 'pascal', 'titulo']);
const IDIOMA = 'es-MX';

function segmentar(texto, granularidad, Segmenter) {
  if (typeof Segmenter !== 'function') throw new ErrorHerramienta('SEGMENTER_NO_DISPONIBLE');
  return Array.from(new Segmenter(IDIOMA, { granularity: granularidad }).segment(texto));
}

function contarTexto(texto, Segmenter) {
  const caracteres = segmentar(texto, 'grapheme', Segmenter).length;
  const palabras = segmentar(texto.normalize('NFC'), 'word', Segmenter).filter(({ isWordLike }) => isWordLike).length;
  const lineas = texto === '' ? 0 : texto.split(/\r\n|\r|\n/).length;
  return { caracteres, palabras, lineas };
}

function ordenarLineas(texto) {
  return texto.split(/\r\n|\r|\n/).sort((primera, segunda) => primera.localeCompare(segunda, IDIOMA, { sensitivity: 'base' })).join('\n');
}

function quitarLineasDuplicadas(texto) {
  return [...new Set(texto.split(/\r\n|\r|\n/))].join('\n');
}

function capitalizar(texto) {
  const [primera, ...resto] = Array.from(texto);
  return `${primera.toLocaleUpperCase(IDIOMA)}${resto.join('')}`;
}

function cambiarCaso(texto, formato, Segmenter) {
  if (!FORMATOS_ADMITIDOS.has(formato)) throw new ErrorHerramienta('FORMATO_NO_ADMITIDO', { formato });
  const palabras = segmentar(texto.normalize('NFC'), 'word', Segmenter)
    .filter(({ isWordLike }) => isWordLike)
    .map(({ segment }) => segment.toLocaleLowerCase(IDIOMA));

  if (formato === 'snake') return palabras.join('_');
  if (formato === 'kebab') return palabras.join('-');
  if (formato === 'titulo') return palabras.map(capitalizar).join(' ');
  if (formato === 'pascal') return palabras.map(capitalizar).join('');
  return palabras.map((palabra, indice) => (indice === 0 ? palabra : capitalizar(palabra))).join('');
}

export function procesarTexto(texto, accion, formato, Segmenter = globalThis.Intl?.Segmenter) {
  if (!ACCIONES_ADMITIDAS.has(accion)) throw new ErrorHerramienta('ACCION_NO_ADMITIDA', { accion });
  if (accion === 'contar') return contarTexto(texto, Segmenter);
  if (accion === 'ordenar') return ordenarLineas(texto);
  if (accion === 'quitar-duplicados') return quitarLineasDuplicadas(texto);
  return cambiarCaso(texto, formato, Segmenter);
}