// SPDX-License-Identifier: AGPL-3.0-only
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { analizarUserAgent } from './logica.js';

describe('DEV-36 analizarUserAgent', () => {
  test('reconoce Chrome en Windows de escritorio', () => {
    assert.deepEqual(analizarUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36'), {
      navegador: 'chrome',
      version: '124.0.0.0',
      sistema: 'windows',
      dispositivo: 'escritorio',
    });
  });

  test('prioriza Edge sobre el token Chrome incluido en su User-Agent', () => {
    assert.deepEqual(analizarUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/123.0.0.0 Safari/537.36 Edg/124.0.0.0'), {
      navegador: 'edge',
      version: '124.0.0.0',
      sistema: 'windows',
      dispositivo: 'escritorio',
    });
  });

  test('reconoce Safari en iPhone', () => {
    assert.deepEqual(analizarUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1'), {
      navegador: 'safari',
      version: '17.4',
      sistema: 'ios',
      dispositivo: 'movil',
    });
  });

  test('reconoce Firefox y Chrome en Android', () => {
    assert.deepEqual(analizarUserAgent('Mozilla/5.0 (Android 14; Mobile; rv:125.0) Gecko/125.0 Firefox/125.0'), {
      navegador: 'firefox',
      version: '125.0',
      sistema: 'android',
      dispositivo: 'movil',
    });
    assert.deepEqual(analizarUserAgent('Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/124.0.0.0 Mobile Safari/537.36'), {
      navegador: 'chrome',
      version: '124.0.0.0',
      sistema: 'android',
      dispositivo: 'movil',
    });
  });

  test('reconoce Opera y dispositivos de escritorio', () => {
    assert.deepEqual(analizarUserAgent('Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36 OPR/106.0.0.0'), {
      navegador: 'opera',
      version: '106.0.0.0',
      sistema: 'linux',
      dispositivo: 'escritorio',
    });
  });

  test('devuelve valores desconocidos para una cadena no reconocida', () => {
    assert.deepEqual(analizarUserAgent('Agente/1.0'), {
      navegador: 'desconocido',
      version: '',
      sistema: 'desconocido',
      dispositivo: 'escritorio',
    });
  });
});