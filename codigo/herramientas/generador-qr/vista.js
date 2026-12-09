// SPDX-License-Identifier: AGPL-3.0-only
import { crearMarco } from '../../componentes/marco-herramienta/marco-herramienta.js';
import { el } from '../../nucleo/dom.js';
import { t } from '../../nucleo/i18n.js';
import { generarMatrizQr, matrizASvg, prepararContenidoQr } from './logica.js';

const PREFIJO = 'herramientas.generador-qr';
const MARGEN = 4;

function dibujarLienzo(matriz, escala) {
  const ESCALA = escala;
  const lado = (matriz.length + MARGEN * 2) * ESCALA;
  const lienzo = el('canvas', {
    clase: 'marco-herramienta__imagen',
    width: lado,
    height: lado,
    role: 'img',
    'aria-label': t(`${PREFIJO}.descripcionImagen`),
  });
  const contexto = lienzo.getContext('2d');
  contexto.fillStyle = '#fff';
  contexto.fillRect(0, 0, lado, lado);
  contexto.fillStyle = '#000';
  matriz.forEach((fila, y) => {
    fila.forEach((oscuro, x) => {
      if (oscuro) contexto.fillRect((x + MARGEN) * ESCALA, (y + MARGEN) * ESCALA, ESCALA, ESCALA);
    });
  });
  return lienzo;
}

function crearSalida() {
  let matrizActual = null;
  let lienzoActual = null;
  let escalaActual = 10;
  const contenedor = el('div', { clase: 'marco-herramienta__lienzo marco-herramienta__centro' });
  const vacio = () => el('p', { clase: 'marco-herramienta__vacio' }, t('marco.resultadoVacio'));
  contenedor.append(vacio());

  return {
    elemento: contenedor,
    establecerEscala: (escala) => { escalaActual = escala; },
    mostrar: (matriz) => {
      matrizActual = matriz;
      lienzoActual = dibujarLienzo(matriz, escalaActual);
      contenedor.replaceChildren(lienzoActual);
    },
    limpiar: () => {
      matrizActual = null;
      lienzoActual = null;
      contenedor.replaceChildren(vacio());
    },
    descargas: [
      {
        etiqueta: t(`${PREFIJO}.descargarPng`),
        obtener: () =>
          new Promise((resolver) => {
            lienzoActual.toBlob((blob) => resolver({ blob, nombre: 'codigo-qr.png' }), 'image/png');
          }),
      },
      {
        etiqueta: t(`${PREFIJO}.descargarSvg`),
        obtener: () => ({
          blob: new Blob([matrizASvg(matrizActual, MARGEN, escalaActual)], { type: 'image/svg+xml' }),
          nombre: 'codigo-qr.svg',
        }),
      },
    ],
  };
}

export function crearVista() {
  const salida = crearSalida();
  return crearMarco({
    id: 'generador-qr',
    opciones: [
      { nombre: 'formato', valores: ['texto', 'url', 'wifi', 'vcard'] },
      { nombre: 'correccion', valores: ['L', 'M', 'Q', 'H'], inicial: 'M' },
      {
        nombre: 'seguridad',
        valores: ['WPA', 'WEP', 'nopass'],
        inicial: 'WPA',
        visibleSi: (opciones) => opciones.formato === 'wifi',
      },
      { nombre: 'tamano', valores: ['4', '6', '8', '10', '12', '16'], inicial: '10' },
    ],
    campos: [
      { nombre: 'ssid', visibleSi: (opciones) => opciones.formato === 'wifi' },
      { nombre: 'contrasena', tipo: 'password', visibleSi: ({ formato, seguridad }) => formato === 'wifi' && seguridad !== 'nopass' },
      { nombre: 'oculta', tipo: 'checkbox', inicial: false, visibleSi: (opciones) => opciones.formato === 'wifi' },
      { nombre: 'nombre', visibleSi: (opciones) => opciones.formato === 'vcard' },
      { nombre: 'apellido', visibleSi: (opciones) => opciones.formato === 'vcard' },
      { nombre: 'organizacion', visibleSi: (opciones) => opciones.formato === 'vcard' },
      { nombre: 'telefono', tipo: 'tel', visibleSi: (opciones) => opciones.formato === 'vcard' },
      { nombre: 'correo', tipo: 'email', visibleSi: (opciones) => opciones.formato === 'vcard' },
    ],
    entrada: {
      visibleSi: ({ formato }) => formato === 'texto' || formato === 'url',
      hayEntrada: ({ texto, campos, opciones }) => {
        if (opciones.formato === 'wifi') return Boolean(campos.ssid || campos.contrasena);
        if (opciones.formato === 'vcard') {
          return [campos.nombre, campos.apellido, campos.organizacion, campos.telefono, campos.correo].some(Boolean);
        }
        return texto !== '';
      },
    },
    salida,
    procesar: ({ texto, opciones, campos }) => {
      salida.establecerEscala(Number(opciones.tamano));
      const datos = opciones.formato === 'wifi' ? { ...campos, seguridad: opciones.seguridad } : campos;
      return generarMatrizQr(prepararContenidoQr(opciones.formato, texto, datos), opciones.correccion);
    },
  });
}
