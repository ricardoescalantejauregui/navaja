// SPDX-License-Identifier: AGPL-3.0-only
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { procesarTexto } from './logica.js';

describe('DEV-32 procesarTexto', () => {
  test('cuenta grafemas, palabras y líneas con Intl.Segmenter', () => {
    assert.deepEqual(procesarTexto('e\u0301 😀\nA', 'contar'), {
      caracteres: 5,
      palabras: 2,
      lineas: 2,
    });
  });

  test('devuelve conteos en cero para una entrada vacía', () => {
    assert.deepEqual(procesarTexto('', 'contar'), {
      caracteres: 0,
      palabras: 0,
      lineas: 0,
    });
  });

  test('ordena las líneas con reglas locales sin alterar su contenido', () => {
    assert.equal(procesarTexto('zeta\nMango\nalfa', 'ordenar'), 'alfa\nMango\nzeta');
  });

  test('elimina líneas duplicadas y conserva la primera aparición', () => {
    assert.equal(procesarTexto('uno\ndos\nuno\ndos\ntres', 'quitar-duplicados'), 'uno\ndos\ntres');
  });

  test('transforma a camelCase, snake_case, kebab-case, PascalCase y título', () => {
    const texto = '¡Hola, Mañana Ñu!';
    assert.equal(procesarTexto(texto, 'cambiar-caso', 'camel'), 'holaMañanaÑu');
    assert.equal(procesarTexto(texto, 'cambiar-caso', 'snake'), 'hola_mañana_ñu');
    assert.equal(procesarTexto(texto, 'cambiar-caso', 'kebab'), 'hola-mañana-ñu');
    assert.equal(procesarTexto(texto, 'cambiar-caso', 'pascal'), 'HolaMañanaÑu');
    assert.equal(procesarTexto(texto, 'cambiar-caso', 'titulo'), 'Hola Mañana Ñu');
  });

  test('rechaza acciones y formatos no admitidos', () => {
    assert.throws(() => procesarTexto('texto', 'resumir'), {
      codigo: 'ACCION_NO_ADMITIDA',
      datos: { accion: 'resumir' },
    });
    assert.throws(() => procesarTexto('texto', 'cambiar-caso', 'mayusculas'), {
      codigo: 'FORMATO_NO_ADMITIDO',
      datos: { formato: 'mayusculas' },
    });
  });

  test('informa si Intl.Segmenter no está disponible para contar o cambiar el caso', () => {
    assert.throws(() => procesarTexto('texto', 'contar', undefined, null), {
      codigo: 'SEGMENTER_NO_DISPONIBLE',
    });
    assert.throws(() => procesarTexto('texto', 'cambiar-caso', 'camel', null), {
      codigo: 'SEGMENTER_NO_DISPONIBLE',
    });
  });
});