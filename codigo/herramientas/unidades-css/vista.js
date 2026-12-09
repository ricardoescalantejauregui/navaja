// SPDX-License-Identifier: AGPL-3.0-only
import {
  ESPERA_ESCRITURA,
  crearAyudaHerramienta,
  crearBoton,
  crearEncabezadoHerramienta,
} from '../../componentes/marco-herramienta/marco-herramienta.js';
import { crearSegmentado } from '../../componentes/segmentado/segmentado.js';
import { mostrarAviso } from '../../componentes/aviso/aviso.js';
import { descargarBlob, el } from '../../nucleo/dom.js';
import { ErrorHerramienta } from '../../nucleo/errores.js';
import { t } from '../../nucleo/i18n.js';
import { crearIcono } from '../../nucleo/iconos.js';
import { convertirUnidades } from './logica.js';

const ID = 'unidades-css';
const PREFIJO = `herramientas.${ID}`;
const ID_ERROR = 'unidades-css-error';
const UNIDADES = ['px', 'rem', 'em', 'porcentaje', 'vw', 'vh'];
const VALORES_INICIALES = { valor: '', tamanoBase: '16', anchoViewport: '1440', altoViewport: '900' };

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

function crearCampo(nombre, valor, alCambiar) {
  const id = `unidades-css-${nombre}`;
  const campo = el('input', {
    clase: 'unidades-css__campo',
    id,
    name: nombre,
    type: 'text',
    inputmode: 'decimal',
    valor,
    eventos: { input: alCambiar },
  });
  return {
    campo,
    elemento: el(
      'div',
      { clase: 'unidades-css__grupo' },
      el('label', { clase: 'unidades-css__etiqueta', for: id }, t(`${PREFIJO}.campos.${nombre}`)),
      campo,
    ),
  };
}

function formatearResultado(resultado) {
  return [
    `${resultado.px}px`,
    `${resultado.rem}rem`,
    `${resultado.em}em`,
    `${resultado.porcentaje}%`,
    `${resultado.vw}vw`,
    `${resultado.vh}vh`,
  ].join('\n');
}

export async function crearVista() {
  await cargarEstilos();
  let unidad = 'px';
  let temporizador;

  const error = el('p', { clase: 'marco-herramienta__error', id: ID_ERROR, role: 'alert' });
  const salida = el('textarea', {
    clase: 'marco-herramienta__salida',
    readonly: true,
    spellcheck: 'false',
    placeholder: t('marco.resultadoVacio'),
    'aria-label': t('marco.resultado'),
  });
  const campos = {};

  function limpiarError() {
    error.remove();
    error.replaceChildren();
    Object.values(campos).forEach(({ campo }) => {
      campo.removeAttribute('aria-invalid');
      campo.removeAttribute('aria-describedby');
    });
  }

  function marcarError(fallo) {
    const afectados = {
      VALOR_INVALIDO: ['valor'],
      BASE_INVALIDA: ['tamanoBase'],
      VIEWPORT_INVALIDO: ['anchoViewport', 'altoViewport'],
    }[fallo.codigo] ?? [];
    afectados.forEach((nombre) => {
      campos[nombre].campo.setAttribute('aria-invalid', 'true');
      campos[nombre].campo.setAttribute('aria-describedby', ID_ERROR);
    });
    error.replaceChildren(crearIcono('alerta'), el('span', {}, t(`${PREFIJO}.errores.${fallo.codigo}`, fallo.datos)));
    selectorUnidad.elemento.after(error);
  }

  const botonCopiar = crearBoton(
    'copiar',
    t('marco.copiar'),
    async () => {
      try {
        await navigator.clipboard.writeText(salida.value);
        mostrarAviso(t('marco.copiado'));
      } catch {
        mostrarAviso(t('marco.errorCopiar'), { error: true });
      }
    },
    'boton--sobre-resultado',
  );
  const botonDescargar = crearBoton(
    'descargar',
    t('marco.descargar'),
    () => {
      descargarBlob(new Blob([salida.value], { type: 'text/plain' }), t(`${PREFIJO}.archivo`));
      mostrarAviso(t('marco.descargado'));
    },
    'boton--sobre-resultado',
  );

  function actualizarAcciones() {
    const deshabilitado = salida.value === '';
    botonCopiar.disabled = deshabilitado;
    botonDescargar.disabled = deshabilitado;
  }

  function ejecutar() {
    limpiarError();
    if (campos.valor.campo.value.trim() === '') {
      salida.value = '';
      actualizarAcciones();
      return;
    }
    try {
      salida.value = formatearResultado(
        convertirUnidades(campos.valor.campo.value, unidad, {
          tamanoBase: campos.tamanoBase.campo.value,
          anchoViewport: campos.anchoViewport.campo.value,
          altoViewport: campos.altoViewport.campo.value,
        }),
      );
    } catch (fallo) {
      salida.value = '';
      if (!(fallo instanceof ErrorHerramienta)) throw fallo;
      marcarError(fallo);
    }
    actualizarAcciones();
  }

  function programar() {
    clearTimeout(temporizador);
    temporizador = setTimeout(ejecutar, ESPERA_ESCRITURA);
  }

  for (const [nombre, valor] of Object.entries(VALORES_INICIALES)) {
    campos[nombre] = crearCampo(nombre, valor, programar);
  }

  const selectorUnidad = crearSegmentado({
    nombre: 'unidad',
    leyenda: t(`${PREFIJO}.campos.unidad`),
    valores: UNIDADES,
    etiqueta: (valor) => t(`${PREFIJO}.unidades.${valor}`),
    inicial: unidad,
    alCambiar: (valor) => {
      unidad = valor === 'porcentaje' ? '%' : valor;
      ejecutar();
    },
  });

  function fijarValores(valores) {
    for (const [nombre, valor] of Object.entries(valores)) campos[nombre].campo.value = valor;
  }

  function cargarEjemplo() {
    fijarValores({ valor: '16', tamanoBase: '10', anchoViewport: '1000', altoViewport: '800' });
    unidad = 'px';
    selectorUnidad.fijar('px');
    ejecutar();
    campos.valor.campo.focus();
  }

  function limpiar() {
    fijarValores(VALORES_INICIALES);
    unidad = 'px';
    selectorUnidad.fijar('px');
    ejecutar();
    campos.valor.campo.focus();
  }

  async function pegar() {
    try {
      campos.valor.campo.value = await navigator.clipboard.readText();
      ejecutar();
      campos.valor.campo.focus();
    } catch {
      mostrarAviso(t('marco.errorPegar'), { error: true });
    }
  }

  actualizarAcciones();
  return el(
    'article',
    { clase: 'marco-herramienta unidades-css' },
    crearEncabezadoHerramienta(ID),
    el(
      'div',
      { clase: 'marco-herramienta__banco' },
      el(
        'section',
        {
          clase: 'marco-herramienta__panel marco-herramienta__panel--entrada',
          'aria-labelledby': 'unidades-css-titulo-entrada',
        },
        el(
          'div',
          { clase: 'marco-herramienta__barra' },
          el('h2', { clase: 'marco-herramienta__rotulo', id: 'unidades-css-titulo-entrada' }, t('marco.entrada')),
          el(
            'div',
            { clase: 'marco-herramienta__acciones' },
            crearBoton('pegar', t('marco.pegar'), pegar),
            crearBoton('ejemplo', t('marco.ejemplo'), cargarEjemplo),
            crearBoton('limpiar', t('marco.limpiar'), limpiar),
          ),
        ),
        el(
          'div',
          { clase: 'marco-herramienta__cuerpo unidades-css__cuerpo' },
          el('div', { clase: 'unidades-css__campos' }, Object.values(campos).map(({ elemento }) => elemento)),
          selectorUnidad.elemento,
        ),
      ),
      el(
        'section',
        {
          clase: 'marco-herramienta__panel marco-herramienta__panel--resultado',
          'aria-labelledby': 'unidades-css-titulo-resultado',
        },
        el(
          'div',
          { clase: 'marco-herramienta__barra' },
          el('h2', { clase: 'marco-herramienta__rotulo', id: 'unidades-css-titulo-resultado' }, t('marco.resultado')),
          el('div', { clase: 'marco-herramienta__acciones' }, botonCopiar, botonDescargar),
        ),
        el('div', { clase: 'marco-herramienta__cuerpo' }, salida),
      ),
    ),
    crearAyudaHerramienta(ID),
  );
}