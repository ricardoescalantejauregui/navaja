// SPDX-License-Identifier: AGPL-3.0-only
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { generarGridCss } from './logica.js';

describe('DIS-13 generarGridCss', () => {
  test('genera filas, columnas y separación configurables', () => {
    assert.equal(
      generarGridCss(3, 2, 1.5, 'rem'),
      '.rejilla {\n  display: grid;\n  grid-template-columns: repeat(3, minmax(0, 1fr));\n  grid-template-rows: repeat(2, minmax(0, 1fr));\n  gap: 1.5rem;\n}',
    );
  });

  test('admite una sola celda y separación cero', () => {
    assert.match(generarGridCss(1, 1, 0, 'px'), /repeat\(1, minmax\(0, 1fr\)\)/);
    assert.match(generarGridCss(1, 1, 0, 'px'), /gap: 0px;/);
  });

  test('rechaza cantidades que no son enteros entre 1 y 12', () => {
    for (const valor of [0, 13, 1.5, Number.NaN]) {
      assert.throws(() => generarGridCss(valor, 2, 1, 'rem'), { codigo: 'GRID_DIMENSIONES' });
      assert.throws(() => generarGridCss(2, valor, 1, 'rem'), { codigo: 'GRID_DIMENSIONES' });
    }
  });

  test('rechaza separaciones y unidades no admitidas', () => {
    for (const separacion of [-1, 20.1, Number.NaN]) {
      assert.throws(() => generarGridCss(2, 2, separacion, 'rem'), { codigo: 'GRID_SEPARACION' });
    }
    assert.throws(() => generarGridCss(2, 2, 1, '%'), { codigo: 'GRID_UNIDAD', datos: { unidad: '%' } });
  });
});