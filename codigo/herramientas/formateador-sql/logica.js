// SPDX-License-Identifier: AGPL-3.0-only
const PALABRAS_CLAVE = new Set([
  'ALL', 'ALTER', 'AND', 'AS', 'ASC', 'BEGIN', 'BETWEEN', 'BY', 'CASE', 'CHECK', 'COMMIT', 'CONSTRAINT',
  'CREATE', 'CROSS', 'CURRENT_DATE', 'CURRENT_TIME', 'CURRENT_TIMESTAMP', 'DEFAULT', 'DELETE', 'DESC', 'DISTINCT',
  'DROP', 'ELSE', 'END', 'EXCEPT', 'EXISTS', 'FETCH', 'FOREIGN', 'FROM', 'FULL', 'GROUP', 'HAVING', 'IN',
  'INDEX', 'INNER', 'INSERT', 'INTERSECT', 'INTO', 'IS', 'JOIN', 'KEY', 'LEFT', 'LIKE', 'LIMIT', 'NOT', 'NULL',
  'OFFSET', 'ON', 'OR', 'ORDER', 'OUTER', 'PRIMARY', 'REFERENCES', 'RETURNING', 'RIGHT', 'ROLLBACK', 'SELECT',
  'SET', 'TABLE', 'THEN', 'UNION', 'UNIQUE', 'UPDATE', 'VALUES', 'VIEW', 'WHEN', 'WHERE', 'WITH',
]);
const INICIOS_CLAUSULA = new Set([
  'DELETE', 'EXCEPT', 'FETCH', 'FROM', 'FULL', 'GROUP', 'HAVING', 'INNER', 'INSERT', 'INTERSECT', 'JOIN', 'LEFT',
  'LIMIT', 'OFFSET', 'ON', 'ORDER', 'RETURNING', 'RIGHT', 'SELECT', 'SET', 'UNION', 'UPDATE', 'VALUES', 'WHERE',
]);
const TIPOS_JOIN = new Set(['CROSS', 'FULL', 'INNER', 'LEFT', 'NATURAL', 'OUTER', 'RIGHT']);

function leerComillas(texto, inicio, apertura, cierre = apertura) {
  let indice = inicio + apertura.length;
  while (indice < texto.length) {
    if (texto[indice] === '\\' && indice + 1 < texto.length) {
      indice += 2;
    } else if (texto.startsWith(cierre, indice)) {
      if (texto.startsWith(cierre + cierre, indice)) indice += cierre.length * 2;
      else return indice + cierre.length;
    } else {
      indice += 1;
    }
  }
  return texto.length;
}

function leerComentarioBloque(texto, inicio) {
  let indice = inicio + 2;
  let profundidad = 1;
  while (indice < texto.length && profundidad > 0) {
    if (texto.startsWith('/*', indice)) {
      profundidad += 1;
      indice += 2;
    } else if (texto.startsWith('*/', indice)) {
      profundidad -= 1;
      indice += 2;
    } else {
      indice += 1;
    }
  }
  return indice;
}

function tokenizarSql(texto) {
  const tokens = [];
  let indice = 0;
  while (indice < texto.length) {
    const inicio = indice;
    const caracter = texto[indice];
    if (/\s/u.test(caracter)) {
      indice += 1;
      while (indice < texto.length && /\s/u.test(texto[indice])) indice += 1;
      tokens.push({ tipo: 'espacio', valor: texto.slice(inicio, indice) });
    } else if (texto.startsWith('--', indice)) {
      indice += 2;
      while (indice < texto.length && texto[indice] !== '\n' && texto[indice] !== '\r') indice += 1;
      tokens.push({ tipo: 'comentario-linea', valor: texto.slice(inicio, indice) });
    } else if (texto.startsWith('/*', indice)) {
      indice = leerComentarioBloque(texto, indice);
      tokens.push({ tipo: 'comentario-bloque', valor: texto.slice(inicio, indice) });
    } else if (caracter === "'" || caracter === '"' || caracter === '`') {
      indice = leerComillas(texto, indice, caracter);
      tokens.push({ tipo: 'entrecomillado', valor: texto.slice(inicio, indice) });
    } else if (caracter === '[') {
      indice = leerComillas(texto, indice, '[', ']');
      tokens.push({ tipo: 'entrecomillado', valor: texto.slice(inicio, indice) });
    } else if (caracter === '$') {
      const delimitador = texto.slice(indice).match(/^\$(?:[A-Za-z_][A-Za-z0-9_]*)?\$/)?.[0];
      if (delimitador) {
        const cierre = texto.indexOf(delimitador, indice + delimitador.length);
        indice = cierre === -1 ? texto.length : cierre + delimitador.length;
        tokens.push({ tipo: 'entrecomillado', valor: texto.slice(inicio, indice) });
      } else {
        tokens.push({ tipo: 'simbolo', valor: caracter });
        indice += 1;
      }
    } else if (/[A-Za-z_]/u.test(caracter)) {
      indice += 1;
      while (indice < texto.length && /[A-Za-z0-9_$]/u.test(texto[indice])) indice += 1;
      tokens.push({ tipo: 'palabra', valor: texto.slice(inicio, indice) });
    } else if ('(),.;'.includes(caracter)) {
      tokens.push({ tipo: caracter, valor: caracter });
      indice += 1;
    } else {
      const operador = texto.slice(indice).match(/^(?:<=|>=|<>|!=|==|::|\|\||->>|->|=>|\+=|-=|\*=|\/=)/)?.[0];
      const valor = operador ?? caracter;
      tokens.push({ tipo: 'operador', valor });
      indice += valor.length;
    }
  }
  return tokens;
}

function formatearTokens(tokens) {
  const lineas = [];
  let linea = '';
  let profundidad = 0;
  let espacioPendiente = false;
  let anterior = null;

  function nuevaLinea(sangria = profundidad) {
    if (linea.trim()) lineas.push(linea.trimEnd());
    linea = '  '.repeat(Math.max(0, sangria));
    espacioPendiente = false;
  }

  function agregar(valor, separar = espacioPendiente) {
    if (separar && linea.length > 0 && !/\s$/u.test(linea)) linea += ' ';
    linea += valor;
    espacioPendiente = false;
  }

  for (const token of tokens) {
    if (token.tipo === 'espacio') {
      espacioPendiente = true;
      continue;
    }
    if (token.tipo === 'comentario-linea') {
      agregar(token.valor, linea.trim() !== '');
      nuevaLinea(0);
      anterior = token;
      continue;
    }
    if (token.tipo === 'palabra') {
      const palabra = token.valor.toUpperCase();
      const clave = PALABRAS_CLAVE.has(palabra);
      const anteriorMayusculas = anterior?.tipo === 'palabra' ? anterior.valor.toUpperCase() : '';
      if (INICIOS_CLAUSULA.has(palabra) && linea.trim() && !(palabra === 'JOIN' && TIPOS_JOIN.has(anteriorMayusculas))) {
        nuevaLinea(profundidad);
      } else if ((palabra === 'AND' || palabra === 'OR') && linea.trim()) {
        nuevaLinea(profundidad + 1);
      }
      agregar(clave ? palabra : token.valor);
    } else if (token.tipo === '(') {
      const necesitaEspacio = anterior?.tipo === 'palabra' ? PALABRAS_CLAVE.has(anterior.valor.toUpperCase()) : false;
      agregar('(', necesitaEspacio || (espacioPendiente && anterior?.tipo !== 'palabra'));
      profundidad += 1;
    } else if (token.tipo === ')') {
      profundidad = Math.max(0, profundidad - 1);
      agregar(')', false);
    } else if (token.tipo === ',') {
      agregar(',', false);
      nuevaLinea(profundidad + 1);
    } else if (token.tipo === ';') {
      agregar(';', false);
      nuevaLinea(0);
    } else if (token.tipo === '.') {
      agregar('.', false);
    } else {
      agregar(token.valor);
    }

    if (token.tipo !== 'espacio') anterior = token;
  }

  if (linea.trim()) lineas.push(linea.trimEnd());
  return lineas.join('\n').trim();
}

export function formatearSql(texto) {
  return formatearTokens(tokenizarSql(texto));
}