// SPDX-License-Identifier: AGPL-3.0-only
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { compararListas } from './logica.js';

const listaA = 'manzana\npera\npera';
const listaB = 'pera\nuvas';

describe('DEV-30 compararListas', () => {
  test('calcula la unión en orden de primera aparición', () => {
    assert.deepEqual(compararListas(listaA, listaB, 'union'), ['manzana', 'pera', 'uvas']);
  });

  test('calcula la intersección sin repetir valores', () => {
    assert.deepEqual(compararListas(listaA, listaB, 'interseccion'), ['pera']);
  });

  test('devuelve los valores exclusivos de cada lista', () => {
    assert.deepEqual(compararListas(listaA, listaB, 'solo-a'), ['manzana']);
    assert.deepEqual(compararListas(listaA, listaB, 'solo-b'), ['uvas']);
  });

  test('devuelve elementos repetidos entre las dos listas una sola vez', () => {
    assert.deepEqual(compararListas(listaA, listaB, 'duplicados'), ['pera']);
  });

  test('ignora mayúsculas y minúsculas al comparar', () => {
    assert.deepEqual(compararListas('Casa Azul', 'casa azul', 'interseccion', { ignorarMayusculas: true }), ['Casa Azul']);
  });

  test('ignora los espacios internos al comparar', () => {
    assert.deepEqual(compararListas('Casa Azul', 'CasaAzul', 'interseccion', { ignorarEspacios: true }), ['Casa Azul']);
  });

  test('ignora líneas vacías y devuelve una lista vacía para entradas sin valores', () => {
    assert.deepEqual(compararListas('\n\n', 'uno\n\n', 'union'), ['uno']);
    assert.deepEqual(compararListas('', '', 'duplicados'), []);
  });

  test('rechaza operaciones no admitidas', () => {
    assert.throws(() => compararListas('a', 'b', 'diferencia'), {
      codigo: 'OPERACION_NO_ADMITIDA',
      datos: { operacion: 'diferencia' },
    });
  });
});