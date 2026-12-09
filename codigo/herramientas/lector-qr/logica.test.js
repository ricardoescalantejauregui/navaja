// SPDX-License-Identifier: AGPL-3.0-only
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { extraerTextoQr } from './logica.js';

describe('DEV-19 extraerTextoQr', () => {
  test('devuelve el contenido detectado', () => {
    assert.equal(extraerTextoQr([{ rawValue: 'https://navaja.dev' }]), 'https://navaja.dev');
  });

  test('combina varios códigos en el orden de lectura', () => {
    assert.equal(extraerTextoQr([{ rawValue: 'uno' }, { rawValue: 'dos' }]), 'uno\ndos');
  });

  test('rechaza resultados vacíos o sin contenido', () => {
    assert.throws(() => extraerTextoQr([]), { codigo: 'QR_NO_DETECTADO' });
    assert.throws(() => extraerTextoQr([{ rawValue: '' }]), { codigo: 'QR_NO_DETECTADO' });
  });

  test('rechaza respuestas con formato no válido', () => {
    assert.throws(() => extraerTextoQr(null), { codigo: 'QR_LECTOR_ERROR' });
    assert.throws(() => extraerTextoQr([{}]), { codigo: 'QR_NO_DETECTADO' });
  });
});