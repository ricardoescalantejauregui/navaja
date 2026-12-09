// SPDX-License-Identifier: AGPL-3.0-only
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { formatearSql } from './logica.js';

describe('DEV-02 formatearSql', () => {
  test('pone en mayúsculas las palabras clave y separa cláusulas', () => {
    assert.equal(
      formatearSql("select id, nombre from clientes where activo = 1 and nombre = 'from  x' order by nombre;"),
      "SELECT id,\n  nombre\nFROM clientes\nWHERE activo = 1\n  AND nombre = 'from  x'\nORDER BY nombre;",
    );
  });

  test('preserva literales y nombres de identificadores entrecomillados', () => {
    const sql = "select 'It''s  from', \"select\", `where`, [order by] from tabla";
    const resultado = formatearSql(sql);
    assert.ok(resultado.includes("'It''s  from'"));
    assert.ok(resultado.includes('"select"'));
    assert.ok(resultado.includes('`where`'));
    assert.ok(resultado.includes('[order by]'));
    assert.match(resultado, /\nFROM tabla$/);
  });

  test('preserva el texto dentro de literales dollar-quoted', () => {
    const resultado = formatearSql('select $cuerpo$from  where$cuerpo$');
    assert.ok(resultado.includes('$cuerpo$from  where$cuerpo$'));
  });

  test('conserva los comentarios de línea y de bloque', () => {
    const resultado = formatearSql('select /* from  X */ id -- where y = 1\nfrom tabla');
    assert.ok(resultado.includes('/* from  X */'));
    assert.ok(resultado.includes('-- where y = 1'));
    assert.ok(resultado.endsWith('FROM tabla'));
  });

  test('indenta las listas de valores entre paréntesis', () => {
    const resultado = formatearSql('select id from clientes where id in (1, 2, 3);');
    assert.ok(resultado.includes('IN (1,\n    2,\n    3)'));
  });

  test('devuelve una cadena vacía si la entrada solo contiene espacios', () => {
    assert.equal(formatearSql(' \n\t '), '');
  });
});