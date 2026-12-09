// SPDX-License-Identifier: AGPL-3.0-only
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { convertirTokensDiseno } from './logica.js';

const TOKENS = '{"color":{"primario":"#ff0000","fondo":"#fff"},"espacio":{"base":4}}';

describe('DIS-30 convertirTokensDiseno', () => {
  test('aplana tokens anidados a custom properties CSS en kebab-case', () => {
    assert.equal(
      convertirTokensDiseno(TOKENS, 'css'),
      ':root {\n  --color-primario: #ff0000;\n  --color-fondo: #fff;\n  --espacio-base: 4;\n}',
    );
  });

  test('genera variables SCSS', () => {
    assert.equal(convertirTokensDiseno('{"colorPrimario":"red"}', 'scss'), '$color-primario: red;');
  });

  test('escapa valores JavaScript con JSON.stringify', () => {
    const resultado = convertirTokensDiseno('{"texto":{"aviso":"Dijo \\"hola\\""}}', 'javascript');
    assert.match(resultado, /"texto-aviso": "Dijo \\"hola\\""/);
  });

  test('rechaza JSON inválido y raíces que no sean objetos', () => {
    assert.throws(() => convertirTokensDiseno('{', 'css'), { codigo: 'JSON_INVALIDO' });
    assert.throws(() => convertirTokensDiseno('[]', 'css'), { codigo: 'TOKENS_OBJETO' });
  });

  test('rechaza valores no escalares, nombres no válidos y colisiones', () => {
    assert.throws(() => convertirTokensDiseno('{"color":["rojo"]}', 'css'), { codigo: 'TOKENS_VALOR' });
    assert.throws(() => convertirTokensDiseno('{"東京":1}', 'css'), { codigo: 'TOKENS_NOMBRE' });
    assert.throws(() => convertirTokensDiseno('{"colorPrimario":"red","color":{"primario":"blue"}}', 'css'), {
      codigo: 'TOKENS_DUPLICADO',
    });
  });

  test('rechaza valores CSS que contienen sintaxis de inyección', () => {
    assert.throws(() => convertirTokensDiseno('{"color":"red; --malo: yes"}', 'css'), { codigo: 'TOKENS_CSS_INSEGURO' });
    assert.throws(() => convertirTokensDiseno('{"color":"red; $malo: 1"}', 'scss'), { codigo: 'TOKENS_CSS_INSEGURO' });
  });

  test('rechaza formatos y límites no admitidos', () => {
    assert.throws(() => convertirTokensDiseno('{}', 'json'), { codigo: 'TOKENS_FORMATO' });
    assert.throws(() => convertirTokensDiseno(JSON.stringify(Object.fromEntries(Array.from({ length: 501 }, (_, i) => [`x${i}`, i]))), 'css'), { codigo: 'TOKENS_LIMITE' });
  });
});