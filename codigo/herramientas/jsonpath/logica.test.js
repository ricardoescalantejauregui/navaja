// SPDX-License-Identifier: AGPL-3.0-only
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { consultarJsonPath } from './logica.js';

describe('DEV-35 consultarJsonPath', () => {
  test('consulta propiedades e índices de arreglos con sus rutas', () => {
    assert.deepEqual(consultarJsonPath('{"items":[{"id":1},{"id":2}]}', '$.items[*].id'), [
      { ruta: '$.items[0].id', valor: 1 },
      { ruta: '$.items[1].id', valor: 2 },
    ]);
  });

  test('admite propiedades entre corchetes con espacios', () => {
    assert.deepEqual(consultarJsonPath('{"nombre completo":"Ana"}', "$['nombre completo']"), [
      { ruta: '$["nombre completo"]', valor: 'Ana' },
    ]);
    assert.deepEqual(consultarJsonPath('{"nombre completo":"Ana"}', '$["nombre completo"]'), [
      { ruta: '$["nombre completo"]', valor: 'Ana' },
    ]);
  });

  test('consulta índices de arreglo y devuelve vacío para un índice inexistente', () => {
    const json = '{"items":[{"id":1}]}';
    assert.deepEqual(consultarJsonPath(json, '$.items[0].id'), [{ ruta: '$.items[0].id', valor: 1 }]);
    assert.deepEqual(consultarJsonPath(json, '$.items[3]'), []);
  });

  test('admite el comodín con punto en objetos y arreglos', () => {
    assert.equal(consultarJsonPath('{"a":1,"b":2}', '$.*').length, 2);
  });

  test('busca propiedades con descenso recursivo', () => {
    assert.deepEqual(consultarJsonPath('{"uno":{"id":1},"dos":[{"id":2}]}', '$..id'), [
      { ruta: '$.uno.id', valor: 1 },
      { ruta: '$.dos[0].id', valor: 2 },
    ]);
  });

  test('aplica filtros simples con booleanos, números y cadenas', () => {
    const json = '{"items":[{"activo":true,"nombre":"Ana","edad":20},{"activo":false,"nombre":"Beto","edad":30},{"activo":true,"nombre":"Ciro","edad":15}]}';
    assert.deepEqual(consultarJsonPath(json, '$.items[?(@.activo == true)].nombre').map(({ valor }) => valor), ['Ana', 'Ciro']);
    assert.deepEqual(consultarJsonPath(json, '$.items[?(@.edad == 30)].nombre').map(({ valor }) => valor), ['Beto']);
    assert.deepEqual(consultarJsonPath(json, "$.items[?(@.nombre == 'Ana')].edad").map(({ valor }) => valor), [20]);
  });

  test('admite descenso recursivo con comodín y ruta raíz', () => {
    assert.equal(consultarJsonPath('{"a":1,"b":{"c":2}}', '$').length, 1);
    assert.equal(consultarJsonPath('{"a":1,"b":{"c":2}}', '$..*').length, 3);
  });

  test('devuelve una lista vacía si no hay coincidencias', () => {
    assert.deepEqual(consultarJsonPath('{"a":1}', '$.b'), []);
  });

  test('rechaza JSON o expresiones no válidas', () => {
    assert.throws(() => consultarJsonPath('{', '$'), { codigo: 'JSON_INVALIDO' });
    for (const expresion of ['items', '$..', '$[', '$.items[?(@.x > 1)]', '$.items[?(@.x == <)]', '$foo', "$['sin cerrar]"]) {
      assert.throws(() => consultarJsonPath('{}', expresion), { codigo: 'JSONPATH_EXPRESION_INVALIDA' });
    }
  });
});