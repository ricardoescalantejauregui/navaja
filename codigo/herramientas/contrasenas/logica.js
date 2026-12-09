// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';

const CARACTERES = {
  minusculas: 'abcdefghijklmnopqrstuvwxyz',
  mayusculas: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  numeros: '0123456789',
  simbolos: '!@#$%^&*()-_=+[]{}:;,.?',
};

function validarLongitud(longitud) {
  if (!Number.isInteger(longitud) || longitud < 8 || longitud > 128) {
    throw new ErrorHerramienta('LONGITUD_INVALIDA');
  }
}

function validarTipos(tipos) {
  if (!Array.isArray(tipos) || tipos.length === 0) {
    throw new ErrorHerramienta('TIPOS_REQUERIDOS');
  }
  const unicos = [...new Set(tipos)];
  for (const tipo of unicos) {
    if (!Object.hasOwn(CARACTERES, tipo)) throw new ErrorHerramienta('TIPO_NO_ADMITIDO', { tipo });
  }
  return unicos;
}

function obtenerBytesAleatorios(cantidad, fuenteAleatoria) {
  if (typeof fuenteAleatoria?.getRandomValues !== 'function') {
    throw new ErrorHerramienta('CRIPTO_NO_DISPONIBLE');
  }
  try {
    return fuenteAleatoria.getRandomValues(new Uint8Array(cantidad));
  } catch {
    throw new ErrorHerramienta('CRIPTO_NO_DISPONIBLE');
  }
}

function obtenerIndiceAleatorio(maximo, fuenteAleatoria) {
  const limite = Math.floor(256 / maximo) * maximo;
  let byte;
  do {
    [byte] = obtenerBytesAleatorios(1, fuenteAleatoria);
  } while (byte >= limite);
  return byte % maximo;
}

function elegirCaracter(caracteres, fuenteAleatoria) {
  return caracteres[obtenerIndiceAleatorio(caracteres.length, fuenteAleatoria)];
}

function mezclarCaracteres(caracteres, fuenteAleatoria) {
  for (let indice = caracteres.length - 1; indice > 0; indice -= 1) {
    const indiceAleatorio = obtenerIndiceAleatorio(indice + 1, fuenteAleatoria);
    [caracteres[indice], caracteres[indiceAleatorio]] = [caracteres[indiceAleatorio], caracteres[indice]];
  }
}

export function generarContrasena(longitud, tipos, fuenteAleatoria = globalThis.crypto) {
  validarLongitud(longitud);
  const tiposElegidos = validarTipos(tipos);
  const conjunto = tiposElegidos.map((tipo) => CARACTERES[tipo]).join('');
  const contrasena = tiposElegidos.map((tipo) => elegirCaracter(CARACTERES[tipo], fuenteAleatoria));

  while (contrasena.length < longitud) contrasena.push(elegirCaracter(conjunto, fuenteAleatoria));
  mezclarCaracteres(contrasena, fuenteAleatoria);

  return {
    contrasena: contrasena.join(''),
    entropia: Number((longitud * Math.log2(conjunto.length)).toFixed(2)),
  };
}