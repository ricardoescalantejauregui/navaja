// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';

const FORMATOS_ADMITIDOS = new Set(['css', 'scss', 'javascript']);
const TOKENS_MAXIMOS = 500;
const PROFUNDIDAD_MAXIMA = 10;

function convertirNombre(nombre, ruta) {
  const normalizado = nombre.normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/([a-z0-9])([A-Z])/gu, '$1-$2')
    .replace(/[^A-Za-z0-9]+/gu, '-')
    .replace(/^-+|-+$/gu, '')
    .toLowerCase();
  if (!normalizado) throw new ErrorHerramienta('TOKENS_NOMBRE', { ruta });
  return /^\d/u.test(normalizado) ? `token-${normalizado}` : normalizado;
}

function validarValorCss(valor, ruta) {
  if (typeof valor === 'string'
    && (/[;{}\r\n]/u.test(valor) || /\/\*|\*\//u.test(valor) || /url\s*\(/iu.test(valor))) {
    throw new ErrorHerramienta('TOKENS_CSS_INSEGURO', { ruta });
  }
}

function aplanarTokens(objeto, ruta, profundidad, formato, tokens) {
  if (profundidad > PROFUNDIDAD_MAXIMA) throw new ErrorHerramienta('TOKENS_LIMITE');
  for (const [clave, valor] of Object.entries(objeto)) {
    const rutaCompleta = ruta ? `${ruta}.${clave}` : clave;
    const nombre = convertirNombre(clave, rutaCompleta);
    if (valor !== null && typeof valor === 'object' && !Array.isArray(valor)) {
      aplanarTokens(valor, nombre, profundidad + 1, formato, tokens);
    } else if (typeof valor === 'string' || (typeof valor === 'number' && Number.isFinite(valor))) {
      if (formato !== 'javascript') validarValorCss(valor, rutaCompleta);
      const nombreCompleto = ruta ? `${ruta}-${nombre}` : nombre;
      if (tokens.some((token) => token.nombre === nombreCompleto)) {
        throw new ErrorHerramienta('TOKENS_DUPLICADO', { nombre: nombreCompleto });
      }
      tokens.push({ nombre: nombreCompleto, valor });
      if (tokens.length > TOKENS_MAXIMOS) throw new ErrorHerramienta('TOKENS_LIMITE');
    } else {
      throw new ErrorHerramienta('TOKENS_VALOR', { ruta: rutaCompleta });
    }
  }
}

export function convertirTokensDiseno(texto, formato) {
  if (!FORMATOS_ADMITIDOS.has(formato)) throw new ErrorHerramienta('TOKENS_FORMATO', { formato });
  let objeto;
  try {
    objeto = JSON.parse(texto);
  } catch {
    throw new ErrorHerramienta('JSON_INVALIDO');
  }
  if (objeto === null || Array.isArray(objeto) || typeof objeto !== 'object') {
    throw new ErrorHerramienta('TOKENS_OBJETO');
  }

  const tokens = [];
  aplanarTokens(objeto, '', 0, formato, tokens);
  if (formato === 'css') {
    return `:root {\n${tokens.map(({ nombre, valor }) => `  --${nombre}: ${valor};`).join('\n')}\n}`;
  }
  if (formato === 'scss') return tokens.map(({ nombre, valor }) => `$${nombre}: ${valor};`).join('\n');
  return `export const tokensDiseno = {\n${tokens.map(({ nombre, valor }) => `  ${JSON.stringify(nombre)}: ${JSON.stringify(valor)},`).join('\n')}\n};`;
}