// SPDX-License-Identifier: AGPL-3.0-only
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { convertirDesdeRgb } from './logica.js';

describe('DIS-01 convertirDesdeRgb', () => {
  test('convierte rojo a HEX, RGB, HSL, HWB, OKLCH y CMYK aproximado', () => {
    const resultado = convertirDesdeRgb(255, 0, 0);
    assert.equal(resultado.hexadecimal, '#FF0000');
    assert.deepEqual(resultado.rgb, { rojo: 255, verde: 0, azul: 0, alfa: 1 });
    assert.deepEqual(resultado.hsl, { tono: 0, saturacion: 1, luminancia: 0.5 });
    assert.deepEqual(resultado.hwb, { tono: 0, blanco: 0, negro: 0 });
    assert.ok(Math.abs(resultado.oklch.luminancia - 0.627955) < 0.00001);
    assert.ok(Math.abs(resultado.oklch.croma - 0.257683) < 0.00001);
    assert.ok(Math.abs(resultado.oklch.tono - 29.2339) < 0.01);
    assert.deepEqual(resultado.cmyk, { cian: 0, magenta: 1, amarillo: 1, negro: 0, aproximado: true });
  });

  test('convierte blanco y negro sin dividir por cero', () => {
    const blanco = convertirDesdeRgb(255, 255, 255);
    const negro = convertirDesdeRgb(0, 0, 0);
    assert.equal(blanco.hexadecimal, '#FFFFFF');
    assert.deepEqual(blanco.cmyk, { cian: 0, magenta: 0, amarillo: 0, negro: 0, aproximado: true });
    assert.equal(negro.hexadecimal, '#000000');
    assert.deepEqual(negro.cmyk, { cian: 0, magenta: 0, amarillo: 0, negro: 1, aproximado: true });
  });

  test('preserva el canal alfa en HEX y RGB', () => {
    const resultado = convertirDesdeRgb(255, 0, 0, 0.5);
    assert.equal(resultado.hexadecimal, '#FF000080');
    assert.equal(resultado.rgb.alfa, 0.5);
  });

  test('redondea resultados HSL y HWB a rangos válidos', () => {
    for (const [rojo, verde, azul] of [[0, 255, 0], [0, 0, 255], [128, 128, 128]]) {
      const resultado = convertirDesdeRgb(rojo, verde, azul);
      assert.ok(resultado.hsl.tono >= 0 && resultado.hsl.tono < 360);
      assert.ok(resultado.hwb.blanco + resultado.hwb.negro <= 1);
    }
  });

  test('rechaza componentes RGB o alfa fuera de rango', () => {
    for (const valores of [[-1, 0, 0], [0, 256, 0], [0, 0, 0, -0.1], [0, 0, 0, 1.1], [1.5, 0, 0]]) {
      assert.throws(() => convertirDesdeRgb(...valores), { codigo: 'COLOR_COMPONENTE_INVALIDO' });
    }
  });
});