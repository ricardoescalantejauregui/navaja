// SPDX-License-Identifier: AGPL-3.0-only
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { convertirUnidades } from './logica.js';

const contexto = { tamanoBase: 10, anchoViewport: 1000, altoViewport: 800 };

describe('DEV-10 convertirUnidades', () => {
  test('convierte píxeles con una base de diez', () => {
    assert.deepEqual(convertirUnidades(16, 'px', contexto), {
      px: 16,
      rem: 1.6,
      em: 1.6,
      porcentaje: 160,
      vw: 1.6,
      vh: 2,
    });
  });

  test('convierte desde cada unidad admitida al mismo valor en píxeles', () => {
    assert.equal(convertirUnidades(16, 'px', contexto).px, 16);
    assert.equal(convertirUnidades(1.6, 'rem', contexto).px, 16);
    assert.equal(convertirUnidades(1.6, 'em', contexto).px, 16);
    assert.equal(convertirUnidades(160, '%', contexto).px, 16);
    assert.equal(convertirUnidades(1.6, 'vw', contexto).px, 16);
    assert.equal(convertirUnidades(2, 'vh', contexto).px, 16);
  });

  test('usa por separado el ancho y el alto del viewport', () => {
    const resultado = convertirUnidades(25, 'vw', {
      tamanoBase: 16,
      anchoViewport: 1200,
      altoViewport: 800,
    });
    assert.equal(resultado.px, 300);
    assert.equal(resultado.vw, 25);
    assert.equal(resultado.vh, 37.5);
  });

  test('acepta cero, decimales y valores negativos', () => {
    assert.deepEqual(convertirUnidades(0, 'px', contexto), {
      px: 0,
      rem: 0,
      em: 0,
      porcentaje: 0,
      vw: 0,
      vh: 0,
    });
    assert.equal(
      convertirUnidades('-1.25', 'rem', { tamanoBase: 16, anchoViewport: 1440, altoViewport: 900 }).px,
      -20,
    );
  });

  test('redondea a seis decimales sin ruido de punto flotante', () => {
    assert.equal(convertirUnidades(1, 'px', { tamanoBase: 3, anchoViewport: 1440, altoViewport: 900 }).rem, 0.333333);
    assert.equal(convertirUnidades(0.1, 'rem', { tamanoBase: 3, anchoViewport: 1440, altoViewport: 900 }).px, 0.3);
  });

  test('rechaza un valor vacío, no numérico o infinito', () => {
    assert.throws(() => convertirUnidades('', 'px', contexto), { codigo: 'VALOR_INVALIDO' });
    assert.throws(() => convertirUnidades('uno', 'px', contexto), { codigo: 'VALOR_INVALIDO' });
    assert.throws(() => convertirUnidades(Infinity, 'px', contexto), { codigo: 'VALOR_INVALIDO' });
  });

  test('rechaza una unidad no admitida', () => {
    assert.throws(() => convertirUnidades(16, 'pt', contexto), {
      codigo: 'UNIDAD_NO_ADMITIDA',
      datos: { unidad: 'pt' },
    });
  });

  test('rechaza un tamaño base no positivo o no numérico', () => {
    assert.throws(() => convertirUnidades(16, 'px', { ...contexto, tamanoBase: 0 }), { codigo: 'BASE_INVALIDA' });
    assert.throws(() => convertirUnidades(16, 'px', { ...contexto, tamanoBase: 'base' }), {
      codigo: 'BASE_INVALIDA',
    });
  });

  test('rechaza dimensiones de viewport no positivas o no numéricas', () => {
    assert.throws(() => convertirUnidades(16, 'px', { ...contexto, anchoViewport: -1 }), {
      codigo: 'VIEWPORT_INVALIDO',
    });
    assert.throws(() => convertirUnidades(16, 'px', { ...contexto, altoViewport: 'alto' }), {
      codigo: 'VIEWPORT_INVALIDO',
    });
  });
});