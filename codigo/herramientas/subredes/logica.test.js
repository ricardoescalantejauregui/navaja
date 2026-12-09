// SPDX-License-Identifier: AGPL-3.0-only
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { calcularSubred } from './logica.js';

describe('DEV-37 calcularSubred', () => {
  test('calcula red, broadcast, máscara, wildcard y rango para /24', () => {
    assert.deepEqual(calcularSubred('192.168.1.10/24'), {
      direccion: '192.168.1.10',
      prefijo: 24,
      cidr: '192.168.1.0/24',
      red: '192.168.1.0',
      broadcast: '192.168.1.255',
      mascara: '255.255.255.0',
      comodin: '0.0.0.255',
      primeraDireccion: '192.168.1.1',
      ultimaDireccion: '192.168.1.254',
      cantidadDirecciones: 256,
      cantidadUsable: 254,
    });
  });

  test('admite el prefijo /0 y el rango IPv4 completo', () => {
    const resultado = calcularSubred('0.0.0.0/0');
    assert.equal(resultado.red, '0.0.0.0');
    assert.equal(resultado.broadcast, '255.255.255.255');
    assert.equal(resultado.mascara, '0.0.0.0');
    assert.equal(resultado.cantidadDirecciones, 2 ** 32);
    assert.equal(resultado.cantidadUsable, 2 ** 32 - 2);
  });

  test('cuenta ambas direcciones como utilizables para /31', () => {
    const resultado = calcularSubred('192.0.2.0/31');
    assert.equal(resultado.primeraDireccion, '192.0.2.0');
    assert.equal(resultado.ultimaDireccion, '192.0.2.1');
    assert.equal(resultado.cantidadUsable, 2);
  });

  test('cuenta la dirección como utilizable para /32', () => {
    const resultado = calcularSubred('203.0.113.7/32');
    assert.equal(resultado.red, '203.0.113.7');
    assert.equal(resultado.broadcast, '203.0.113.7');
    assert.equal(resultado.primeraDireccion, '203.0.113.7');
    assert.equal(resultado.ultimaDireccion, '203.0.113.7');
    assert.equal(resultado.cantidadUsable, 1);
  });

  test('acepta espacios alrededor de la dirección CIDR', () => {
    assert.equal(calcularSubred(' 192.168.1.1/24 ').cidr, '192.168.1.0/24');
  });

  test('rechaza direcciones IPv4 mal formadas o fuera de rango', () => {
    for (const texto of ['192.168.1.300/24', '192.168.1/24', '192.168.1.1', 'a.b.c.d/24']) {
      assert.throws(() => calcularSubred(texto), { codigo: 'IPV4_INVALIDA' });
    }
  });

  test('rechaza prefijos que no sean enteros entre 0 y 32', () => {
    for (const texto of ['192.168.1.1/-1', '192.168.1.1/33', '192.168.1.1/24.5']) {
      assert.throws(() => calcularSubred(texto), { codigo: 'PREFIJO_INVALIDO' });
    }
  });
});