// SPDX-License-Identifier: AGPL-3.0-only
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { procesarCadena } from './logica.js';

const TEXTO = 'Comillas: " y \'\nBarras: \\\tFin';
const FORMATOS = ['json', 'javascript', 'csharp', 'python', 'sql', 'html', 'url'];

describe('DEV-31 procesarCadena', () => {
  test('escapa y recupera el texto original en todos los formatos', () => {
    for (const formato of FORMATOS) {
      const literal = procesarCadena(TEXTO, 'escapar', formato);
      assert.equal(procesarCadena(literal, 'desescapar', formato), TEXTO);
    }
  });

  test('usa comillas simples y duplica apóstrofos en SQL', () => {
    assert.equal(procesarCadena("It's ready", 'escapar', 'sql'), "'It''s ready'");
    assert.equal(procesarCadena("'It''s ready'", 'desescapar', 'sql'), "It's ready");
  });

  test('escapa separadores Unicode de JavaScript', () => {
    const literal = procesarCadena('a\u2028b\u2029c', 'escapar', 'javascript');
    assert.equal(literal, '"a\\u2028b\\u2029c"');
    assert.equal(procesarCadena(literal, 'desescapar', 'javascript'), 'a\u2028b\u2029c');
  });

  test('escapa entidades HTML y codifica URL conservando la ida y vuelta', () => {
    assert.equal(procesarCadena('<b>\'&</b>', 'escapar', 'html'), '&lt;b&gt;&#39;&amp;&lt;/b&gt;');
    assert.equal(procesarCadena('&lt;b&gt;&#39;&amp;&lt;/b&gt;', 'desescapar', 'html'), '<b>\'&</b>');
    assert.equal(procesarCadena('hola mundo/ñ', 'escapar', 'url'), 'hola%20mundo%2F%C3%B1');
    assert.equal(procesarCadena('hola%20mundo%2F%C3%B1', 'desescapar', 'url'), 'hola mundo/ñ');
    assert.throws(() => procesarCadena('&#x110000;', 'desescapar', 'html'), { codigo: 'LITERAL_INVALIDO' });
  });

  test('rechaza valores JSON que no sean cadenas', () => {
    for (const literal of ['null', '42', 'true', '[]', '{}']) {
      assert.throws(() => procesarCadena(literal, 'desescapar', 'json'), { codigo: 'LITERAL_INVALIDO' });
    }
  });

  test('rechaza literales incompletos y SQL con comillas sin escapar', () => {
    assert.throws(() => procesarCadena('"sin cerrar', 'desescapar', 'json'), { codigo: 'LITERAL_INVALIDO' });
    assert.throws(() => procesarCadena("'It's broken'", 'desescapar', 'sql'), { codigo: 'LITERAL_INVALIDO' });
    assert.throws(() => procesarCadena('%ZZ', 'desescapar', 'url'), { codigo: 'LITERAL_INVALIDO' });
  });

  test('rechaza operaciones y formatos desconocidos', () => {
    assert.throws(() => procesarCadena('texto', 'formatear', 'json'), {
      codigo: 'OPERACION_NO_ADMITIDA',
      datos: { operacion: 'formatear' },
    });
    assert.throws(() => procesarCadena('texto', 'escapar', 'ruby'), {
      codigo: 'FORMATO_NO_ADMITIDO',
      datos: { formato: 'ruby' },
    });
  });
});