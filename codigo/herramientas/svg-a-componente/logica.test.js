// SPDX-License-Identifier: AGPL-3.0-only
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { generarComponenteSvg } from './logica.js';

function crearSvg() {
  return {
    tipo: 'documento',
    declaracion: '',
    hijos: [{
      tipo: 'elemento',
      nombre: 'svg',
      atributos: [{ nombre: 'viewBox', valor: '0 0 24 24' }],
      hijos: [
        { tipo: 'elemento', nombre: 'path', atributos: [{ nombre: 'stroke-width', valor: '2' }, { nombre: 'class', valor: 'icono' }], hijos: [] },
        { tipo: 'elemento', nombre: 'text', atributos: [], hijos: [{ tipo: 'texto', valor: 'A {valor}' }] },
      ],
    }],
  };
}

describe('DIS-26 generarComponenteSvg', () => {
  test('genera JSX y convierte atributos SVG a camelCase', () => {
    const resultado = generarComponenteSvg(crearSvg(), 'jsx', 'Mi icono');
    assert.match(resultado, /export default function MiIcono\(props\)/);
    assert.match(resultado, /strokeWidth=\{"2"\}/);
    assert.match(resultado, /className=\{"icono"\}/);
    assert.ok(resultado.includes('{"A {valor}"}'));
  });

  test('genera un componente Vue de renderizado sin interpolar contenido como plantilla', () => {
    const resultado = generarComponenteSvg(crearSvg(), 'vue', 'Icono');
    assert.match(resultado, /import \{ h \} from 'vue'/);
    assert.match(resultado, /render\(\)/);
    assert.match(resultado, /"stroke-width": "2"/);
  });

  test('convierte estilos y atributos SVG especiales en JSX y Vue', () => {
    const arbol = crearSvg();
    arbol.hijos[0].hijos[0].atributos.push(
      { nombre: 'style', valor: 'fill:red;stroke-width:2' },
      { nombre: 'aria-label', valor: 'icono' },
      { nombre: 'for', valor: 'campo' },
      { nombre: 'xlink:href', valor: '#referencia' },
      { nombre: 'xml:space', valor: 'preserve' },
    );
    const jsx = generarComponenteSvg(arbol, 'jsx', 'Icono');
    const vue = generarComponenteSvg(arbol, 'vue', 'Icono');
    assert.match(jsx, /style=\{\{ "fill": "red", "strokeWidth": "2" \}\}/);
    assert.match(jsx, /aria-label=\{"icono"\}/);
    assert.match(jsx, /htmlFor=\{"campo"\}/);
    assert.match(jsx, /xlinkHref=\{"#referencia"\}/);
    assert.match(jsx, /xmlSpace=\{"preserve"\}/);
    assert.match(vue, /"style": \{ "fill": "red", "strokeWidth": "2" \}/);
  });

  test('normaliza un nombre de componente que comienza con un número', () => {
    assert.match(generarComponenteSvg(crearSvg(), 'jsx', '24-icono'), /function Componente24Icono/);
  });

  test('genera un data URI percent-encoded', () => {
    const resultado = generarComponenteSvg(crearSvg(), 'data-uri', 'Icono');
    assert.match(resultado, /^data:image\/svg\+xml;charset=utf-8,/);
    assert.ok(resultado.includes('%3Csvg'));
  });

  test('rechaza formatos, raíces y nombres de componente no válidos', () => {
    assert.throws(() => generarComponenteSvg(crearSvg(), 'angular', 'Icono'), { codigo: 'SVG_COMPONENTE_FORMATO' });
    assert.throws(() => generarComponenteSvg({ tipo: 'documento', hijos: [] }, 'jsx', 'Icono'), { codigo: 'SVG_RAIZ_NO_ADMITIDA' });
    assert.throws(() => generarComponenteSvg(crearSvg(), 'jsx', '***'), { codigo: 'SVG_COMPONENTE_NOMBRE' });
  });
});