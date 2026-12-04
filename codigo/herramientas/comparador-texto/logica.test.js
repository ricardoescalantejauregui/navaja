// SPDX-License-Identifier: AGPL-3.0-only
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  compararSecuencias,
  compararTextos,
  dividirLineas,
  generarDiffUnificado,
  validarTexto,
} from './logica.js';

const textos = JSON.parse(await readFile(new URL('../../i18n/es.json', import.meta.url)));
const EJEMPLO = textos.herramientas['comparador-texto'];
const tipos = (resultado) => resultado.filas.map((fila) => fila.tipo);

describe('DEV-29 dividirLineas', () => {
  test('un texto vacío no tiene líneas', () => {
    assert.deepEqual(dividirLineas(''), []);
  });

  test('ignora el salto de línea final', () => {
    assert.deepEqual(dividirLineas('a\nb\n'), ['a', 'b']);
  });

  test('trata CRLF, CR y LF como el mismo salto', () => {
    assert.deepEqual(dividirLineas('a\r\nb\rc\nd'), ['a', 'b', 'c', 'd']);
  });

  test('conserva las líneas vacías intermedias', () => {
    assert.deepEqual(dividirLineas('a\n\nb'), ['a', '', 'b']);
  });
});

describe('DEV-29 compararSecuencias', () => {
  test('encuentra la secuencia más corta de cambios', () => {
    const operaciones = compararSecuencias([...'ABCABBA'], [...'CBABAC']);
    const ediciones = operaciones.filter((operacion) => operacion.tipo !== 'igual');
    assert.equal(ediciones.length, 5);
  });

  test('reconstruye ambas secuencias', () => {
    const a = [...'navaja de acero'];
    const b = [...'navajas de latón'];
    const operaciones = compararSecuencias(a, b);
    assert.equal(operaciones.filter((op) => op.tipo !== 'agregada').map((op) => a[op.indiceA]).join(''), a.join(''));
    assert.equal(operaciones.filter((op) => op.tipo !== 'eliminada').map((op) => b[op.indiceB]).join(''), b.join(''));
  });

  test('devuelve null si se supera el límite de ediciones', () => {
    assert.equal(compararSecuencias([...'abcdef'], [...'uvwxyz'], 3), null);
  });

  test('dos secuencias vacías no tienen operaciones', () => {
    assert.deepEqual(compararSecuencias([], []), []);
  });
});

describe('DEV-29 compararTextos', () => {
  test('dos textos iguales no producen diferencias', () => {
    const resultado = compararTextos('a\nb', 'a\nb');
    assert.equal(resultado.identicos, true);
    assert.deepEqual(resultado.resumen, { agregadas: 0, eliminadas: 0, modificadas: 0 });
  });

  test('una línea añadida conserva los números de ambas versiones', () => {
    const resultado = compararTextos('a\nc', 'a\nb\nc');
    assert.deepEqual(tipos(resultado), ['igual', 'agregada', 'igual']);
    assert.deepEqual(resultado.filas[1], { tipo: 'agregada', izquierda: null, derecha: { numero: 2, texto: 'b' } });
    assert.equal(resultado.filas[2].izquierda.numero, 2);
    assert.equal(resultado.filas[2].derecha.numero, 3);
    assert.equal(resultado.resumen.agregadas, 1);
  });

  test('una línea quitada se cuenta como eliminada', () => {
    const resultado = compararTextos('a\nb\nc', 'a\nc');
    assert.deepEqual(tipos(resultado), ['igual', 'eliminada', 'igual']);
    assert.equal(resultado.resumen.eliminadas, 1);
  });

  test('una línea cambiada aparece como modificada y resalta solo lo que cambió', () => {
    const resultado = compararTextos('version: "1.0.0",', 'version: "1.1.0",');
    const [fila] = resultado.filas;
    assert.equal(fila.tipo, 'modificada');
    assert.deepEqual(
      fila.izquierda.segmentos.filter((segmento) => segmento.cambio).map((segmento) => segmento.texto),
      ['1.0.0'],
    );
    assert.deepEqual(
      fila.derecha.segmentos.filter((segmento) => segmento.cambio).map((segmento) => segmento.texto),
      ['1.1.0'],
    );
    assert.equal(fila.izquierda.segmentos.map((segmento) => segmento.texto).join(''), 'version: "1.0.0",');
  });

  test('dos líneas sin nada en común no se emparejan como modificadas', () => {
    const resultado = compararTextos('manzana roja', '42');
    assert.deepEqual(tipos(resultado), ['eliminada', 'agregada']);
  });

  test('ignorar espacios considera iguales las líneas que solo difieren en espacios', () => {
    assert.equal(compararTextos('a  =  1\n  b', 'a = 1\nb', { ignorarEspacios: true }).identicos, true);
    assert.equal(compararTextos('a  =  1', 'a = 1').identicos, false);
  });

  test('las líneas iguales muestran el texto original de cada versión', () => {
    const [fila] = compararTextos('  b', 'b', { ignorarEspacios: true }).filas;
    assert.equal(fila.izquierda.texto, '  b');
    assert.equal(fila.derecha.texto, 'b');
  });

  test('CRLF y LF se consideran iguales', () => {
    assert.equal(compararTextos('a\r\nb\r\n', 'a\nb').identicos, true);
  });

  test('comparar con un texto vacío agrega todas las líneas', () => {
    const resultado = compararTextos('', 'a\nb');
    assert.deepEqual(resultado.resumen, { agregadas: 2, eliminadas: 0, modificadas: 0 });
  });

  test('si el límite de ediciones se supera, muestra los bloques completos', () => {
    const original = Array.from({ length: 30 }, (_, indice) => `original ${indice}`).join('\n');
    const nuevo = Array.from({ length: 30 }, (_, indice) => `otra cosa ${indice * 7}`).join('\n');
    const resultado = compararTextos(`inicio\n${original}\nfin`, `inicio\n${nuevo}\nfin`, { limiteEdicion: 5 });
    assert.equal(resultado.aproximado, true);
    assert.equal(resultado.filas.length, 62);
    assert.equal(resultado.filas[0].tipo, 'igual');
    assert.equal(resultado.filas.at(-1).tipo, 'igual');
  });

  test('compara 6.000 líneas con un solo cambio', () => {
    const lineas = Array.from({ length: 6000 }, (_, indice) => `línea ${indice}`);
    const cambiadas = [...lineas];
    cambiadas[3000] = 'línea cambiada';
    const resultado = compararTextos(lineas.join('\n'), cambiadas.join('\n'));
    assert.deepEqual(resultado.resumen, { agregadas: 0, eliminadas: 0, modificadas: 1 });
  });

  test('el ejemplo de la herramienta produce el resumen documentado', () => {
    const resultado = compararTextos(EJEMPLO.ejemploOriginal, EJEMPLO.ejemploNuevo);
    assert.deepEqual(resultado.resumen, { agregadas: 1, eliminadas: 0, modificadas: 4 });
  });
});

describe('DEV-29 generarDiffUnificado', () => {
  test('sigue el formato de diff unificado con 3 líneas de contexto', () => {
    const original = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'].join('\n');
    const nuevo = ['1', '2', '3', '4', 'cinco', '6', '7', '8', '9', '10'].join('\n');
    const diff = generarDiffUnificado(compararTextos(original, nuevo), { nombreA: 'a.txt', nombreB: 'b.txt' });
    assert.equal(
      diff,
      ['--- a.txt', '+++ b.txt', '@@ -2,7 +2,7 @@', ' 2', ' 3', ' 4', '-5', '+cinco', ' 6', ' 7', ' 8', ''].join('\n'),
    );
  });

  test('separa en bloques los cambios alejados', () => {
    const original = Array.from({ length: 20 }, (_, indice) => String(indice + 1)).join('\n');
    const nuevo = original.replace(/^2$/m, 'dos').replace(/^19$/m, 'diecinueve');
    const diff = generarDiffUnificado(compararTextos(original, nuevo), { nombreA: 'a', nombreB: 'b' });
    assert.deepEqual(diff.match(/^@@.*@@$/gm), ['@@ -1,5 +1,5 @@', '@@ -16,5 +16,5 @@']);
  });

  test('un archivo nuevo empieza en la línea 0 del original', () => {
    const diff = generarDiffUnificado(compararTextos('', 'a\nb'), { nombreA: 'a', nombreB: 'b' });
    assert.ok(diff.includes('@@ -0,0 +1,2 @@\n+a\n+b\n'));
  });

  test('sin diferencias devuelve un texto vacío', () => {
    assert.equal(generarDiffUnificado(compararTextos('a', 'a'), { nombreA: 'a', nombreB: 'b' }), '');
  });
});

describe('DEV-29 validarTexto', () => {
  test('acepta texto con acentos y emojis', () => {
    assert.doesNotThrow(() => validarTexto('ñandú 👋'));
  });

  test('rechaza un texto con bytes nulos como binario', () => {
    assert.throws(() => validarTexto('PK\u0003\u0004\u0000\u0000'), { codigo: 'ARCHIVO_BINARIO' });
  });
});
