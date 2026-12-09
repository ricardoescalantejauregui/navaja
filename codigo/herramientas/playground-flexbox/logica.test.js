// SPDX-License-Identifier: AGPL-3.0-only
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { generarCssFlexbox } from './logica.js';

const CONFIGURACION = {
  direccion: 'row',
  justificacion: 'center',
  alineacion: 'center',
  envoltura: 'nowrap',
  separacion: 1,
  cantidadElementos: 3,
};

describe('DIS-14 generarCssFlexbox', () => {
  test('genera CSS para las opciones Flexbox principales', () => {
    assert.equal(
      generarCssFlexbox(CONFIGURACION),
      '.contenedor {\n  display: flex;\n  flex-direction: row;\n  justify-content: center;\n  align-items: center;\n  flex-wrap: nowrap;\n  gap: 1rem;\n}',
    );
  });

  test('genera dirección inversa, envoltura y gap fraccionario', () => {
    const resultado = generarCssFlexbox({ ...CONFIGURACION, direccion: 'column-reverse', envoltura: 'wrap-reverse', separacion: 0.5 });
    assert.match(resultado, /flex-direction: column-reverse;/);
    assert.match(resultado, /flex-wrap: wrap-reverse;/);
    assert.match(resultado, /gap: 0\.5rem;/);
  });

  test('rechaza propiedades y cantidades no admitidas', () => {
    assert.throws(() => generarCssFlexbox({ ...CONFIGURACION, direccion: 'diagonal' }), { codigo: 'FLEXBOX_CONFIGURACION' });
    assert.throws(() => generarCssFlexbox({ ...CONFIGURACION, cantidadElementos: 9 }), { codigo: 'FLEXBOX_CONFIGURACION' });
    assert.throws(() => generarCssFlexbox({ ...CONFIGURACION, separacion: 0.25 }), { codigo: 'FLEXBOX_SEPARACION' });
  });
});