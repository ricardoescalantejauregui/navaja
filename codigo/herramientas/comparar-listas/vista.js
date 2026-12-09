// SPDX-License-Identifier: AGPL-3.0-only
import { crearMarco } from '../../componentes/marco-herramienta/marco-herramienta.js';
import { t } from '../../nucleo/i18n.js';
import { compararListas } from './logica.js';

const PREFIJO = 'herramientas.comparar-listas';

export function crearVista() {
  return crearMarco({
    id: 'comparar-listas',
    opciones: [{ nombre: 'operacion', valores: ['union', 'interseccion', 'solo-a', 'solo-b', 'duplicados'] }],
    campos: [
      { nombre: 'listaA', tipo: 'textarea' },
      { nombre: 'ignorarMayusculas', tipo: 'checkbox' },
      { nombre: 'ignorarEspacios', tipo: 'checkbox' },
    ],
    entrada: {
      hayEntrada: ({ texto, campos }) => texto !== '' || campos.listaA !== '',
    },
    procesar: ({ texto, opciones, campos }) => {
      const resultado = compararListas(campos.listaA, texto, opciones.operacion, campos);
      return {
        texto: resultado.join('\n'),
        nota: t(`${PREFIJO}.resumen`, {
          operacion: t(`${PREFIJO}.opciones.operacion.${opciones.operacion}`),
          cantidad: resultado.length,
        }),
      };
    },
  });
}