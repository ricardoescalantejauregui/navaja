// SPDX-License-Identifier: AGPL-3.0-only
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { generarTablaMarkdown } from './logica.js';

describe('DEV-27 generarTablaMarkdown', () => {
  test('convierte CSV con encabezados y alineación distinta por columna', () => {
    assert.equal(
      generarTablaMarkdown('Nombre,Precio,Estado\nleft,right,center\nAna,12.50,Activo', 'csv', 'automatica'),
      '| Nombre | Precio | Estado |\n| :--- | ---: | :---: |\n| Ana | 12.50 | Activo |',
    );
  });

  test('convierte filas separadas por tabuladores', () => {
    assert.equal(
      generarTablaMarkdown('Nombre\tEdad\nAna\t30', 'tabuladores', 'izquierda'),
      '| Nombre | Edad |\n| :--- | :--- |\n| Ana | 30 |',
    );
  });

  test('escapa barras verticales y barras inversas dentro de una celda', () => {
    assert.equal(generarTablaMarkdown('Dato\nA\\B|C', 'csv'), '| Dato |\n| :--- |\n| A\\\\B\\|C |');
  });

  test('admite comas y saltos de línea dentro de celdas CSV entrecomilladas', () => {
    assert.equal(
      generarTablaMarkdown('Nombre,Nota\nAna,"hola,\nmundo"', 'csv'),
      '| Nombre | Nota |\n| :--- | :--- |\n| Ana | hola,<br>mundo |',
    );
  });

  test('permite forzar la misma alineación en todas las columnas', () => {
    assert.equal(
      generarTablaMarkdown('A,B\n1,2', 'csv', 'derecha'),
      '| A | B |\n| ---: | ---: |\n| 1 | 2 |',
    );
  });

  test('rellena celdas faltantes con texto vacío', () => {
    assert.equal(generarTablaMarkdown('A,B\n1', 'csv'), '| A | B |\n| :--- | :--- |\n| 1 |  |');
  });

  test('rechaza comillas sin cerrar, modo o alineación no admitidos', () => {
    assert.throws(() => generarTablaMarkdown('A\n"texto', 'csv'), { codigo: 'CSV_COMILLAS' });
    assert.throws(() => generarTablaMarkdown('A', 'json'), { codigo: 'TABLA_MODO' });
    assert.throws(() => generarTablaMarkdown('A', 'csv', 'dispersa'), { codigo: 'TABLA_ALINEACION' });
  });

  test('devuelve una cadena vacía si no hay encabezados', () => {
    assert.equal(generarTablaMarkdown('', 'csv'), '');
  });
});