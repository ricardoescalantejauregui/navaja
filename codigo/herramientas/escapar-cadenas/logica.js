// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';

const OPERACIONES_ADMITIDAS = new Set(['escapar', 'desescapar']);
const FORMATOS_ADMITIDOS = new Set(['json', 'javascript', 'csharp', 'python', 'sql', 'html', 'url']);

function escaparHtml(texto) {
  return texto
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function desescaparHtml(texto) {
  const entidades = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", '#39': "'" };
  return texto.replace(/&(#(?:x[\da-f]+|\d+)|amp|lt|gt|quot|apos);/giu, (entidad, nombre) => {
    if (nombre.startsWith('#')) {
      const codigo = nombre.startsWith('#x')
        ? Number.parseInt(nombre.slice(2), 16)
        : Number.parseInt(nombre.slice(1), 10);
      if (!Number.isInteger(codigo) || codigo > 0x10ffff || (codigo >= 0xd800 && codigo <= 0xdfff)) {
        throw new ErrorHerramienta('LITERAL_INVALIDO');
      }
      return String.fromCodePoint(codigo);
    }
    return entidades[nombre] ?? entidad;
  });
}

function escaparLiteral(texto, formato) {
  if (formato === 'sql') return `'${texto.replaceAll("'", "''")}'`;
  if (formato === 'html') return escaparHtml(texto);
  if (formato === 'url') return encodeURIComponent(texto);
  return JSON.stringify(texto).replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
}

function desescaparSql(literal) {
  const texto = literal.trim();
  if (texto.length < 2 || texto[0] !== "'" || texto.at(-1) !== "'") {
    throw new ErrorHerramienta('LITERAL_INVALIDO');
  }

  let resultado = '';
  for (let indice = 1; indice < texto.length - 1; indice += 1) {
    if (texto[indice] !== "'") {
      resultado += texto[indice];
    } else if (texto[indice + 1] === "'" && indice + 1 < texto.length - 1) {
      resultado += "'";
      indice += 1;
    } else {
      throw new ErrorHerramienta('LITERAL_INVALIDO');
    }
  }
  return resultado;
}

function desescaparLiteral(texto, formato) {
  if (formato === 'sql') return desescaparSql(texto);
  if (formato === 'html') return desescaparHtml(texto);
  if (formato === 'url') {
    try {
      return decodeURIComponent(texto);
    } catch {
      throw new ErrorHerramienta('LITERAL_INVALIDO');
    }
  }
  try {
    const resultado = JSON.parse(texto);
    if (typeof resultado !== 'string') throw new Error('El literal JSON debe ser una cadena.');
    return resultado;
  } catch {
    throw new ErrorHerramienta('LITERAL_INVALIDO');
  }
}

export function procesarCadena(texto, operacion, formato) {
  if (!OPERACIONES_ADMITIDAS.has(operacion)) {
    throw new ErrorHerramienta('OPERACION_NO_ADMITIDA', { operacion });
  }
  if (!FORMATOS_ADMITIDOS.has(formato)) throw new ErrorHerramienta('FORMATO_NO_ADMITIDO', { formato });
  return operacion === 'escapar' ? escaparLiteral(texto, formato) : desescaparLiteral(texto, formato);
}