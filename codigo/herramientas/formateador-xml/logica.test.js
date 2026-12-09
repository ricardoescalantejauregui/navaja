// SPDX-License-Identifier: AGPL-3.0-only
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { formatearXml } from './logica.js';

function crearElemento(nombre, atributos = [], hijos = []) {
  return { tipo: 'elemento', nombre, atributos, hijos };
}

describe('DEV-03 formatearXml', () => {
  test('indenta elementos anidados y escapa atributos y texto', () => {
    const arbol = {
      tipo: 'documento',
      declaracion: '<?xml version="1.0"?>',
      hijos: [crearElemento('raiz', [{ nombre: 'dato', valor: 'A&B"' }], [
        crearElemento('texto', [], [{ tipo: 'texto', valor: '<hola> & adiós' }]),
      ])],
    };
    assert.equal(
      formatearXml(arbol, 'formatear'),
      '<?xml version="1.0"?>\n<raiz dato="A&amp;B&quot;">\n  <texto>&lt;hola&gt; &amp; adiós</texto>\n</raiz>',
    );
  });

  test('minifica nodos sin contenido mixto', () => {
    const arbol = {
      tipo: 'documento',
      hijos: [crearElemento('raiz', [], [
        { tipo: 'texto', valor: '\n  ' },
        crearElemento('uno'),
        { tipo: 'texto', valor: '\n  ' },
        crearElemento('dos'),
        { tipo: 'texto', valor: '\n' },
      ])],
    };
    assert.equal(formatearXml(arbol, 'minificar'), '<raiz><uno/><dos/></raiz>');
  });

  test('conserva texto y espacios intercalados en contenido mixto', () => {
    const arbol = {
      tipo: 'documento',
      hijos: [crearElemento('p', [], [
        { tipo: 'texto', valor: 'Hola ' },
        crearElemento('em', [], [{ tipo: 'texto', valor: 'mundo' }]),
        { tipo: 'texto', valor: ' final' },
      ])],
    };
    assert.equal(formatearXml(arbol, 'minificar'), '<p>Hola <em>mundo</em> final</p>');
  });

  test('respeta xml:space preserve en contenido solo de espacios', () => {
    const arbol = {
      tipo: 'documento',
      hijos: [crearElemento('raiz', [{ nombre: 'xml:space', valor: 'preserve' }], [
        { tipo: 'texto', valor: '  ' },
        crearElemento('hijo'),
        { tipo: 'texto', valor: ' ' },
      ])],
    };
    assert.equal(formatearXml(arbol, 'formatear'), '<raiz xml:space="preserve">  <hijo/> </raiz>');
    assert.equal(formatearXml(arbol, 'minificar'), '<raiz xml:space="preserve">  <hijo/> </raiz>');
  });

  test('serializa comentarios, CDATA e instrucciones de procesamiento', () => {
    const arbol = {
      tipo: 'documento',
      hijos: [
        { tipo: 'instruccion', nombre: 'procesar', valor: 'dato' },
        crearElemento('raiz', [], [
          { tipo: 'comentario', valor: 'nota' },
          { tipo: 'cdata', valor: '<texto>' },
        ]),
      ],
    };
    assert.equal(formatearXml(arbol, 'minificar'), '<?procesar dato?><raiz><!--nota--><![CDATA[<texto>]]></raiz>');
  });

  test('rechaza acciones de formato no admitidas', () => {
    assert.throws(() => formatearXml({ tipo: 'documento', hijos: [] }, 'ordenar'), {
      codigo: 'XML_ACCION_NO_ADMITIDA',
      datos: { accion: 'ordenar' },
    });
  });
});