// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';

const MAXIMOS_RESULTADOS = 1000;

function errorExpresion() {
  throw new ErrorHerramienta('JSONPATH_EXPRESION_INVALIDA');
}

function leerCorchetes(expresion, inicio) {
  let comilla = '';
  let escapado = false;
  for (let indice = inicio + 1; indice < expresion.length; indice += 1) {
    const caracter = expresion[indice];
    if (comilla) {
      if (escapado) escapado = false;
      else if (caracter === '\\') escapado = true;
      else if (caracter === comilla) comilla = '';
    } else if (caracter === '"' || caracter === "'") {
      comilla = caracter;
    } else if (caracter === ']') {
      return { contenido: expresion.slice(inicio + 1, indice).trim(), siguiente: indice + 1 };
    }
  }
  errorExpresion();
}

function leerClaveEntreComillas(contenido) {
  const comilla = contenido[0];
  if ((comilla !== '"' && comilla !== "'") || contenido.at(-1) !== comilla) errorExpresion();
  if (comilla === '"') {
    try {
      const clave = JSON.parse(contenido);
      if (typeof clave !== 'string') errorExpresion();
      return clave;
    } catch {
      errorExpresion();
    }
  }
  return contenido.slice(1, -1).replace(/\\([\\'])/g, '$1');
}

function leerValorFiltro(texto) {
  if (texto.startsWith("'") && texto.endsWith("'")) return texto.slice(1, -1).replace(/\\([\\'])/g, '$1');
  try {
    return JSON.parse(texto);
  } catch {
    if (/^[A-Za-z_$][A-Za-z0-9_$-]*$/u.test(texto)) return texto;
    errorExpresion();
  }
}

function crearFiltro(contenido) {
  const coincidencia = contenido.match(/^\?\(@\.([A-Za-z_$][A-Za-z0-9_$-]*)\s*==\s*(.+)\)$/u);
  if (!coincidencia) errorExpresion();
  return { tipo: 'filtro', propiedad: coincidencia[1], valor: leerValorFiltro(coincidencia[2].trim()) };
}

function analizarExpresion(expresion) {
  if (typeof expresion !== 'string' || !expresion.startsWith('$')) errorExpresion();
  const tokens = [];
  let indice = 1;

  while (indice < expresion.length) {
    if (expresion.startsWith('..', indice)) {
      indice += 2;
      if (expresion[indice] === '*') {
        tokens.push({ tipo: 'descenso-comodin' });
        indice += 1;
      } else {
        const propiedad = expresion.slice(indice).match(/^[A-Za-z_$][A-Za-z0-9_$-]*/u)?.[0];
        if (!propiedad) errorExpresion();
        tokens.push({ tipo: 'descenso-propiedad', propiedad });
        indice += propiedad.length;
      }
    } else if (expresion[indice] === '.') {
      indice += 1;
      if (expresion[indice] === '*') {
        tokens.push({ tipo: 'comodin' });
        indice += 1;
      } else {
        const propiedad = expresion.slice(indice).match(/^[A-Za-z_$][A-Za-z0-9_$-]*/u)?.[0];
        if (!propiedad) errorExpresion();
        tokens.push({ tipo: 'propiedad', propiedad });
        indice += propiedad.length;
      }
    } else if (expresion[indice] === '[') {
      const { contenido, siguiente } = leerCorchetes(expresion, indice);
      if (contenido === '*') {
        tokens.push({ tipo: 'comodin' });
      } else if (/^\d+$/u.test(contenido)) {
        tokens.push({ tipo: 'indice', indice: Number(contenido) });
      } else if (contenido.startsWith('?(')) {
        tokens.push(crearFiltro(contenido));
      } else if (contenido.startsWith('"') || contenido.startsWith("'")) {
        tokens.push({ tipo: 'propiedad', propiedad: leerClaveEntreComillas(contenido) });
      } else {
        errorExpresion();
      }
      indice = siguiente;
    } else {
      errorExpresion();
    }
  }
  return tokens;
}

function rutaPropiedad(ruta, propiedad) {
  return /^[A-Za-z_$][A-Za-z0-9_$]*$/u.test(propiedad)
    ? `${ruta}.${propiedad}`
    : `${ruta}[${JSON.stringify(propiedad)}]`;
}

function agregarResultado(resultados, valor, ruta) {
  if (resultados.length >= MAXIMOS_RESULTADOS) throw new ErrorHerramienta('JSONPATH_DEMASIADOS_RESULTADOS');
  resultados.push({ valor, ruta });
}

function aplicarPropiedad(entradas, propiedad) {
  const resultados = [];
  for (const { valor, ruta } of entradas) {
    if (valor !== null && typeof valor === 'object' && !Array.isArray(valor) && Object.hasOwn(valor, propiedad)) {
      agregarResultado(resultados, valor[propiedad], rutaPropiedad(ruta, propiedad));
    }
  }
  return resultados;
}

function aplicarIndice(entradas, indice) {
  const resultados = [];
  for (const { valor, ruta } of entradas) {
    if (Array.isArray(valor) && indice < valor.length) agregarResultado(resultados, valor[indice], `${ruta}[${indice}]`);
  }
  return resultados;
}

function obtenerHijos(valor, ruta) {
  if (Array.isArray(valor)) return valor.map((hijo, indice) => ({ valor: hijo, ruta: `${ruta}[${indice}]` }));
  if (valor !== null && typeof valor === 'object') {
    return Object.entries(valor).map(([propiedad, hijo]) => ({ valor: hijo, ruta: rutaPropiedad(ruta, propiedad) }));
  }
  return [];
}

function aplicarComodin(entradas) {
  return entradas.flatMap(({ valor, ruta }) => obtenerHijos(valor, ruta));
}

function buscarDescendientes(valor, ruta, tipo, propiedad, resultados) {
  for (const hijo of obtenerHijos(valor, ruta)) {
    if (tipo === 'descenso-comodin' || (tipo === 'descenso-propiedad' && hijo.ruta === rutaPropiedad(ruta, propiedad))) {
      agregarResultado(resultados, hijo.valor, hijo.ruta);
    }
    buscarDescendientes(hijo.valor, hijo.ruta, tipo, propiedad, resultados);
  }
}

function aplicarFiltro(entradas, propiedad, esperado) {
  const resultados = [];
  for (const { valor, ruta } of entradas) {
    if (!Array.isArray(valor)) continue;
    valor.forEach((elemento, indice) => {
      if (elemento !== null && typeof elemento === 'object' && Object.hasOwn(elemento, propiedad) && elemento[propiedad] === esperado) {
        agregarResultado(resultados, elemento, `${ruta}[${indice}]`);
      }
    });
  }
  return resultados;
}

export function consultarJsonPath(textoJson, expresion) {
  let raiz;
  try {
    raiz = JSON.parse(textoJson);
  } catch {
    throw new ErrorHerramienta('JSON_INVALIDO');
  }
  const tokens = analizarExpresion(expresion);
  let resultados = [{ valor: raiz, ruta: '$' }];
  for (const token of tokens) {
    if (token.tipo === 'propiedad') resultados = aplicarPropiedad(resultados, token.propiedad);
    else if (token.tipo === 'indice') resultados = aplicarIndice(resultados, token.indice);
    else if (token.tipo === 'comodin') resultados = aplicarComodin(resultados);
    else if (token.tipo === 'filtro') resultados = aplicarFiltro(resultados, token.propiedad, token.valor);
    else {
      const descendientes = [];
      for (const { valor, ruta } of resultados) buscarDescendientes(valor, ruta, token.tipo, token.propiedad, descendientes);
      resultados = descendientes;
    }
  }
  return resultados;
}