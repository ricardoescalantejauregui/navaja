// SPDX-License-Identifier: AGPL-3.0-only
// Comparación de dos versiones de un texto: por líneas y, dentro de las líneas modificadas, por palabras.
import { ErrorHerramienta } from '../../nucleo/errores.js';

const LIMITE_EDICION_LINEAS = 2000;
const LIMITE_EDICION_PALABRAS = 300;
const SIMILITUD_MINIMA = 0.4;
const VENTANA_EMPAREJAMIENTO = 20;
const PATRON_PALABRAS = /[\p{L}\p{N}_]+(?:[.-][\p{L}\p{N}_]+)*|\s+|[^]/gu;

export function validarTexto(texto) {
  if (texto.includes('\u0000')) throw new ErrorHerramienta('ARCHIVO_BINARIO');
}

export function dividirLineas(texto) {
  if (texto === '') return [];
  const lineas = texto.split(/\r\n|\r|\n/);
  if (lineas.at(-1) === '') lineas.pop();
  return lineas;
}

function recortarComunes(a, b) {
  let inicio = 0;
  while (inicio < a.length && inicio < b.length && a[inicio] === b[inicio]) inicio += 1;
  let finA = a.length;
  let finB = b.length;
  while (finA > inicio && finB > inicio && a[finA - 1] === b[finB - 1]) {
    finA -= 1;
    finB -= 1;
  }
  return { inicio, finA, finB };
}

// Algoritmo de Myers sobre el tramo central. Devuelve las operaciones o null si supera el límite.
function buscarCaminoMinimo(a, b, limite) {
  const n = a.length;
  const m = b.length;
  const maximo = n + m;
  const desplazamiento = maximo + 1;
  const v = new Int32Array(2 * maximo + 3);
  const traza = [];

  for (let d = 0; d <= maximo; d += 1) {
    if (d > limite) return null;
    for (let k = -d; k <= d; k += 2) {
      let x = k === -d || (k !== d && v[desplazamiento + k - 1] < v[desplazamiento + k + 1])
        ? v[desplazamiento + k + 1]
        : v[desplazamiento + k - 1] + 1;
      let y = x - k;
      while (x < n && y < m && a[x] === b[y]) {
        x += 1;
        y += 1;
      }
      v[desplazamiento + k] = x;
      if (x >= n && y >= m) {
        traza.push(v.slice(desplazamiento - d, desplazamiento + d + 1));
        return reconstruirCamino(traza, n, m);
      }
    }
    traza.push(v.slice(desplazamiento - d, desplazamiento + d + 1));
  }
  return [];
}

function reconstruirCamino(traza, n, m) {
  const operaciones = [];
  let x = n;
  let y = m;
  for (let d = traza.length - 1; d > 0; d -= 1) {
    const anterior = traza[d - 1];
    const valor = (k) => anterior[k + d - 1];
    const k = x - y;
    const kPrevio = k === -d || (k !== d && valor(k - 1) < valor(k + 1)) ? k + 1 : k - 1;
    const xPrevio = valor(kPrevio);
    const yPrevio = xPrevio - kPrevio;
    while (x > xPrevio && y > yPrevio && x - 1 >= (kPrevio === k + 1 ? xPrevio : xPrevio + 1)) {
      x -= 1;
      y -= 1;
      operaciones.push({ tipo: 'igual', indiceA: x, indiceB: y });
    }
    if (kPrevio === k + 1) {
      operaciones.push({ tipo: 'agregada', indiceA: x, indiceB: y - 1 });
    } else {
      operaciones.push({ tipo: 'eliminada', indiceA: x - 1, indiceB: y });
    }
    x = xPrevio;
    y = yPrevio;
  }
  while (x > 0 && y > 0) {
    x -= 1;
    y -= 1;
    operaciones.push({ tipo: 'igual', indiceA: x, indiceB: y });
  }
  return operaciones.reverse();
}

// Compara dos listas de valores y devuelve las operaciones del camino más corto, o null si supera el límite.
export function compararSecuencias(a, b, limite = Infinity) {
  const { inicio, finA, finB } = recortarComunes(a, b);
  const centro = buscarCaminoMinimo(a.slice(inicio, finA), b.slice(inicio, finB), limite);
  if (centro === null) return null;

  const operaciones = [];
  for (let indice = 0; indice < inicio; indice += 1) operaciones.push({ tipo: 'igual', indiceA: indice, indiceB: indice });
  for (const operacion of centro) {
    operaciones.push({ ...operacion, indiceA: operacion.indiceA + inicio, indiceB: operacion.indiceB + inicio });
  }
  for (let indice = 0; indice < a.length - finA; indice += 1) {
    operaciones.push({ tipo: 'igual', indiceA: finA + indice, indiceB: finB + indice });
  }
  return operaciones;
}

function unirSegmentos(segmentos) {
  const unidos = [];
  for (const segmento of segmentos) {
    const ultimo = unidos.at(-1);
    if (ultimo && ultimo.cambio === segmento.cambio) ultimo.texto += segmento.texto;
    else unidos.push({ ...segmento });
  }
  return unidos;
}

// Compara dos líneas por palabras y devuelve sus segmentos y cuánto se parecen (de 0 a 1).
function compararLinea(textoA, textoB) {
  const palabrasA = textoA.match(PATRON_PALABRAS) ?? [];
  const palabrasB = textoB.match(PATRON_PALABRAS) ?? [];
  const operaciones = compararSecuencias(palabrasA, palabrasB, LIMITE_EDICION_PALABRAS);
  if (operaciones === null) {
    return {
      similitud: 0,
      izquierda: [{ texto: textoA, cambio: true }],
      derecha: [{ texto: textoB, cambio: true }],
    };
  }

  const izquierda = [];
  const derecha = [];
  let caracteresIguales = 0;
  for (const { tipo, indiceA, indiceB } of operaciones) {
    if (tipo === 'igual') {
      izquierda.push({ texto: palabrasA[indiceA], cambio: false });
      derecha.push({ texto: palabrasB[indiceB], cambio: false });
      caracteresIguales += palabrasA[indiceA].length;
    } else if (tipo === 'eliminada') {
      izquierda.push({ texto: palabrasA[indiceA], cambio: true });
    } else {
      derecha.push({ texto: palabrasB[indiceB], cambio: true });
    }
  }
  const total = textoA.length + textoB.length;
  return {
    similitud: total === 0 ? 1 : (2 * caracteresIguales) / total,
    izquierda: unirSegmentos(izquierda),
    derecha: unirSegmentos(derecha),
  };
}

const crearLado = (lineas, indice) => ({ numero: indice + 1, texto: lineas[indice] });

// Dentro de un bloque de cambios, empareja cada línea eliminada con una agregada parecida.
function resolverBloque(eliminadas, agregadas, lineasA, lineasB) {
  const filas = [];
  let siguiente = 0;
  for (const indiceA of eliminadas) {
    let pareja = null;
    const limite = Math.min(agregadas.length, siguiente + VENTANA_EMPAREJAMIENTO);
    for (let posicion = siguiente; posicion < limite && !pareja; posicion += 1) {
      const comparacion = compararLinea(lineasA[indiceA], lineasB[agregadas[posicion]]);
      if (comparacion.similitud >= SIMILITUD_MINIMA) pareja = { posicion, comparacion };
    }
    if (!pareja) {
      filas.push({ tipo: 'eliminada', izquierda: crearLado(lineasA, indiceA), derecha: null });
      continue;
    }
    for (let posicion = siguiente; posicion < pareja.posicion; posicion += 1) {
      filas.push({ tipo: 'agregada', izquierda: null, derecha: crearLado(lineasB, agregadas[posicion]) });
    }
    filas.push({
      tipo: 'modificada',
      izquierda: { ...crearLado(lineasA, indiceA), segmentos: pareja.comparacion.izquierda },
      derecha: { ...crearLado(lineasB, agregadas[pareja.posicion]), segmentos: pareja.comparacion.derecha },
    });
    siguiente = pareja.posicion + 1;
  }
  for (let posicion = siguiente; posicion < agregadas.length; posicion += 1) {
    filas.push({ tipo: 'agregada', izquierda: null, derecha: crearLado(lineasB, agregadas[posicion]) });
  }
  return filas;
}

function operacionesAproximadas(claveA, claveB) {
  const { inicio, finA, finB } = recortarComunes(claveA, claveB);
  const operaciones = [];
  for (let indice = 0; indice < inicio; indice += 1) operaciones.push({ tipo: 'igual', indiceA: indice, indiceB: indice });
  for (let indice = inicio; indice < finA; indice += 1) operaciones.push({ tipo: 'eliminada', indiceA: indice });
  for (let indice = inicio; indice < finB; indice += 1) operaciones.push({ tipo: 'agregada', indiceB: indice });
  for (let indice = 0; indice < claveA.length - finA; indice += 1) {
    operaciones.push({ tipo: 'igual', indiceA: finA + indice, indiceB: finB + indice });
  }
  return operaciones;
}

const normalizarEspacios = (linea) => linea.trim().replace(/\s+/g, ' ');

export function compararTextos(textoA, textoB, { ignorarEspacios = false, limiteEdicion = LIMITE_EDICION_LINEAS } = {}) {
  const lineasA = dividirLineas(textoA);
  const lineasB = dividirLineas(textoB);
  const clave = ignorarEspacios ? normalizarEspacios : (linea) => linea;
  const claveA = lineasA.map(clave);
  const claveB = lineasB.map(clave);

  let operaciones = compararSecuencias(claveA, claveB, limiteEdicion);
  const aproximado = operaciones === null;
  if (aproximado) operaciones = operacionesAproximadas(claveA, claveB);

  const filas = [];
  let eliminadas = [];
  let agregadas = [];
  const cerrarBloque = () => {
    if (eliminadas.length === 0 && agregadas.length === 0) return;
    if (aproximado) {
      eliminadas.forEach((indice) => filas.push({ tipo: 'eliminada', izquierda: crearLado(lineasA, indice), derecha: null }));
      agregadas.forEach((indice) => filas.push({ tipo: 'agregada', izquierda: null, derecha: crearLado(lineasB, indice) }));
    } else {
      filas.push(...resolverBloque(eliminadas, agregadas, lineasA, lineasB));
    }
    eliminadas = [];
    agregadas = [];
  };

  for (const { tipo, indiceA, indiceB } of operaciones) {
    if (tipo === 'eliminada') {
      eliminadas.push(indiceA);
    } else if (tipo === 'agregada') {
      agregadas.push(indiceB);
    } else {
      cerrarBloque();
      filas.push({ tipo: 'igual', izquierda: crearLado(lineasA, indiceA), derecha: crearLado(lineasB, indiceB) });
    }
  }
  cerrarBloque();

  const contar = (tipo) => filas.filter((fila) => fila.tipo === tipo).length;
  const resumen = { agregadas: contar('agregada'), eliminadas: contar('eliminada'), modificadas: contar('modificada') };
  return {
    filas,
    resumen,
    identicos: resumen.agregadas + resumen.eliminadas + resumen.modificadas === 0,
    aproximado,
  };
}

function aEntradas(filas) {
  const entradas = [];
  for (const fila of filas) {
    if (fila.tipo === 'igual') entradas.push({ marca: ' ', texto: fila.izquierda.texto });
    if (fila.tipo === 'eliminada' || fila.tipo === 'modificada') entradas.push({ marca: '-', texto: fila.izquierda.texto });
    if (fila.tipo === 'agregada' || fila.tipo === 'modificada') entradas.push({ marca: '+', texto: fila.derecha.texto });
  }
  return entradas;
}

function rango(inicio, cantidad) {
  const primera = cantidad === 0 ? inicio : inicio + 1;
  return cantidad === 1 ? String(primera) : `${primera},${cantidad}`;
}

// Genera un diff unificado (--- +++ @@), el formato que entienden git, patch y los editores.
export function generarDiffUnificado(resultado, { nombreA, nombreB, contexto = 3 }) {
  const entradas = aEntradas(resultado.filas);
  const cambios = entradas.flatMap((entrada, indice) => (entrada.marca === ' ' ? [] : [indice]));
  if (cambios.length === 0) return '';

  const bloques = [];
  for (const indice of cambios) {
    const ultimo = bloques.at(-1);
    if (ultimo && indice - ultimo.fin <= contexto * 2 + 1) ultimo.fin = indice;
    else bloques.push({ inicio: indice, fin: indice });
  }

  const lineas = [`--- ${nombreA}`, `+++ ${nombreB}`];
  for (const bloque of bloques) {
    const desde = Math.max(0, bloque.inicio - contexto);
    const hasta = Math.min(entradas.length, bloque.fin + contexto + 1);
    const previas = entradas.slice(0, desde);
    const tramo = entradas.slice(desde, hasta);
    const contarEn = (lista, marcas) => lista.filter((entrada) => marcas.includes(entrada.marca)).length;
    lineas.push(
      `@@ -${rango(contarEn(previas, ' -'), contarEn(tramo, ' -'))} +${rango(contarEn(previas, ' +'), contarEn(tramo, ' +'))} @@`,
      ...tramo.map((entrada) => entrada.marca + entrada.texto),
    );
  }
  return `${lineas.join('\n')}\n`;
}
