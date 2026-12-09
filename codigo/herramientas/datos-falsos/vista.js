// SPDX-License-Identifier: AGPL-3.0-only
import { crearMarco } from '../../componentes/marco-herramienta/marco-herramienta.js';
import { t } from '../../nucleo/i18n.js';
import { generarDatosFalsos } from './logica.js';

const PREFIJO = 'herramientas.datos-falsos';

export function crearVista() {
  return crearMarco({
    id: 'datos-falsos',
    opciones: [{ nombre: 'formato', valores: ['json', 'csv'] }],
    campos: [
      { nombre: 'nombre', tipo: 'checkbox', inicial: true },
      { nombre: 'apellidoPaterno', tipo: 'checkbox', inicial: true },
      { nombre: 'apellidoMaterno', tipo: 'checkbox', inicial: true },
      { nombre: 'correo', tipo: 'checkbox', inicial: true },
      { nombre: 'telefono', tipo: 'checkbox', inicial: true },
      { nombre: 'direccion', tipo: 'checkbox', inicial: true },
      { nombre: 'rfc', tipo: 'checkbox', inicial: true },
      { nombre: 'curp', tipo: 'checkbox', inicial: true },
    ],
    procesar: ({ texto, opciones, campos }) => ({
      texto: generarDatosFalsos(Number(texto.trim()), campos, opciones.formato),
      nota: t(`${PREFIJO}.aviso`),
    }),
  });
}