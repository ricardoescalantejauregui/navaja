// SPDX-License-Identifier: AGPL-3.0-only
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { validarJsonEsquema } from './logica.js';

describe('DEV-04 validarJsonEsquema', () => {
  test('valida tipo, propiedades requeridas, enum, mínimo, máximo y patrón', () => {
    const json = '{"nombre":"Ana","edad":30,"rol":"admin","correo":"ana@example.test"}';
    const esquema = JSON.stringify({
      type: 'object',
      required: ['nombre', 'edad', 'rol', 'correo'],
      properties: {
        nombre: { type: 'string' },
        edad: { type: 'integer', minimum: 18, maximum: 120 },
        rol: { enum: ['admin', 'usuario'] },
        correo: { type: 'string', pattern: '^[^@]+@[^@]+\\.[^@]+$' },
      },
    });
    assert.deepEqual(validarJsonEsquema(json, esquema), { valido: true, errores: [], erroresTruncados: false });
  });

  test('devuelve rutas de propiedades requeridas y tipos inválidos', () => {
    const resultado = validarJsonEsquema('{"edad":"muchos"}', '{"type":"object","required":["nombre"],"properties":{"edad":{"type":"integer"}}}');
    assert.deepEqual(resultado.errores, [
      { ruta: '$.nombre', codigo: 'PROPIEDAD_REQUERIDA', datos: { propiedad: 'nombre' } },
      { ruta: '$.edad', codigo: 'TIPO_INCORRECTO', datos: { esperado: 'integer', actual: 'string' } },
    ]);
    assert.equal(resultado.valido, false);
  });

  test('valida elementos de arreglos con mínimo, máximo y enum', () => {
    const esquema = '{"type":"array","items":{"type":"integer","minimum":2,"maximum":5,"enum":[2,3,4,5]}}';
    const resultado = validarJsonEsquema('[1,6,"x"]', esquema);
    assert.deepEqual(resultado.errores.map(({ ruta, codigo }) => [ruta, codigo]), [
      ['$[0]', 'ENUM_NO_ADMITIDO'],
      ['$[0]', 'MINIMO'],
      ['$[1]', 'ENUM_NO_ADMITIDO'],
      ['$[1]', 'MAXIMO'],
      ['$[2]', 'TIPO_INCORRECTO'],
    ]);
  });

  test('valida type como una lista de tipos admitidos', () => {
    assert.equal(validarJsonEsquema('null', '{"type":["string","null"]}').valido, true);
    assert.equal(validarJsonEsquema('false', '{"type":["string","null"]}').valido, false);
  });

  test('valida esquemas estructuralmente y clasifica objetos', () => {
    for (const esquema of [
      '{"type":3}',
      '{"required":"nombre"}',
      '{"required":[1]}',
      '{"enum":"a"}',
      '{"minimum":"1"}',
      '{"maximum":null}',
      '{"pattern":3}',
    ]) {
      assert.throws(() => validarJsonEsquema('{}', esquema), { codigo: 'ESQUEMA_INVALIDO' });
    }
    assert.deepEqual(validarJsonEsquema('{}', '{"type":"string"}').errores[0].datos, {
      esperado: 'string',
      actual: 'object',
    });
  });

  test('compara valores enum compuestos sin depender del orden de sus claves', () => {
    assert.equal(validarJsonEsquema('{"a":1,"b":2}', '{"enum":[{"b":2,"a":1}]}').valido, true);
    assert.equal(validarJsonEsquema('[1,2]', '{"enum":[[1,2]]}').valido, true);
  });

  test('informa cadenas que no coinciden con pattern', () => {
    const resultado = validarJsonEsquema('"sin-espacios"', '{"type":"string","pattern":"\\\\s"}');
    assert.deepEqual(resultado.errores.map(({ codigo }) => codigo), ['PATRON_NO_COINCIDE']);
  });

  test('limita el informe a 100 errores y marca que se truncó', () => {
    const propiedades = Object.fromEntries(Array.from({ length: 120 }, (_, indice) => [`campo${indice}`, { type: 'string' }]));
    const esquema = JSON.stringify({ type: 'object', required: Object.keys(propiedades), properties: propiedades });
    const resultado = validarJsonEsquema('{}', esquema);
    assert.equal(resultado.errores.length, 100);
    assert.equal(resultado.erroresTruncados, true);

    const propiedadesInvalidas = Object.fromEntries(Array.from({ length: 101 }, (_, indice) => [`campo${indice}`, { type: 'string' }]));
    const valoresInvalidos = Object.fromEntries(Array.from({ length: 101 }, (_, indice) => [`campo${indice}`, indice]));
    const truncadoEnPropiedades = validarJsonEsquema(JSON.stringify(valoresInvalidos), JSON.stringify({ properties: propiedadesInvalidas }));
    assert.equal(truncadoEnPropiedades.errores.length, 100);
    assert.equal(truncadoEnPropiedades.erroresTruncados, true);
  });

  test('rechaza JSON, esquemas, palabras clave y patrones inválidos', () => {
    assert.throws(() => validarJsonEsquema('{', '{}'), { codigo: 'JSON_INVALIDO' });
    assert.throws(() => validarJsonEsquema('{}', '{'), { codigo: 'ESQUEMA_JSON_INVALIDO' });
    assert.throws(() => validarJsonEsquema('{}', '[]'), { codigo: 'ESQUEMA_OBJETO_REQUERIDO' });
    assert.throws(() => validarJsonEsquema('{}', '{"additionalProperties":false}'), { codigo: 'ESQUEMA_CLAVE_NO_ADMITIDA' });
    assert.throws(() => validarJsonEsquema('"a"', '{"type":"string","pattern":"["}'), { codigo: 'ESQUEMA_PATRON_INVALIDO' });
  });
});