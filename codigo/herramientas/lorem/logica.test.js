// SPDX-License-Identifier: AGPL-3.0-only
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { generarLorem } from './logica.js';

function contarPalabras(texto) {
  return texto.match(/\p{L}+/gu)?.length ?? 0;
}

function contarFrases(texto) {
  return texto.match(/[.!?](?=\s|$)/g)?.length ?? 0;
}

describe('DEV-24 generarLorem', () => {
  test('genera la cantidad exacta de palabras en latín', () => {
    assert.equal(contarPalabras(generarLorem(17, 'palabras', 'latin')), 17);
  });

  test('genera la cantidad exacta de palabras en español con acentos', () => {
    assert.equal(contarPalabras(generarLorem(19, 'palabras', 'espanol')), 19);
  });

  test('genera exactamente la cantidad de frases solicitada', () => {
    assert.equal(contarFrases(generarLorem(4, 'frases', 'espanol')), 4);
    assert.equal(contarFrases(generarLorem(7, 'frases', 'latin')), 7);
  });

  test('genera exactamente la cantidad de párrafos solicitada', () => {
    assert.equal(generarLorem(3, 'parrafos', 'latin').split('\n\n').length, 3);
  });

  test('admite una unidad mínima y el límite máximo', () => {
    assert.equal(contarPalabras(generarLorem(1, 'palabras', 'latin')), 1);
    assert.equal(contarPalabras(generarLorem(1000, 'palabras', 'espanol')), 1000);
  });

  test('rechaza cantidades que no son enteros entre 1 y 1000', () => {
    for (const cantidad of [0, -1, 1.5, 1001, Number.NaN, '3']) {
      assert.throws(() => generarLorem(cantidad, 'palabras', 'latin'), {
        codigo: 'CANTIDAD_INVALIDA',
      });
    }
  });

  test('rechaza unidades e idiomas no admitidos', () => {
    assert.throws(() => generarLorem(1, 'lineas', 'latin'), {
      codigo: 'UNIDAD_NO_ADMITIDA',
      datos: { unidad: 'lineas' },
    });
    assert.throws(() => generarLorem(1, 'palabras', 'ingles'), {
      codigo: 'IDIOMA_NO_ADMITIDO',
      datos: { idioma: 'ingles' },
    });
  });
});