// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';

const PATRON_NUMERO = /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?$/;
const PATRON_CLAVE_SIMPLE = /^[\p{L}\p{N}_-]+$/u;
const PALABRAS_RESERVADAS = new Set(['null', 'true', 'false', '~']);

function esColeccion(valor) {
  return valor !== null && typeof valor === 'object';
}

function esColeccionVacia(valor) {
  return esColeccion(valor) && Object.keys(valor).length === 0;
}

function requiereComillas(texto) {
  const normalizado = texto.toLowerCase();
  return (
    texto === '' ||
    texto.trim() !== texto ||
    PALABRAS_RESERVADAS.has(normalizado) ||
    PATRON_NUMERO.test(texto) ||
    /^[\-?:,\[\]{}#&*!|>'"%@`]/.test(texto) ||
    /:\s|\s#|[\n\r\t]/.test(texto)
  );
}

function serializarCadena(texto) {
  return requiereComillas(texto) ? JSON.stringify(texto) : texto;
}

function serializarEscalar(valor) {
  if (typeof valor === 'string') return serializarCadena(valor);
  if (valor === null) return 'null';
  if (typeof valor === 'number' && !Number.isFinite(valor)) {
    throw new ErrorHerramienta('JSON_INVALIDO', { detalle: 'contiene un número fuera del rango admitido' });
  }
  return String(valor);
}

function serializarClave(clave) {
  return PATRON_CLAVE_SIMPLE.test(clave) && !PALABRAS_RESERVADAS.has(clave.toLowerCase())
    ? clave
    : JSON.stringify(clave);
}

function serializarYaml(valor, nivel = 0) {
  const sangria = '  '.repeat(nivel);
  if (!esColeccion(valor) || esColeccionVacia(valor)) return `${sangria}${esColeccion(valor) ? (Array.isArray(valor) ? '[]' : '{}') : serializarEscalar(valor)}`;

  if (Array.isArray(valor)) {
    return valor
      .map((elemento) => {
        if (esColeccion(elemento) && !esColeccionVacia(elemento)) {
          return `${sangria}-\n${serializarYaml(elemento, nivel + 1)}`;
        }
        const texto = esColeccion(elemento)
          ? Array.isArray(elemento) ? '[]' : '{}'
          : serializarEscalar(elemento);
        return `${sangria}- ${texto}`;
      })
      .join('\n');
  }

  return Object.entries(valor)
    .map(([clave, contenido]) => {
      const inicio = `${sangria}${serializarClave(clave)}:`;
      if (esColeccion(contenido) && !esColeccionVacia(contenido)) {
        return `${inicio}\n${serializarYaml(contenido, nivel + 1)}`;
      }
      const texto = esColeccion(contenido)
        ? Array.isArray(contenido) ? '[]' : '{}'
        : serializarEscalar(contenido);
      return `${inicio} ${texto}`;
    })
    .join('\n');
}

function quitarComentario(texto) {
  let comilla = null;
  let escapado = false;
  for (let indice = 0; indice < texto.length; indice += 1) {
    const caracter = texto[indice];
    if (comilla === '"' && escapado) {
      escapado = false;
      continue;
    }
    if (comilla === '"' && caracter === '\\') {
      escapado = true;
      continue;
    }
    if (caracter === comilla) {
      if (comilla === "'" && texto[indice + 1] === "'") indice += 1;
      else comilla = null;
      continue;
    }
    if (!comilla && (caracter === '"' || caracter === "'")) {
      comilla = caracter;
      continue;
    }
    if (!comilla && caracter === '#' && (indice === 0 || /\s/.test(texto[indice - 1]))) {
      return texto.slice(0, indice).trimEnd();
    }
  }
  return texto.trimEnd();
}

function buscarSeparadorMapa(texto) {
  let comilla = null;
  let escapado = false;
  for (let indice = 0; indice < texto.length; indice += 1) {
    const caracter = texto[indice];
    if (comilla === '"' && escapado) {
      escapado = false;
    } else if (comilla === '"' && caracter === '\\') {
      escapado = true;
    } else if (caracter === comilla) {
      if (comilla === "'" && texto[indice + 1] === "'") indice += 1;
      else comilla = null;
    } else if (!comilla && (caracter === '"' || caracter === "'")) {
      comilla = caracter;
    } else if (!comilla && caracter === ':' && (indice === texto.length - 1 || /\s/.test(texto[indice + 1]))) {
      return indice;
    }
  }
  return -1;
}

function crearErrorYaml(linea, detalle) {
  return new ErrorHerramienta('YAML_INVALIDO', { linea, detalle });
}

function prepararLineas(texto) {
  const lineas = [];
  const originales = texto.replaceAll('\r\n', '\n').replaceAll('\r', '\n').split('\n');
  for (let indice = 0; indice < originales.length; indice += 1) {
    const original = originales[indice];
    const prefijo = original.match(/^[ \t]*/)[0];
    if (prefijo.includes('\t')) throw crearErrorYaml(indice + 1, 'La sangría no puede usar tabuladores');
    const contenido = quitarComentario(original.slice(prefijo.length)).trimEnd();
    if (contenido === '' || contenido === '---' || contenido === '...') continue;
    const linea = { sangria: prefijo.length, contenido, numero: indice + 1 };
    const restoLista = contenido.startsWith('- ') ? contenido.slice(2).trimStart() : '';
    if (restoLista && buscarSeparadorMapa(restoLista) > 0) {
      lineas.push({ ...linea, contenido: '-' });
      lineas.push({ sangria: linea.sangria + 2, contenido: restoLista, numero: linea.numero });
    } else {
      lineas.push(linea);
    }
  }
  return lineas;
}

function leerCadenaConComillas(texto, linea) {
  if (texto.startsWith('"')) {
    try {
      const valor = JSON.parse(texto);
      if (typeof valor !== 'string') throw new Error();
      return valor;
    } catch {
      throw crearErrorYaml(linea, 'Cadena entre comillas no válida');
    }
  }
  if (!texto.endsWith("'") || texto.length === 1) {
    throw crearErrorYaml(linea, 'Cadena entre comillas no válida');
  }
  const interior = texto.slice(1, -1);
  if (/(^|[^'])'(?:[^']|$)/.test(interior)) throw crearErrorYaml(linea, 'Cadena entre comillas no válida');
  return interior.replaceAll("''", "'");
}

function leerEscalar(texto, linea) {
  const valor = texto.trim();
  if (/^[&*!|>@`]/.test(valor)) throw new ErrorHerramienta('YAML_TIPO_NO_ADMITIDO', { linea });
  if (valor.startsWith('"') || valor.startsWith("'")) return leerCadenaConComillas(valor, linea);
  if (valor === '[]') return [];
  if (valor === '{}') return {};
  if (valor.startsWith('[') || valor.startsWith('{')) {
    try {
      return JSON.parse(valor);
    } catch {
      throw crearErrorYaml(linea, 'Colección en línea no válida');
    }
  }
  if (valor === 'null' || valor === '~') return null;
  if (valor === 'true') return true;
  if (valor === 'false') return false;
  if (PATRON_NUMERO.test(valor)) {
    const numero = Number(valor);
    if (!Number.isFinite(numero)) throw crearErrorYaml(linea, 'El número está fuera del rango admitido');
    return numero;
  }
  if (buscarSeparadorMapa(valor) >= 0) throw crearErrorYaml(linea, 'Los dos puntos de una cadena deben ir entre comillas');
  return valor;
}

function leerClave(texto, linea) {
  const clave = texto.trim();
  if (clave.startsWith('"') || clave.startsWith("'")) return leerCadenaConComillas(clave, linea);
  if (clave === '' || /^[&*!|>@`]/.test(clave)) throw new ErrorHerramienta('YAML_TIPO_NO_ADMITIDO', { linea });
  return clave;
}

function analizarYaml(texto) {
  const lineas = prepararLineas(texto);
  if (lineas.length === 0) return null;

  function leerBloque(inicio, sangria) {
    const primera = lineas[inicio];
    if (primera.sangria !== sangria) throw crearErrorYaml(primera.numero, 'Sangría inesperada');
    const esLista = primera.contenido === '-' || primera.contenido.startsWith('- ');
    const esMapa = buscarSeparadorMapa(primera.contenido) > 0;
    if (!esLista && !esMapa) return { valor: leerEscalar(primera.contenido, primera.numero), siguiente: inicio + 1 };

    const resultado = esLista ? [] : Object.create(null);
    let indice = inicio;
    while (indice < lineas.length && lineas[indice].sangria >= sangria) {
      const actual = lineas[indice];
      if (actual.sangria > sangria) throw crearErrorYaml(actual.numero, 'Sangría inesperada');
      const actualEsLista = actual.contenido === '-' || actual.contenido.startsWith('- ');
      if (actualEsLista !== esLista) throw crearErrorYaml(actual.numero, 'No se pueden mezclar mapas y listas al mismo nivel');

      if (esLista) {
        const contenido = actual.contenido.slice(1).trimStart();
        if (contenido !== '') {
          resultado.push(leerEscalar(contenido, actual.numero));
          indice += 1;
        } else if (lineas[indice + 1]?.sangria > sangria) {
          const hijo = leerBloque(indice + 1, lineas[indice + 1].sangria);
          resultado.push(hijo.valor);
          indice = hijo.siguiente;
        } else {
          resultado.push(null);
          indice += 1;
        }
        continue;
      }

      const separador = buscarSeparadorMapa(actual.contenido);
      if (separador <= 0) throw crearErrorYaml(actual.numero, 'Se esperaba una clave seguida de dos puntos');
      const clave = leerClave(actual.contenido.slice(0, separador), actual.numero);
      if (Object.hasOwn(resultado, clave)) throw crearErrorYaml(actual.numero, `La clave «${clave}» está repetida`);
      const contenido = actual.contenido.slice(separador + 1).trimStart();
      if (contenido !== '') {
        resultado[clave] = leerEscalar(contenido, actual.numero);
        indice += 1;
      } else if (lineas[indice + 1]?.sangria > sangria) {
        const hijo = leerBloque(indice + 1, lineas[indice + 1].sangria);
        resultado[clave] = hijo.valor;
        indice = hijo.siguiente;
      } else {
        resultado[clave] = null;
        indice += 1;
      }
    }
    return { valor: resultado, siguiente: indice };
  }

  const analisis = leerBloque(0, lineas[0].sangria);
  if (lineas[0].sangria !== 0) throw crearErrorYaml(lineas[0].numero, 'El documento debe comenzar sin sangría');
  if (analisis.siguiente < lineas.length) {
    throw crearErrorYaml(lineas[analisis.siguiente].numero, 'Contenido inesperado');
  }
  return analisis.valor;
}

export function convertirJsonAYaml(texto) {
  try {
    return serializarYaml(JSON.parse(texto));
  } catch (fallo) {
    if (fallo instanceof ErrorHerramienta) throw fallo;
    throw new ErrorHerramienta('JSON_INVALIDO', { detalle: 'revisa comas, comillas, llaves y corchetes' });
  }
}

export function convertirYamlAJson(texto) {
  return JSON.stringify(analizarYaml(texto), null, 2);
}