// SPDX-License-Identifier: AGPL-3.0-only
import {
  ESPERA_ESCRITURA,
  LIMITE_ARCHIVO,
  crearAyudaHerramienta,
  crearBoton,
  crearEncabezadoHerramienta,
} from '../../componentes/marco-herramienta/marco-herramienta.js';
import { crearSegmentado } from '../../componentes/segmentado/segmentado.js';
import { mostrarAviso } from '../../componentes/aviso/aviso.js';
import { mostrarCargador, ocultarCargador } from '../../componentes/cargador/cargador.js';
import { descargarBlob, el, formatearTamano } from '../../nucleo/dom.js';
import { ErrorHerramienta } from '../../nucleo/errores.js';
import { t, tValor } from '../../nucleo/i18n.js';
import { crearIcono } from '../../nucleo/iconos.js';
import { generarDiffUnificado, validarTexto } from './logica.js';
import { comparar } from './adaptador.js';

const ID = 'comparador-texto';
const PREFIJO = `herramientas.${ID}`;
const CONTEXTO = 3;
const SIGNOS = { agregada: '+', eliminada: '−', modificada: '~', igual: '' };

function cargarEstilos() {
  if (document.querySelector(`link[data-herramienta="${ID}"]`)) return Promise.resolve();
  return new Promise((resolver) => {
    const enlace = el('link', {
      rel: 'stylesheet',
      href: new URL(`./${ID}.css`, import.meta.url).pathname,
      'data-herramienta': ID,
      eventos: { load: resolver, error: resolver },
    });
    document.head.append(enlace);
  });
}

function crearPanelVersion({ clave, etiqueta, alCambiar }) {
  const idCampo = `comparador-${clave}`;
  const idError = `${idCampo}-error`;
  let nombreArchivo = '';

  const error = el('p', { clase: 'marco-herramienta__error', id: idError, role: 'alert', hidden: true });
  const archivo = el('p', { clase: 'comparador__archivo', hidden: true });
  const campo = el('textarea', {
    clase: 'marco-herramienta__campo comparador__campo',
    id: idCampo,
    spellcheck: 'false',
    autocomplete: 'off',
    wrap: 'off',
    'aria-describedby': idError,
    eventos: { input: () => alCambiar() },
  });

  function mostrarError(texto) {
    error.replaceChildren(crearIcono('alerta'), el('span', {}, texto));
    error.hidden = false;
    campo.setAttribute('aria-invalid', 'true');
  }

  function limpiarError() {
    error.hidden = true;
    error.replaceChildren();
    campo.removeAttribute('aria-invalid');
  }

  function fijar(texto, nombre = '', tamano = null) {
    campo.value = texto;
    nombreArchivo = nombre;
    archivo.textContent = nombre ? t('marco.archivoCargado', { nombre, tamano: formatearTamano(tamano ?? texto.length) }) : '';
    archivo.hidden = !nombre;
    limpiarError();
  }

  async function recibirArchivo(elegido) {
    if (elegido.size > LIMITE_ARCHIVO) {
      mostrarError(t('marco.archivoGrande'));
      return;
    }
    const texto = await elegido.text();
    try {
      validarTexto(texto);
    } catch (fallo) {
      if (!(fallo instanceof ErrorHerramienta)) throw fallo;
      fijar('', '');
      mostrarError(t(`${PREFIJO}.errores.${fallo.codigo}`));
      alCambiar({ inmediato: true });
      return;
    }
    fijar(texto, elegido.name, elegido.size);
    alCambiar({ inmediato: true });
  }

  const selector = el('input', {
    type: 'file',
    hidden: true,
    'aria-label': t('marco.abrirArchivo'),
    eventos: {
      change: (evento) => {
        const [elegido] = evento.target.files;
        if (elegido) recibirArchivo(elegido);
        evento.target.value = '';
      },
    },
  });

  async function pegar() {
    try {
      fijar(await navigator.clipboard.readText());
      campo.focus();
      alCambiar({ inmediato: true });
    } catch {
      mostrarAviso(t('marco.errorPegar'), { error: true });
    }
  }

  function limpiar() {
    fijar('');
    campo.focus();
    alCambiar({ inmediato: true });
  }

  const elemento = el(
    'section',
    { clase: 'marco-herramienta__panel marco-herramienta__panel--entrada', 'aria-label': etiqueta },
    el(
      'div',
      { clase: 'marco-herramienta__barra' },
      el('label', { clase: 'marco-herramienta__rotulo', for: idCampo }, etiqueta),
      el(
        'div',
        { clase: 'marco-herramienta__acciones' },
        crearBoton('pegar', t('marco.pegar'), pegar),
        crearBoton('archivo', t('marco.abrirArchivo'), () => selector.click()),
        crearBoton('limpiar', t('marco.limpiar'), limpiar),
      ),
    ),
    el('div', { clase: 'marco-herramienta__cuerpo' }, archivo, error, campo, selector),
  );

  elemento.addEventListener('dragover', (evento) => {
    evento.preventDefault();
    elemento.classList.add('comparador__panel--arrastre');
  });
  elemento.addEventListener('dragleave', () => elemento.classList.remove('comparador__panel--arrastre'));
  elemento.addEventListener('drop', (evento) => {
    evento.preventDefault();
    elemento.classList.remove('comparador__panel--arrastre');
    const [elegido] = evento.dataTransfer.files;
    if (elegido) recibirArchivo(elegido);
  });

  return {
    elemento,
    fijar,
    texto: () => campo.value,
    nombre: () => nombreArchivo,
    tieneError: () => !error.hidden,
    mostrarError,
    limpiarError,
  };
}

function crearContenido(lado, marca) {
  if (!lado) return [];
  if (!lado.segmentos) return [lado.texto];
  const etiqueta = marca === 'eliminada' ? 'del' : 'ins';
  const variante = marca === 'eliminada' ? 'eliminado' : 'agregado';
  return lado.segmentos.map((segmento) =>
    segmento.cambio
      ? el(etiqueta, { clase: `comparador__resalte comparador__resalte--${variante}` }, segmento.texto)
      : segmento.texto,
  );
}

// Celda de una línea: signo visible para la vista y una etiqueta para lectores de pantalla.
function crearCeldaLinea(lado, tipo, marca) {
  const conCambio = tipo !== 'igual' && lado;
  return el(
    'td',
    { clase: `comparador__linea comparador__linea--${lado ? marca : 'vacia'}` },
    conCambio && el('span', { clase: 'comparador__signo', 'aria-hidden': 'true' }, SIGNOS[tipo === 'modificada' ? marca : tipo]),
    conCambio && el('span', { clase: 'visualmente-oculto' }, `${t(`${PREFIJO}.marcas.${tipo}`)}: `),
    crearContenido(lado, marca),
  );
}

const crearCeldaNumero = (lado) => el('td', { clase: 'comparador__numero' }, lado ? String(lado.numero) : '');

function marcaDelLado(tipo, esIzquierda) {
  if (tipo === 'igual') return 'igual';
  if (tipo === 'modificada') return esIzquierda ? 'eliminada' : 'agregada';
  return tipo;
}

function crearFilasLadoALado(fila) {
  return [
    el(
      'tr',
      { clase: `comparador__fila comparador__fila--${fila.tipo}` },
      crearCeldaNumero(fila.izquierda),
      crearCeldaLinea(fila.izquierda, fila.tipo, marcaDelLado(fila.tipo, true)),
      crearCeldaNumero(fila.derecha),
      crearCeldaLinea(fila.derecha, fila.tipo, marcaDelLado(fila.tipo, false)),
    ),
  ];
}

function crearFilaUnificada(izquierda, derecha, tipo, marca, contenido) {
  return el(
    'tr',
    { clase: `comparador__fila comparador__fila--${tipo}` },
    crearCeldaNumero(izquierda),
    crearCeldaNumero(derecha),
    crearCeldaLinea(contenido, tipo === 'modificada' ? 'modificada' : tipo, marca),
  );
}

function crearFilasUnificadas(fila) {
  if (fila.tipo === 'igual') return [crearFilaUnificada(fila.izquierda, fila.derecha, 'igual', 'igual', fila.izquierda)];
  if (fila.tipo === 'eliminada') return [crearFilaUnificada(fila.izquierda, null, 'eliminada', 'eliminada', fila.izquierda)];
  if (fila.tipo === 'agregada') return [crearFilaUnificada(null, fila.derecha, 'agregada', 'agregada', fila.derecha)];
  return [
    crearFilaUnificada(fila.izquierda, null, 'modificada', 'eliminada', fila.izquierda),
    crearFilaUnificada(null, fila.derecha, 'modificada', 'agregada', fila.derecha),
  ];
}

// Agrupa las filas iguales lejanas a un cambio para mostrarlas solo si se piden.
function agruparContexto(filas) {
  const grupos = [];
  let indice = 0;
  while (indice < filas.length) {
    if (filas[indice].tipo !== 'igual') {
      grupos.push({ visibles: [filas[indice]] });
      indice += 1;
      continue;
    }
    let fin = indice;
    while (fin < filas.length && filas[fin].tipo === 'igual') fin += 1;
    const tramo = filas.slice(indice, fin);
    const antes = indice === 0 ? 0 : CONTEXTO;
    const despues = fin === filas.length ? 0 : CONTEXTO;
    if (tramo.length > antes + despues + 1) {
      grupos.push({ visibles: tramo.slice(0, antes) });
      grupos.push({ plegadas: tramo.slice(antes, tramo.length - despues) });
      grupos.push({ visibles: tramo.slice(tramo.length - despues) });
    } else {
      grupos.push({ visibles: tramo });
    }
    indice = fin;
  }
  return grupos;
}

function crearTabla(resultado, vista) {
  const ladoALado = vista === 'lado';
  const crearFilas = ladoALado ? crearFilasLadoALado : crearFilasUnificadas;
  const columnas = ladoALado
    ? ['lineaOriginal', 'original', 'lineaNueva', 'nueva']
    : ['lineaOriginal', 'lineaNueva', 'contenido'];
  const cuerpo = el('tbody');

  for (const grupo of agruparContexto(resultado.filas)) {
    if (grupo.visibles) {
      grupo.visibles.forEach((fila) => cuerpo.append(...crearFilas(fila)));
      continue;
    }
    const filaPlegada = el('tr', { clase: 'comparador__plegado' });
    const desplegar = () => {
      const nuevas = grupo.plegadas.flatMap(crearFilas);
      filaPlegada.replaceWith(...nuevas);
      const primera = nuevas[0].querySelector('.comparador__linea');
      primera.tabIndex = -1;
      primera.focus();
    };
    filaPlegada.append(
      el(
        'td',
        { colspan: String(columnas.length) },
        el(
          'button',
          { clase: 'boton boton--sobre-resultado comparador__desplegar', type: 'button', eventos: { click: desplegar } },
          t(`${PREFIJO}.sinCambios`, { cantidad: grupo.plegadas.length }),
        ),
      ),
    );
    cuerpo.append(filaPlegada);
  }

  return el(
    'table',
    { clase: `comparador__tabla comparador__tabla--${vista}` },
    el('caption', { clase: 'visualmente-oculto' }, t(`${PREFIJO}.tabla.titulo`)),
    // Con table-layout: fixed, las columnas fijan su ancho aquí y no en la primera fila.
    el(
      'colgroup',
      {},
      columnas.map((columna) => el('col', { clase: columna.startsWith('linea') ? 'comparador__columna-numero' : '' })),
    ),
    el(
      'thead',
      { clase: 'visualmente-oculto' },
      el('tr', {}, columnas.map((columna) => el('th', { scope: 'col' }, t(`${PREFIJO}.tabla.${columna}`)))),
    ),
    cuerpo,
  );
}

function describirCantidad(clave, cantidad) {
  const singular = { agregadas: 'agregadaUna', eliminadas: 'eliminadaUna', modificadas: 'modificadaUna' }[clave];
  return cantidad === 1 ? t(`${PREFIJO}.resumen.${singular}`) : t(`${PREFIJO}.resumen.${clave}`, { cantidad });
}

export async function crearVista() {
  await cargarEstilos();

  const valores = {
    vista: matchMedia('(max-width: 61.99em)').matches ? 'unificada' : 'lado',
    espacios: 'considerar',
  };
  let resultado = null;
  let turno = 0;
  let temporizador;

  const resumen = el('p', { clase: 'comparador__resumen', role: 'status' });
  const cuerpoResultado = el('div', { clase: 'comparador__cuerpo' });

  const alCambiar = ({ inmediato = false } = {}) => {
    clearTimeout(temporizador);
    temporizador = setTimeout(ejecutar, inmediato ? 0 : ESPERA_ESCRITURA);
  };
  const original = crearPanelVersion({ clave: 'original', etiqueta: t(`${PREFIJO}.etiquetaOriginal`), alCambiar });
  const nuevo = crearPanelVersion({ clave: 'nuevo', etiqueta: t(`${PREFIJO}.etiquetaNueva`), alCambiar });

  function textoDiff() {
    return generarDiffUnificado(resultado, {
      nombreA: original.nombre() || t(`${PREFIJO}.nombreOriginal`),
      nombreB: nuevo.nombre() || t(`${PREFIJO}.nombreNuevo`),
    });
  }

  const botonCopiar = crearBoton(
    'copiar',
    t(`${PREFIJO}.copiarDiff`),
    async () => {
      try {
        await navigator.clipboard.writeText(textoDiff());
        mostrarAviso(t('marco.copiado'));
      } catch {
        mostrarAviso(t('marco.errorCopiar'), { error: true });
      }
    },
    'boton--sobre-resultado',
  );
  const botonDescargar = crearBoton(
    'descargar',
    t(`${PREFIJO}.descargarDiff`),
    () => {
      descargarBlob(new Blob([textoDiff()], { type: 'text/x-diff' }), t(`${PREFIJO}.archivoDiff`));
      mostrarAviso(t('marco.descargado'));
    },
    'boton--sobre-resultado',
  );

  function pintarMensaje(texto) {
    cuerpoResultado.replaceChildren(el('p', { clase: 'marco-herramienta__vacio comparador__mensaje' }, texto));
  }

  function pintarResultado() {
    const hayDiferencias = resultado && !resultado.identicos;
    botonCopiar.disabled = !hayDiferencias;
    botonDescargar.disabled = !hayDiferencias;

    if (!resultado) {
      resumen.replaceChildren();
      pintarMensaje(t(`${PREFIJO}.vacio`));
      return;
    }
    resumen.replaceChildren(
      ...['agregadas', 'eliminadas', 'modificadas'].map((clave) =>
        el('span', { clase: `comparador__cifra comparador__cifra--${clave}` }, describirCantidad(clave, resultado.resumen[clave])),
      ),
    );
    if (resultado.identicos) {
      pintarMensaje(t(`${PREFIJO}.identicos`));
      return;
    }
    const nota = resultado.aproximado
      ? [el('p', { clase: 'marco-herramienta__nota comparador__nota' }, t(`${PREFIJO}.aproximado`))]
      : [];
    cuerpoResultado.replaceChildren(
      ...nota,
      el(
        'div',
        { clase: 'comparador__desplazable', tabindex: '0', 'aria-label': t(`${PREFIJO}.tabla.titulo`) },
        crearTabla(resultado, valores.vista),
      ),
    );
  }

  async function ejecutar() {
    const miTurno = ++turno;
    const textoOriginal = original.texto();
    const textoNuevo = nuevo.texto();

    for (const [panel, texto] of [[original, textoOriginal], [nuevo, textoNuevo]]) {
      try {
        validarTexto(texto);
        if (texto !== '' || !panel.tieneError()) panel.limpiarError();
      } catch (fallo) {
        if (!(fallo instanceof ErrorHerramienta)) throw fallo;
        panel.mostrarError(t(`${PREFIJO}.errores.${fallo.codigo}`));
      }
    }

    if (textoOriginal === '' || textoNuevo === '' || original.tieneError() || nuevo.tieneError()) {
      resultado = null;
      pintarResultado();
      return;
    }

    mostrarCargador();
    try {
      const comparacion = await comparar(textoOriginal, textoNuevo, { ignorarEspacios: valores.espacios === 'ignorar' });
      if (miTurno !== turno) return;
      resultado = comparacion;
      pintarResultado();
    } finally {
      ocultarCargador();
    }
  }

  function cargarEjemplo() {
    original.fijar(tValor(`${PREFIJO}.ejemploOriginal`));
    nuevo.fijar(tValor(`${PREFIJO}.ejemploNuevo`));
    alCambiar({ inmediato: true });
  }

  function intercambiar() {
    const anterior = { texto: original.texto(), nombre: original.nombre() };
    original.fijar(nuevo.texto(), nuevo.nombre());
    nuevo.fijar(anterior.texto, anterior.nombre);
    alCambiar({ inmediato: true });
  }

  const crearOpcion = (nombre, valoresPosibles, alCambiarOpcion) =>
    crearSegmentado({
      nombre,
      leyenda: t(`${PREFIJO}.opciones.${nombre}.etiqueta`),
      valores: valoresPosibles,
      etiqueta: (valor) => t(`${PREFIJO}.opciones.${nombre}.${valor}`),
      inicial: valores[nombre],
      alCambiar: (valor) => {
        valores[nombre] = valor;
        alCambiarOpcion();
      },
    }).elemento;

  pintarResultado();

  return el(
    'article',
    { clase: 'marco-herramienta comparador' },
    crearEncabezadoHerramienta(ID),
    el(
      'div',
      { clase: 'marco-herramienta__opciones comparador__opciones' },
      crearOpcion('vista', ['lado', 'unificada'], pintarResultado),
      crearOpcion('espacios', ['considerar', 'ignorar'], () => alCambiar({ inmediato: true })),
      el(
        'div',
        { clase: 'comparador__atajos' },
        crearBoton('ejemplo', t('marco.ejemplo'), cargarEjemplo),
        crearBoton('intercambio', t(`${PREFIJO}.intercambiar`), intercambiar),
      ),
    ),
    el('div', { clase: 'comparador__entradas' }, original.elemento, nuevo.elemento),
    el(
      'section',
      {
        clase: 'marco-herramienta__panel marco-herramienta__panel--resultado comparador__resultado',
        'aria-labelledby': 'comparador-titulo-resultado',
      },
      el(
        'div',
        { clase: 'marco-herramienta__barra' },
        el('h2', { clase: 'marco-herramienta__rotulo', id: 'comparador-titulo-resultado' }, t('marco.resultado')),
        resumen,
        el('div', { clase: 'marco-herramienta__acciones' }, botonCopiar, botonDescargar),
      ),
      cuerpoResultado,
    ),
    crearAyudaHerramienta(ID),
  );
}
