// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';

const TIPOS_ADMITIDOS = new Set(['array', 'boolean', 'integer', 'null', 'number', 'object', 'string']);
const CLAVES_ADMITIDAS = new Set([
  '$comment', '$id', '$schema', 'description', 'default', 'enum', 'items', 'maximum', 'minimum', 'pattern',
  'properties', 'required', 'title', 'type',
]);
const LIMITE_ERRORES = 100;

function convertirJson(texto, codigoError) {
  try {
    return JSON.parse(texto);
  } catch {
    throw new ErrorHerramienta(codigoError);
  }
}

function esObjeto(valor) {
  return valor !== null && typeof valor === 'object' && !Array.isArray(valor);
}

function rutaPropiedad(ruta, propiedad) {
  return /^[A-Za-z_$][A-Za-z0-9_$]*$/u.test(propiedad)
    ? `${ruta}.${propiedad}`
    : `${ruta}[${JSON.stringify(propiedad)}]`;
}

function validarDefinicionEsquema(esquema, ruta) {
  if (!esObjeto(esquema)) throw new ErrorHerramienta('ESQUEMA_OBJETO_REQUERIDO', { ruta });
  for (const clave of Object.keys(esquema)) {
    if (!CLAVES_ADMITIDAS.has(clave)) throw new ErrorHerramienta('ESQUEMA_CLAVE_NO_ADMITIDA', { clave, ruta });
  }

  if (Object.hasOwn(esquema, 'type')) {
    const tipos = Array.isArray(esquema.type) ? esquema.type : [esquema.type];
    if (tipos.length === 0 || tipos.some((tipo) => typeof tipo !== 'string' || !TIPOS_ADMITIDOS.has(tipo))) {
      throw new ErrorHerramienta('ESQUEMA_INVALIDO', { detalle: `type en ${ruta}` });
    }
  }
  if (Object.hasOwn(esquema, 'required')
    && (!Array.isArray(esquema.required) || esquema.required.some((propiedad) => typeof propiedad !== 'string'))) {
    throw new ErrorHerramienta('ESQUEMA_INVALIDO', { detalle: `required en ${ruta}` });
  }
  if (Object.hasOwn(esquema, 'properties')) {
    if (!esObjeto(esquema.properties)) throw new ErrorHerramienta('ESQUEMA_INVALIDO', { detalle: `properties en ${ruta}` });
    for (const [propiedad, definicion] of Object.entries(esquema.properties)) {
      validarDefinicionEsquema(definicion, rutaPropiedad(ruta, propiedad));
    }
  }
  if (Object.hasOwn(esquema, 'items')) validarDefinicionEsquema(esquema.items, `${ruta}[]`);
  if (Object.hasOwn(esquema, 'enum') && !Array.isArray(esquema.enum)) {
    throw new ErrorHerramienta('ESQUEMA_INVALIDO', { detalle: `enum en ${ruta}` });
  }
  for (const clave of ['minimum', 'maximum']) {
    if (Object.hasOwn(esquema, clave) && (typeof esquema[clave] !== 'number' || !Number.isFinite(esquema[clave]))) {
      throw new ErrorHerramienta('ESQUEMA_INVALIDO', { detalle: `${clave} en ${ruta}` });
    }
  }
  if (Object.hasOwn(esquema, 'pattern')) {
    if (typeof esquema.pattern !== 'string') throw new ErrorHerramienta('ESQUEMA_INVALIDO', { detalle: `pattern en ${ruta}` });
    try {
      new RegExp(esquema.pattern);
    } catch {
      throw new ErrorHerramienta('ESQUEMA_PATRON_INVALIDO', { ruta });
    }
  }
}

function tipoDe(valor) {
  if (valor === null) return 'null';
  if (Array.isArray(valor)) return 'array';
  if (typeof valor === 'number') return Number.isInteger(valor) ? 'integer' : 'number';
  if (typeof valor === 'boolean') return 'boolean';
  if (typeof valor === 'string') return 'string';
  return 'object';
}

function coincideTipo(valor, tipos) {
  return tipos.some((tipo) => {
    if (tipo === 'number') return typeof valor === 'number';
    if (tipo === 'object') return esObjeto(valor);
    return tipoDe(valor) === tipo;
  });
}

function valoresIguales(primero, segundo) {
  if (primero === segundo) return true;
  if (primero === null || segundo === null || typeof primero !== 'object' || typeof segundo !== 'object') return false;
  if (Array.isArray(primero) || Array.isArray(segundo)) {
    return Array.isArray(primero) && Array.isArray(segundo)
      && primero.length === segundo.length
      && primero.every((valor, indice) => valoresIguales(valor, segundo[indice]));
  }
  const clavesPrimero = Object.keys(primero).sort();
  const clavesSegundo = Object.keys(segundo).sort();
  return clavesPrimero.length === clavesSegundo.length
    && clavesPrimero.every((clave, indice) => clave === clavesSegundo[indice] && valoresIguales(primero[clave], segundo[clave]));
}

function agregarError(resultado, error) {
  if (resultado.errores.length < LIMITE_ERRORES) resultado.errores.push(error);
  else resultado.erroresTruncados = true;
}

function validarValor(valor, esquema, ruta, resultado) {
  if (resultado.errores.length >= LIMITE_ERRORES) {
    resultado.erroresTruncados = true;
    return;
  }

  if (Object.hasOwn(esquema, 'type')) {
    const tipos = Array.isArray(esquema.type) ? esquema.type : [esquema.type];
    if (!coincideTipo(valor, tipos)) {
      agregarError(resultado, {
        ruta,
        codigo: 'TIPO_INCORRECTO',
        datos: { esperado: tipos.join(' | '), actual: tipoDe(valor) },
      });
      return;
    }
  }
  if (esquema.enum && !esquema.enum.some((opcion) => valoresIguales(valor, opcion))) {
    agregarError(resultado, { ruta, codigo: 'ENUM_NO_ADMITIDO', datos: { valores: esquema.enum.map((opcion) => JSON.stringify(opcion)).join(', ') } });
  }
  if (typeof valor === 'number') {
    if (Object.hasOwn(esquema, 'minimum') && valor < esquema.minimum) {
      agregarError(resultado, { ruta, codigo: 'MINIMO', datos: { minimo: esquema.minimum, valor } });
    }
    if (Object.hasOwn(esquema, 'maximum') && valor > esquema.maximum) {
      agregarError(resultado, { ruta, codigo: 'MAXIMO', datos: { maximo: esquema.maximum, valor } });
    }
  }
  if (typeof valor === 'string' && esquema.pattern !== undefined && !new RegExp(esquema.pattern).test(valor)) {
    agregarError(resultado, { ruta, codigo: 'PATRON_NO_COINCIDE', datos: { patron: esquema.pattern } });
  }
  if (esObjeto(valor) && esquema.required) {
    for (const propiedad of esquema.required) {
      if (!Object.hasOwn(valor, propiedad)) {
        agregarError(resultado, { ruta: rutaPropiedad(ruta, propiedad), codigo: 'PROPIEDAD_REQUERIDA', datos: { propiedad } });
      }
    }
  }
  if (esObjeto(valor) && esquema.properties) {
    for (const [propiedad, definicion] of Object.entries(esquema.properties)) {
      if (Object.hasOwn(valor, propiedad)) validarValor(valor[propiedad], definicion, rutaPropiedad(ruta, propiedad), resultado);
    }
  }
  if (Array.isArray(valor) && esquema.items) {
    valor.forEach((elemento, indice) => validarValor(elemento, esquema.items, `${ruta}[${indice}]`, resultado));
  }
}

export function validarJsonEsquema(textoJson, textoEsquema) {
  const valor = convertirJson(textoJson, 'JSON_INVALIDO');
  const esquema = convertirJson(textoEsquema, 'ESQUEMA_JSON_INVALIDO');
  validarDefinicionEsquema(esquema, '$');
  const resultado = { errores: [], erroresTruncados: false };
  validarValor(valor, esquema, '$', resultado);
  return { valido: resultado.errores.length === 0, ...resultado };
}