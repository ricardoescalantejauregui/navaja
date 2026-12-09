// SPDX-License-Identifier: AGPL-3.0-only
import { crearMarco } from '../../componentes/marco-herramienta/marco-herramienta.js';
import { t } from '../../nucleo/i18n.js';
import { generarContrasena } from './logica.js';

const PREFIJO = 'herramientas.contrasenas';
const formatoEntropia = new Intl.NumberFormat('es-MX', { maximumFractionDigits: 2 });

export function crearVista() {
  return crearMarco({
    id: 'contrasenas',
    campos: [
      { nombre: 'minusculas', tipo: 'checkbox', inicial: true },
      { nombre: 'mayusculas', tipo: 'checkbox', inicial: true },
      { nombre: 'numeros', tipo: 'checkbox', inicial: true },
      { nombre: 'simbolos', tipo: 'checkbox', inicial: true },
    ],
    procesar: ({ texto, campos }) => {
      const tipos = Object.entries(campos).filter(([, marcado]) => marcado).map(([tipo]) => tipo);
      const { contrasena, entropia } = generarContrasena(Number(texto.trim()), tipos);
      return {
        texto: contrasena,
        nota: t(`${PREFIJO}.entropia`, { bits: formatoEntropia.format(entropia) }),
      };
    },
  });
}