// SPDX-License-Identifier: AGPL-3.0-only
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { optimizarSvg } from './logica.js';

function crearElemento(nombre, atributos = [], hijos = []) {
  return { tipo: 'elemento', nombre, atributos, hijos };
}

describe('DIS-25 optimizarSvg', () => {
  test('elimina scripts, eventos y comentarios y minifica nodos', () => {
    const arbol = {
      tipo: 'documento',
      hijos: [crearElemento('svg', [{ nombre: 'xmlns', valor: 'http://www.w3.org/2000/svg' }, { nombre: 'onload', valor: 'alert(1)' }], [
        { tipo: 'texto', valor: '\n  ' },
        { tipo: 'comentario', valor: 'comment' },
        crearElemento('script', [], [{ tipo: 'texto', valor: 'malicioso()' }]),
        crearElemento('rect', [{ nombre: 'width', valor: '10' }]),
        { tipo: 'texto', valor: '\n' },
      ])],
    };
    const resultado = optimizarSvg(arbol);
    assert.equal(resultado.svg, '<svg xmlns="http://www.w3.org/2000/svg"><rect width="10"/></svg>');
    assert.equal(resultado.nodosEliminados, 2);
    assert.equal(resultado.atributosEliminados, 1);
  });

  test('elimina enlaces externos y conserva referencias internas', () => {
    const arbol = {
      tipo: 'documento',
      hijos: [crearElemento('svg', [], [
        crearElemento('use', [{ nombre: 'href', valor: '#icono' }]),
        crearElemento('image', [{ nombre: 'href', valor: 'https://ejemplo.test/imagen.png' }]),
      ])],
    };
    const resultado = optimizarSvg(arbol);
    assert.match(resultado.svg, /<use href="#icono"\/>/);
    assert.doesNotMatch(resultado.svg, /https:/);
    assert.equal(resultado.atributosEliminados, 1);
  });

  test('elimina foreignObject y atributos style con URLs externas', () => {
    const arbol = {
      tipo: 'documento',
      hijos: [crearElemento('svg', [], [
        crearElemento('foreignObject'),
        crearElemento('path', [{ nombre: 'style', valor: 'fill:url(https://ejemplo.test/a)' }]),
      ])],
    };
    const resultado = optimizarSvg(arbol);
    assert.equal(resultado.svg, '<svg><path/></svg>');
    assert.equal(resultado.nodosEliminados, 1);
    assert.equal(resultado.atributosEliminados, 1);
  });

  test('rechaza documentos cuyo elemento raíz no es svg', () => {
    assert.throws(() => optimizarSvg({ tipo: 'documento', hijos: [crearElemento('html')] }), {
      codigo: 'SVG_RAIZ_NO_ADMITIDA',
    });
  });
});