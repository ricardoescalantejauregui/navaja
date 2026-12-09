// SPDX-License-Identifier: AGPL-3.0-only
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { generarMetadatosOpenGraph } from './logica.js';

describe('DIS-29 generarMetadatosOpenGraph', () => {
  test('genera etiquetas Open Graph y Twitter Cards', () => {
    const resultado = generarMetadatosOpenGraph({
      titulo: 'Navaja',
      descripcion: 'Herramientas para desarrollo y diseño',
      sitio: 'Navaja',
      url: 'https://ejemplo.test/',
      imagen: 'https://ejemplo.test/imagen.png',
    });
    assert.match(resultado, /property="og:title" content="Navaja"/);
    assert.match(resultado, /property="og:description"/);
    assert.match(resultado, /name="twitter:card" content="summary_large_image"/);
    assert.match(resultado, /property="og:image" content="https:\/\/ejemplo.test\/imagen.png"/);
  });

  test('escapa comillas, ampersands y etiquetas en valores', () => {
    const resultado = generarMetadatosOpenGraph({
      titulo: '"Hola" & <sitio>',
      descripcion: '',
      sitio: '',
      url: '',
      imagen: '',
    });
    assert.match(resultado, /content="&quot;Hola&quot; &amp; &lt;sitio&gt;"/);
    assert.doesNotMatch(resultado, /<sitio>/);
  });

  test('omite las etiquetas opcionales vacías y no cambia la URL de imagen', () => {
    const resultado = generarMetadatosOpenGraph({
      titulo: 'Página',
      descripcion: '',
      sitio: '',
      url: '',
      imagen: 'https://ejemplo.test/a.png?x=1&y=2',
    });
    assert.doesNotMatch(resultado, /og:description/);
    assert.match(resultado, /https:\/\/ejemplo.test\/a.png\?x=1&amp;y=2/);
  });

  test('rechaza título vacío o demasiado largo y descripciones extensas', () => {
    assert.throws(() => generarMetadatosOpenGraph({ titulo: '' }), { codigo: 'OG_TITULO' });
    assert.throws(() => generarMetadatosOpenGraph({ titulo: 'a'.repeat(121) }), { codigo: 'OG_TITULO_LARGO' });
    assert.throws(() => generarMetadatosOpenGraph({ titulo: 'ok', descripcion: 'a'.repeat(201) }), { codigo: 'OG_DESCRIPCION_LARGA' });
  });
});