// SPDX-License-Identifier: AGPL-3.0-only
import { crearMarco, crearSalidaTexto } from '../../componentes/marco-herramienta/marco-herramienta.js';
import { t } from '../../nucleo/i18n.js';
import { convertirBases } from './logica.js';

const PREFIJO = 'herramientas.bases-numericas';

export function crearVista() {
  return crearMarco({
    id: 'bases-numericas',
    opciones: [{ nombre: 'base', valores: ['2', '8', '10', '16'], inicial: '10' }],
    entrada: {
      archivoComoTexto: true,
      aceptar: '.txt,text/plain',
    },
    salida: crearSalidaTexto({
      archivo: { nombre: t(`${PREFIJO}.archivo`), tipo: 'text/plain' },
    }),
    procesar: ({ texto, opciones }) => {
      const resultado = convertirBases(texto, opciones.base);
      return [
        `${t(`${PREFIJO}.etiquetas.binario`)}: ${resultado.binario}`,
        `${t(`${PREFIJO}.etiquetas.octal`)}: ${resultado.octal}`,
        `${t(`${PREFIJO}.etiquetas.decimal`)}: ${resultado.decimal}`,
        `${t(`${PREFIJO}.etiquetas.hexadecimal`)}: ${resultado.hexadecimal}`,
      ].join('\n');
    },
  });
}