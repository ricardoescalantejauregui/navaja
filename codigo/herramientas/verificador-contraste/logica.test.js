// SPDX-License-Identifier: AGPL-3.0-only
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { calcularContraste } from './logica.js';

describe('DIS-02 calcularContraste', () => {
  test('negro sobre blanco tiene relación 21:1 y cumple AA/AAA', () => {
    assert.deepEqual(calcularContraste('#000', '#FFF'), {
      relacion: 21,
      cumpleAaNormal: true,
      cumpleAaGrande: true,
      cumpleAaaNormal: true,
      cumpleAaaGrande: true,
    });
  });

  test('gris medio sobre blanco no cumple AA normal pero sí AA grande', () => {
    const resultado = calcularContraste('#777777', '#FFFFFF');
    assert.equal(resultado.relacion, 4.48);
    assert.equal(resultado.cumpleAaNormal, false);
    assert.equal(resultado.cumpleAaGrande, true);
    assert.equal(resultado.cumpleAaaNormal, false);
    assert.equal(resultado.cumpleAaaGrande, false);
  });

  test('compone alfa del color de texto sobre el fondo', () => {
    const transparente = calcularContraste('#00000080', '#FFFFFF');
    const opaco = calcularContraste('#000000', '#FFFFFF');
    assert.ok(transparente.relacion < opaco.relacion);
    assert.equal(transparente.cumpleAaNormal, false);
  });

  test('admite alfa en el color de fondo y HEX abreviado', () => {
    assert.equal(calcularContraste('#000', '#FFF8').relacion, 21);
  });

  test('rechaza colores hexadecimales no válidos con el nombre del campo', () => {
    assert.throws(() => calcularContraste('rojo', '#fff'), {
      codigo: 'COLOR_INVALIDO',
      datos: { campo: 'texto' },
    });
    assert.throws(() => calcularContraste('#000', '#12'), {
      codigo: 'COLOR_INVALIDO',
      datos: { campo: 'fondo' },
    });
  });
});