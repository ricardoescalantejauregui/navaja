// SPDX-License-Identifier: AGPL-3.0-only
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { generarDatosFalsos } from './logica.js';

const CAMPOS = { nombre: true, apellidoPaterno: true, apellidoMaterno: true, correo: true, telefono: true, direccion: true, rfc: true, curp: true };

function calcularDigitoCurp(curp) {
  const alfabeto = '0123456789ABCDEFGHIJKLMNÑOPQRSTUVWXYZ';
  const suma = Array.from(curp.slice(0, 17), (caracter, indice) => alfabeto.indexOf(caracter) * (18 - indice))
    .reduce((acumulado, valor) => acumulado + valor, 0);
  return String((10 - (suma % 10)) % 10);
}

describe('DEV-25 generarDatosFalsos', () => {
  test('genera la cantidad solicitada y solo los campos seleccionados en JSON', () => {
    const registros = JSON.parse(generarDatosFalsos(3, { nombre: true, correo: true }, 'json'));
    assert.equal(registros.length, 3);
    assert.deepEqual(Object.keys(registros[0]), ['nombre', 'correo']);
    assert.ok(registros.every(({ correo }) => correo.endsWith('@ejemplo.test')));
    assert.equal(new Set(registros.map(({ correo }) => correo)).size, 3);
  });

  test('genera una cabecera CSV con los campos elegidos y escapa comas', () => {
    const csv = generarDatosFalsos(1, { nombre: true, direccion: true }, 'csv');
    assert.match(csv, /^nombre,direccion\n/);
    assert.match(csv, /"Calle de Prueba 1, Colonia Ficticia, Ciudad de México, 01000"/);
  });

  test('genera RFC y CURP de longitud y estructura válidas, sin afirmar que sean reales', () => {
    const registros = JSON.parse(generarDatosFalsos(20, { rfc: true, curp: true }, 'json'));
    for (const { rfc, curp } of registros) {
      assert.match(rfc, /^[A-ZÑ&]{4}\d{6}[A-Z0-9]{3}$/);
      assert.match(curp, /^[A-Z][AEIOUX][A-Z]{2}\d{6}[HM][A-Z]{2}[B-DF-HJ-NP-TV-Z]{3}[A-Z0-9]\d$/);
      assert.equal(curp.at(-1), calcularDigitoCurp(curp));
    }
  });

  test('acepta los límites de 1 y 100 registros', () => {
    assert.equal(JSON.parse(generarDatosFalsos(1, { nombre: true }, 'json')).length, 1);
    assert.equal(JSON.parse(generarDatosFalsos(100, { nombre: true }, 'json')).length, 100);
  });

  test('rechaza cantidades que no son enteros entre 1 y 100', () => {
    for (const cantidad of [0, 101, 1.5, Number.NaN, '3']) {
      assert.throws(() => generarDatosFalsos(cantidad, { nombre: true }, 'json'), { codigo: 'DATOS_CANTIDAD' });
    }
  });

  test('exige al menos un campo y rechaza formatos desconocidos', () => {
    assert.throws(() => generarDatosFalsos(1, {}, 'json'), { codigo: 'DATOS_CAMPOS' });
    assert.throws(() => generarDatosFalsos(1, CAMPOS, 'xml'), {
      codigo: 'DATOS_FORMATO',
      datos: { formato: 'xml' },
    });
  });
});