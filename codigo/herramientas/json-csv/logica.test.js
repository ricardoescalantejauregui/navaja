// SPDX-License-Identifier: AGPL-3.0-only
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { convertirJsonCsv } from './logica.js';

describe('DEV-06 convertirJsonCsv', () => {
  test('convierte arreglos JSON a CSV y escapa separadores y comillas', () => {
    const texto = JSON.stringify([{ nombre: 'Ana, Lu', nota: 'Dijo "sí"' }, { nombre: 'Beto', nota: null }]);
    assert.equal(
      convertirJsonCsv(texto, 'json-csv', ','),
      'nombre,nota\n"Ana, Lu","Dijo ""sí"""\nBeto,null',
    );
  });

  test('convierte CSV con punto y coma a arreglos JSON de cadenas', () => {
    assert.equal(
      convertirJsonCsv('nombre;nota\r\n"Ana;Lu";"Dijo ""sí"""', 'csv-json', ';'),
      '[\n  {\n    "nombre": "Ana;Lu",\n    "nota": "Dijo \\"sí\\""\n  }\n]',
    );
  });

  test('admite tabuladores como separador', () => {
    assert.equal(convertirJsonCsv('a\tb\n1\t2', 'csv-json', '\t'), '[\n  {\n    "a": "1",\n    "b": "2"\n  }\n]');
  });

  test('conserva saltos de línea internos de celdas citadas', () => {
    assert.equal(
      convertirJsonCsv('nota\n"primera\nsegunda"', 'csv-json', ','),
      '[\n  {\n    "nota": "primera\\nsegunda"\n  }\n]',
    );
  });

  test('rellena valores nulos y serializa campos JSON anidados como texto', () => {
    const resultado = convertirJsonCsv('[{"a":null,"b":{"x":1}},{"c":true}]', 'json-csv', ';');
    assert.equal(resultado, 'a;b;c\nnull;"{""x"":1}";\n;;true');
  });

  test('rechaza JSON inválido y raíces que no sean arreglos de objetos', () => {
    assert.throws(() => convertirJsonCsv('[', 'json-csv', ','), { codigo: 'JSON_INVALIDO' });
    for (const texto of ['{}', '[1]', '[null]', '[[1]]']) {
      assert.throws(() => convertirJsonCsv(texto, 'json-csv', ','), { codigo: 'JSON_ARREGLO_REQUERIDO' });
    }
  });

  test('rechaza encabezados vacíos, filas con columnas distintas y CSV mal formado', () => {
    assert.throws(() => convertirJsonCsv('', 'csv-json', ','), { codigo: 'CSV_ENCABEZADOS' });
    assert.throws(() => convertirJsonCsv('a,a\n1,2', 'csv-json', ','), { codigo: 'CSV_ENCABEZADO_DUPLICADO' });
    assert.throws(() => convertirJsonCsv('a,b\n1', 'csv-json', ','), { codigo: 'CSV_COLUMNAS' });
    assert.throws(() => convertirJsonCsv('a\n"sin cerrar', 'csv-json', ','), { codigo: 'CSV_INVALIDO' });
  });

  test('rechaza separadores y sentidos no admitidos', () => {
    assert.throws(() => convertirJsonCsv('[]', 'json-csv', '|'), { codigo: 'CSV_SEPARADOR' });
    assert.throws(() => convertirJsonCsv('[]', 'yaml-csv', ','), { codigo: 'JSON_CSV_SENTIDO' });
  });
});