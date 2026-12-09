// SPDX-License-Identifier: AGPL-3.0-only
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { convertirJsonATipos } from './logica.js';

const JSON_CON_OBJETOS = JSON.stringify({
  usuario: { nombre: 'Ada', edad: 36 },
  pedidos: [
    { id: 1, nota: 'urgente' },
    { id: 2 },
  ],
});

describe('DEV-26 convertirJsonATipos', () => {
  test('genera interfaces TypeScript para objetos anidados y arrays de objetos', () => {
    const resultado = convertirJsonATipos(JSON_CON_OBJETOS, 'typescript');
    assert.match(resultado, /export interface Root\s*\{/);
    assert.match(resultado, /export interface RootUsuario\s*\{/);
    assert.match(resultado, /export interface RootPedidosElemento\s*\{/);
    assert.match(resultado, /nota\?: string;/);
    assert.match(resultado, /pedidos: Array<RootPedidosElemento>;/);
  });

  test('genera clases C# y declara colecciones de modelos', () => {
    const resultado = convertirJsonATipos(JSON_CON_OBJETOS, 'csharp');
    assert.match(resultado, /public class RootUsuario/);
    assert.match(resultado, /public class RootPedidosElemento/);
    assert.match(resultado, /public List<RootPedidosElemento> Pedidos \{ get; set; \} = new\(\);/);
    assert.match(resultado, /public string\? Nota \{ get; set; \}/);
  });

  test('genera modelos Pydantic con listas y campos opcionales', () => {
    const resultado = convertirJsonATipos(JSON_CON_OBJETOS, 'pydantic');
    assert.match(resultado, /class RootUsuario\(BaseModel\):/);
    assert.match(resultado, /class RootPedidosElemento\(BaseModel\):/);
    assert.match(resultado, /pedidos: List\[RootPedidosElemento\]/);
    assert.match(resultado, /nota: Optional\[str\] = None/);
  });

  test('preserva campos con nombres no válidos como identificadores TypeScript', () => {
    const resultado = convertirJsonATipos('{"nombre-completo":"Ana"}', 'typescript');
    assert.match(resultado, /"nombre-completo": string;/);
  });

  test('emite unknown para arreglos vacíos y tipos JSON nulos', () => {
    const resultado = convertirJsonATipos('{"elementos":[],"dato":null}', 'typescript');
    assert.match(resultado, /elementos: Array<unknown>;/);
    assert.match(resultado, /dato: null;/);
  });

  test('combina tipos heterogéneos en arreglos para los tres destinos', () => {
    const texto = '{"valores":[1,"x",null,{"id":true},["a"]]}';
    const typescript = convertirJsonATipos(texto, 'typescript');
    const csharp = convertirJsonATipos(texto, 'csharp');
    const pydantic = convertirJsonATipos(texto, 'pydantic');
    assert.match(typescript, /Array<number \| string \| null \| RootValoresElemento \| Array<string>>/);
    assert.match(csharp, /List<object> Valores/);
    assert.match(pydantic, /Union\[float, str, None, RootValoresElemento, List\[str\]\]/);
  });

  test('combina tipos de elemento en arreglos anidados', () => {
    const texto = '{"items":[{"valores":[1]},{"valores":["x"]}]}';
    const resultado = convertirJsonATipos(texto, 'typescript');
    assert.match(resultado, /valores: Array<number \| string>;/);
  });

  test('traduce valores booleanos y arreglos desconocidos en los destinos', () => {
    const texto = '{"activo":true,"vacio":[]}';
    const csharp = convertirJsonATipos(texto, 'csharp');
    const pydantic = convertirJsonATipos(texto, 'pydantic');
    assert.match(csharp, /public bool Activo \{ get; set; \}/);
    assert.match(csharp, /public List<object> Vacio \{ get; set; \} = new\(\);/);
    assert.match(pydantic, /vacio: List\[Any\]/);
  });

  test('desambigua nombres de modelos y propiedades normalizados', () => {
    const texto = '{"foo-bar":{"dato":1},"foo_bar":{"dato":2}}';
    const resultado = convertirJsonATipos(texto, 'csharp');
    assert.match(resultado, /class RootFooBar\s/);
    assert.match(resultado, /class RootFooBar2\s/);
    assert.match(resultado, /FooBar2 \{ get; set; \}/);
  });

  test('genera modelos válidos para objetos vacíos', () => {
    assert.equal(convertirJsonATipos('{}', 'typescript'), 'export interface Root {\n\n}');
    assert.match(convertirJsonATipos('{}', 'pydantic'), /class Root\(BaseModel\):\n    pass/);
  });

  test('rechaza JSON mal formado', () => {
    assert.throws(() => convertirJsonATipos('{"nombre":}', 'typescript'), {
      codigo: 'JSON_INVALIDO',
    });
  });

  test('rechaza valores raíz que no sean objetos', () => {
    for (const texto of ['null', '[]', '"texto"', '42']) {
      assert.throws(() => convertirJsonATipos(texto, 'typescript'), {
        codigo: 'JSON_OBJETO_REQUERIDO',
      });
    }
  });

  test('rechaza formatos de salida no admitidos', () => {
    assert.throws(() => convertirJsonATipos('{}', 'kotlin'), {
      codigo: 'FORMATO_NO_ADMITIDO',
      datos: { formato: 'kotlin' },
    });
  });
});