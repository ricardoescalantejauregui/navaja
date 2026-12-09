// SPDX-License-Identifier: AGPL-3.0-only
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { convertirJsonAYaml, convertirYamlAJson } from './logica.js';

describe('DEV-05 convertirJsonAYaml', () => {
  test('convierte mapas, listas y escalares con sangría de dos espacios', () => {
    const json = '{"proyecto":"Navaja","version":1,"activo":true,"nota":null,"perfiles":["dev","uxui"]}';
    assert.equal(
      convertirJsonAYaml(json),
      'proyecto: Navaja\nversion: 1\nactivo: true\nnota: null\nperfiles:\n  - dev\n  - uxui',
    );
  });

  test('conserva cadenas ambiguas y colecciones vacías en la ida y vuelta', () => {
    const datos = { booleano: 'true', numero: '42', nulo: 'null', mapa: {}, lista: [] };
    assert.deepEqual(JSON.parse(convertirYamlAJson(convertirJsonAYaml(JSON.stringify(datos)))), datos);
  });

  test('conserva caracteres Unicode y signos propios de cadenas', () => {
    const datos = { saludo: '¡Hola, mañana!', etiqueta: 'a: b', color: '#c0ffee' };
    assert.deepEqual(JSON.parse(convertirYamlAJson(convertirJsonAYaml(JSON.stringify(datos)))), datos);
  });

  test('conserva listas de mapas y colecciones anidadas', () => {
    const datos = { equipos: [{ nombre: 'web', tareas: ['crear', 'probar'] }], configuracion: { puerto: 5173 } };
    assert.deepEqual(JSON.parse(convertirYamlAJson(convertirJsonAYaml(JSON.stringify(datos)))), datos);
  });

  test('convierte valores y listas en la raíz', () => {
    assert.equal(convertirJsonAYaml('"Navaja"'), 'Navaja');
    assert.equal(convertirJsonAYaml('[1,{},[]]'), '- 1\n- {}\n- []');
  });

  test('rechaza JSON inválido con un error de dominio', () => {
    assert.throws(() => convertirJsonAYaml('{"activo":true,}'), { codigo: 'JSON_INVALIDO' });
    assert.throws(() => convertirJsonAYaml('{"numero":1e400}'), { codigo: 'JSON_INVALIDO' });
  });
});

describe('DEV-05 convertirYamlAJson', () => {
  test('convierte un mapa con una lista anidada', () => {
    const yaml = 'proyecto: Navaja\nperfiles:\n  - dev\n  - uxui\nactivo: true\nnota: null';
    assert.deepEqual(JSON.parse(convertirYamlAJson(yaml)), {
      proyecto: 'Navaja',
      perfiles: ['dev', 'uxui'],
      activo: true,
      nota: null,
    });
  });

  test('admite comentarios y cadenas entre comillas', () => {
    const yaml = '# Configuración\nnombre: "Navaja" # producto\nmensaje: \'mañana\'\nversion: 1.5';
    assert.deepEqual(JSON.parse(convertirYamlAJson(yaml)), {
      nombre: 'Navaja',
      mensaje: 'mañana',
      version: 1.5,
    });
  });

  test('admite documentos, finales CRLF, comentarios en cadenas y mapas dentro de listas', () => {
    const yaml = '---\r\nequipos:\r\n  - nombre: "web #1"\r\n    activo: false\r\n...';
    assert.deepEqual(JSON.parse(convertirYamlAJson(yaml)), {
      equipos: [{ nombre: 'web #1', activo: false }],
    });
  });

  test('admite colecciones JSON en línea y valores vacíos', () => {
    const yaml = 'opciones: ["a", "b"]\nvacio:\nlista:\n  -';
    assert.deepEqual(JSON.parse(convertirYamlAJson(yaml)), {
      opciones: ['a', 'b'],
      vacio: null,
      lista: [null],
    });
  });

  test('un documento vacío representa null', () => {
    assert.equal(convertirYamlAJson('# Sin datos\n---\n...'), 'null');
  });

  test('indica la línea de una sangría inesperada', () => {
    assert.throws(() => convertirYamlAJson('nombre: Navaja\nactivo: true\n  version: 1'), {
      codigo: 'YAML_INVALIDO',
      datos: { linea: 3, detalle: 'Sangría inesperada' },
    });
  });

  test('rechaza etiquetas YAML no admitidas', () => {
    assert.throws(() => convertirYamlAJson('fecha: !!timestamp 2026-12-08'), {
      codigo: 'YAML_TIPO_NO_ADMITIDO',
      datos: { linea: 1 },
    });
  });

  test('rechaza tabuladores, claves repetidas y colecciones en línea inválidas', () => {
    assert.throws(() => convertirYamlAJson('\tactivo: true'), { codigo: 'YAML_INVALIDO' });
    assert.throws(() => convertirYamlAJson('activo: true\nactivo: false'), { codigo: 'YAML_INVALIDO' });
    assert.throws(() => convertirYamlAJson('opciones: [a, b]'), { codigo: 'YAML_INVALIDO' });
  });

  test('rechaza cadenas sin cerrar y contenido adicional', () => {
    assert.throws(() => convertirYamlAJson('nombre: "Navaja'), { codigo: 'YAML_INVALIDO' });
    assert.throws(() => convertirYamlAJson("nombre: 'Nava'ja'"), { codigo: 'YAML_INVALIDO' });
    assert.throws(() => convertirYamlAJson('numero: 1e400'), { codigo: 'YAML_INVALIDO' });
    assert.throws(() => convertirYamlAJson('Navaja\notro valor'), { codigo: 'YAML_INVALIDO' });
  });
});