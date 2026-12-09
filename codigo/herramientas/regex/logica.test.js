// SPDX-License-Identifier: AGPL-3.0-only
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { probarRegex } from './logica.js';

describe('DEV-28 probarRegex', () => {
  test('devuelve coincidencias, posiciones, grupos y reemplazo', () => {
    assert.deepEqual(probarRegex('(\\w+)-(\\d+)', 'g', 'abc-12 xy-3', '[$1:$2]'), {
      texto: 'abc-12 xy-3',
      coincidencias: [
        { valor: 'abc-12', inicio: 0, fin: 6, grupos: ['abc', '12'], gruposNombrados: {} },
        { valor: 'xy-3', inicio: 7, fin: 11, grupos: ['xy', '3'], gruposNombrados: {} },
      ],
      reemplazo: '[abc:12] [xy:3]',
    });
  });

  test('aplica las banderas de JavaScript, incluidas las banderas Unicode', () => {
    const resultado = probarRegex('ñ', 'giu', 'Ñ ñ', 'x');
    assert.equal(resultado.coincidencias.length, 2);
    assert.equal(resultado.reemplazo, 'x x');
  });

  test('muestra grupos nombrados y grupos sin coincidencia', () => {
    const resultado = probarRegex('(?<letras>[a-z]+)(?:-(?<numero>\\d+))?', 'g', 'uno dos-2', '[$<letras>:$<numero>]');
    assert.deepEqual(resultado.coincidencias[0].gruposNombrados, { letras: 'uno', numero: undefined });
    assert.equal(resultado.reemplazo, '[uno:] [dos:2]');
  });

  test('respeta la ausencia de la bandera global al reemplazar', () => {
    const resultado = probarRegex('a', 'i', 'Ana ama a Ana', 'x');
    assert.equal(resultado.coincidencias.length, 1);
    assert.equal(resultado.reemplazo, 'xna ama a Ana');
  });

  test('maneja coincidencias vacías globales sin entrar en un ciclo', () => {
    const resultado = probarRegex('', 'g', 'a', '-');
    assert.deepEqual(resultado.coincidencias.map(({ inicio, fin }) => [inicio, fin]), [[0, 0], [1, 1]]);
    assert.equal(resultado.reemplazo, '-a-');
  });

  test('avanza por puntos de código Unicode al buscar coincidencias vacías', () => {
    const resultado = probarRegex('', 'gu', '😀', '-');
    assert.deepEqual(resultado.coincidencias.map(({ inicio, fin }) => [inicio, fin]), [[0, 0], [2, 2]]);
    assert.equal(resultado.reemplazo, '-😀-');
  });

  test('devuelve cero coincidencias y el texto original si el reemplazo está vacío', () => {
    const resultado = probarRegex('z+', 'g', 'abc', '');
    assert.deepEqual(resultado.coincidencias, []);
    assert.equal(resultado.reemplazo, 'abc');
  });

  test('rechaza un patrón vacío si no se proporciona un texto de patrón', () => {
    assert.throws(() => probarRegex(null, 'g', 'abc', ''), { codigo: 'REGEX_PATRON_REQUERIDO' });
  });

  test('rechaza sintaxis y banderas no válidas', () => {
    assert.throws(() => probarRegex('[', 'g', 'abc', ''), { codigo: 'REGEX_INVALIDA' });
    assert.throws(() => probarRegex('a', 'gg', 'abc', ''), { codigo: 'REGEX_INVALIDA' });
  });
});