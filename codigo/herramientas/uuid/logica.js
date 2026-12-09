// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';

const TIPOS_ADMITIDOS = new Set(['uuid-v4', 'uuid-v7', 'ulid', 'nanoid']);
const ALFABETO_ULID = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const ALFABETO_NANOID = '_-0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
const MAXIMA_FECHA = 2 ** 48 - 1;

function validarCantidad(cantidad) {
  if (!Number.isInteger(cantidad) || cantidad < 1 || cantidad > 1000) {
    throw new ErrorHerramienta('CANTIDAD_INVALIDA');
  }
}

function validarFecha(fecha) {
  if (!Number.isSafeInteger(fecha) || fecha < 0 || fecha > MAXIMA_FECHA) {
    throw new ErrorHerramienta('FECHA_INVALIDA');
  }
}

function obtenerBytesAleatorios(cantidad, fuenteAleatoria) {
  if (typeof fuenteAleatoria?.getRandomValues !== 'function') {
    throw new ErrorHerramienta('CRIPTO_NO_DISPONIBLE');
  }

  const bytes = new Uint8Array(cantidad);
  try {
    fuenteAleatoria.getRandomValues(bytes);
  } catch {
    throw new ErrorHerramienta('CRIPTO_NO_DISPONIBLE');
  }
  return bytes;
}

function representarUuid(bytes) {
  const hexadecimal = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  return `${hexadecimal.slice(0, 8)}-${hexadecimal.slice(8, 12)}-${hexadecimal.slice(12, 16)}-${hexadecimal.slice(16, 20)}-${hexadecimal.slice(20)}`;
}

function crearUuidV4(fuenteAleatoria) {
  const bytes = obtenerBytesAleatorios(16, fuenteAleatoria);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  return representarUuid(bytes);
}

function agregarFecha(bytes, fecha) {
  let milisegundos = BigInt(fecha);
  for (let indice = 5; indice >= 0; indice -= 1) {
    bytes[indice] = Number(milisegundos & 0xffn);
    milisegundos >>= 8n;
  }
}

function crearUuidV7(fuenteAleatoria, fecha) {
  const bytes = obtenerBytesAleatorios(16, fuenteAleatoria);
  agregarFecha(bytes, fecha);
  bytes[6] = (bytes[6] & 0x0f) | 0x70;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  return representarUuid(bytes);
}

function crearUlid(fuenteAleatoria, fecha) {
  const bytes = obtenerBytesAleatorios(16, fuenteAleatoria);
  agregarFecha(bytes, fecha);

  let valor = BigInt(`0x${Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')}`);
  let ulid = '';
  for (let indice = 0; indice < 26; indice += 1) {
    ulid = ALFABETO_ULID[Number(valor & 31n)] + ulid;
    valor >>= 5n;
  }
  return ulid;
}

function crearNanoid(fuenteAleatoria) {
  const bytes = obtenerBytesAleatorios(21, fuenteAleatoria);
  return Array.from(bytes, (byte) => ALFABETO_NANOID[byte & 63]).join('');
}

export function generarIdentificadores(tipo, cantidad, fuenteAleatoria = globalThis.crypto, fecha = Date.now()) {
  if (!TIPOS_ADMITIDOS.has(tipo)) {
    throw new ErrorHerramienta('TIPO_NO_ADMITIDO', { tipo });
  }
  validarCantidad(cantidad);
  if (tipo === 'uuid-v7' || tipo === 'ulid') validarFecha(fecha);

  const generadores = {
    'uuid-v4': () => crearUuidV4(fuenteAleatoria),
    'uuid-v7': () => crearUuidV7(fuenteAleatoria, fecha),
    ulid: () => crearUlid(fuenteAleatoria, fecha),
    nanoid: () => crearNanoid(fuenteAleatoria),
  };
  return Array.from({ length: cantidad }, generadores[tipo]);
}