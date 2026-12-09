// SPDX-License-Identifier: AGPL-3.0-only
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { generarMatrizQr, matrizASvg, prepararContenidoQr } from './logica.js';

describe('DEV-18 generarMatrizQr', () => {
  test('un texto corto usa la versión 1, de 21 módulos', () => {
    assert.equal(generarMatrizQr('hola', 'L').length, 21);
  });

  test('un texto más largo aumenta el tamaño', () => {
    assert.ok(generarMatrizQr('a'.repeat(200), 'M').length > 21);
  });

  test('una corrección mayor no reduce el tamaño', () => {
    const texto = 'https://navaja.dev/formateador-json/';
    assert.ok(generarMatrizQr(texto, 'H').length >= generarMatrizQr(texto, 'L').length);
  });

  test('dibuja los patrones de localización en las tres esquinas', () => {
    const matriz = generarMatrizQr('hola');
    const fin = matriz.length - 1;
    for (const [x, y] of [[0, 0], [fin, 0], [0, fin]]) assert.equal(matriz[y][x], true);
    assert.equal(matriz[fin][fin - 7] !== undefined, true);
  });

  test('rechaza un texto que excede la capacidad', () => {
    assert.throws(() => generarMatrizQr('a'.repeat(3000), 'H'), { codigo: 'QR_DEMASIADO_LARGO' });
  });
});

describe('DEV-18 matrizASvg', () => {
  test('genera un SVG con margen y fondo blanco', () => {
    const svg = matrizASvg([[true, false], [false, true]], 1);
    assert.ok(svg.startsWith('<svg'));
    assert.ok(svg.includes('viewBox="0 0 4 4"'));
    assert.ok(svg.includes('M1 1h1v1h-1z'));
    assert.ok(svg.includes('M2 2h1v1h-1z'));
  });

  test('aplica el tamaño elegido al ancho y alto exportados', () => {
    const svg = matrizASvg([[true, false], [false, true]], 1, 8);
    assert.ok(svg.includes('width="32" height="32"'));
  });
});

describe('DEV-18 prepararContenidoQr', () => {
  test('conserva los datos de texto y URL', () => {
    assert.equal(prepararContenidoQr('texto', 'hola'), 'hola');
    assert.equal(prepararContenidoQr('url', 'https://navaja.dev'), 'https://navaja.dev');
  });

  test('genera una configuración WiFi protegida y escapa sus separadores', () => {
    assert.equal(
      prepararContenidoQr('wifi', '', { ssid: 'Red;Uno,2', seguridad: 'WPA', contrasena: 'clave:1', oculta: true }),
      'WIFI:T:WPA;S:Red\\;Uno\\,2;P:clave\\:1;H:true;;',
    );
  });

  test('genera una configuración WiFi sin contraseña', () => {
    assert.equal(prepararContenidoQr('wifi', '', { ssid: 'Invitados', seguridad: 'nopass' }), 'WIFI:T:nopass;S:Invitados;;');
  });

  test('exige un SSID y contraseña para redes protegidas', () => {
    assert.throws(() => prepararContenidoQr('wifi', '', { ssid: '', seguridad: 'WPA', contrasena: 'clave' }), {
      codigo: 'QR_WIFI_SSID',
    });
    assert.throws(() => prepararContenidoQr('wifi', '', { ssid: 'Red', seguridad: 'WPA', contrasena: '' }), {
      codigo: 'QR_WIFI_CLAVE',
    });
  });

  test('rechaza un tipo de seguridad WiFi no admitido', () => {
    assert.throws(() => prepararContenidoQr('wifi', '', { ssid: 'Red', seguridad: 'WPA3' }), {
      codigo: 'QR_WIFI_SEGURIDAD',
    });
  });

  test('crea una vCard 3.0 y escapa los separadores de texto', () => {
    assert.equal(
      prepararContenidoQr('vcard', '', { nombre: 'Ana', apellido: 'Ñu', organizacion: 'Café, S.A.', telefono: '+52;123', correo: 'ana@example.test' }),
      'BEGIN:VCARD\r\nVERSION:3.0\r\nN:Ñu;Ana;;;\r\nFN:Ana Ñu\r\nORG:Café\\, S.A.\r\nTEL;TYPE=CELL:+52\\;123\r\nEMAIL:ana@example.test\r\nEND:VCARD',
    );
  });

  test('exige nombre o apellido en la vCard y rechaza formatos desconocidos', () => {
    assert.throws(() => prepararContenidoQr('vcard', '', { correo: 'ana@example.test' }), {
      codigo: 'QR_VCARD_NOMBRE',
    });
    assert.throws(() => prepararContenidoQr('wifi-csv', 'datos'), {
      codigo: 'QR_FORMATO_NO_ADMITIDO',
      datos: { formato: 'wifi-csv' },
    });
  });
});
