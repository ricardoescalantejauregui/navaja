// SPDX-License-Identifier: AGPL-3.0-only
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { codificarEntidades, decodificarEntidades } from './logica.js';

describe('DEV-15 codificarEntidades', () => {
  test('escapa los cinco caracteres especiales de HTML', () => {
    assert.equal(
      codificarEntidades(`<p título="uno">Tomás & 'Ana'</p>`),
      '&lt;p título=&quot;uno&quot;&gt;Tomás &amp; &#39;Ana&#39;&lt;/p&gt;',
    );
  });

  test('convierte todo carácter no ASCII en referencias numéricas decimales', () => {
    assert.equal(
      codificarEntidades('Café ☕ 😀 & té', 'no-ascii'),
      'Caf&#233; &#9749; &#128512; &amp; t&#233;',
    );
  });

  test('conserva caracteres ASCII, espacios y saltos de línea', () => {
    assert.equal(codificarEntidades('línea 1\n\tfin', 'no-ascii'), 'l&#237;nea 1\n\tfin');
  });

  test('rechaza un alcance no admitido', () => {
    assert.throws(() => codificarEntidades('texto', 'completo'), {
      codigo: 'ALCANCE_NO_ADMITIDO',
      datos: { alcance: 'completo' },
    });
  });
});

describe('DEV-15 decodificarEntidades', () => {
  test('decodifica entidades con nombre, decimales y hexadecimales', () => {
    assert.equal(
      decodificarEntidades('&lt;div&gt;Tom&amp;Jerry &quot;sí&quot; &apos;ok&apos; &#9749; &#x1F600;&lt;/div&gt;'),
      '<div>Tom&Jerry "sí" \'ok\' ☕ 😀</div>',
    );
  });

  test('realiza una sola pasada para no decodificar entidades anidadas', () => {
    assert.equal(decodificarEntidades('&amp;lt;seguro&amp;gt;'), '&lt;seguro&gt;');
  });

  test('la ida y vuelta conserva acentos, saltos y emojis', () => {
    const original = 'Información\n«lista» 😀';
    assert.equal(decodificarEntidades(codificarEntidades(original, 'no-ascii')), original);
  });

  test('rechaza entidades con nombre desconocidas', () => {
    assert.throws(() => decodificarEntidades('&desconocida;'), {
      codigo: 'ENTIDAD_INVALIDA',
      datos: { entidad: '&desconocida;' },
    });
  });

  test('rechaza referencias numéricas fuera de Unicode o sustitutas', () => {
    assert.throws(() => decodificarEntidades('&#1114112;'), { codigo: 'ENTIDAD_INVALIDA' });
    assert.throws(() => decodificarEntidades('&#xD800;'), { codigo: 'ENTIDAD_INVALIDA' });
  });

  test('conserva texto sin entidades y ampersands literales', () => {
    assert.equal(decodificarEntidades('Tom & Jerry y AT&T'), 'Tom & Jerry y AT&T');
  });
});