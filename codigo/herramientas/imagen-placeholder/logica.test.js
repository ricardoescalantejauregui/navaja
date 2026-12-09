// SPDX-License-Identifier: AGPL-3.0-only
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { generarSvgMarcador, prepararMarcador } from './logica.js';

describe('DIS-28 prepararMarcador', () => {
  test('establece el texto por defecto con ancho×alto', () => {
    assert.deepEqual(prepararMarcador(320, 180, '#abc', ''), {
      ancho: 320,
      alto: 180,
      color: '#AABBCC',
      texto: '320×180',
    });
  });

  test('rechaza dimensiones inválidas o de más de 16 megapíxeles', () => {
    for (const [ancho, alto] of [[0, 10], [4097, 1], [4096, 4096], [1.5, 2]]) {
      assert.throws(() => prepararMarcador(ancho, alto, '#fff', ''), { codigo: 'MARCADOR_DIMENSIONES' });
    }
  });

  test('rechaza colores inválidos y textos de más de 500 caracteres', () => {
    assert.throws(() => prepararMarcador(10, 10, 'rojo', ''), { codigo: 'MARCADOR_COLOR' });
    assert.throws(() => prepararMarcador(10, 10, '#fff', 'x'.repeat(501)), { codigo: 'MARCADOR_TEXTO' });
  });
});

describe('DIS-28 generarSvgMarcador', () => {
  test('genera SVG con dimensiones, fondo y texto escapado', () => {
    const marcador = prepararMarcador(100, 50, '#123456', '<img>&');
    const svg = generarSvgMarcador(marcador);
    assert.match(svg, /width="100" height="50" viewBox="0 0 100 50"/);
    assert.match(svg, /fill="#123456"/);
    assert.match(svg, /&lt;img&gt;&amp;/);
    assert.doesNotMatch(svg, /<img>/);
  });
});