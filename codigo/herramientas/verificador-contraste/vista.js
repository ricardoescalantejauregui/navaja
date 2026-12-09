// SPDX-License-Identifier: AGPL-3.0-only
import { crearMarco } from '../../componentes/marco-herramienta/marco-herramienta.js';
import { t } from '../../nucleo/i18n.js';
import { calcularContraste } from './logica.js';

const PREFIJO = 'herramientas.verificador-contraste';
const formatoRelacion = new Intl.NumberFormat('es-MX', { maximumFractionDigits: 2 });

export function crearVista() {
  return crearMarco({
    id: 'verificador-contraste',
    entrada: { inicial: '#000000' },
    campos: [{ nombre: 'fondo', inicial: '#FFFFFF' }],
    procesar: ({ texto, campos }) => {
      const resultado = calcularContraste(texto, campos.fondo);
      const estado = (cumple) => t(`${PREFIJO}.${cumple ? 'cumple' : 'noCumple'}`);
      return t(`${PREFIJO}.resultado`, {
        relacion: formatoRelacion.format(resultado.relacion),
        aaNormal: estado(resultado.cumpleAaNormal),
        aaGrande: estado(resultado.cumpleAaGrande),
        aaaNormal: estado(resultado.cumpleAaaNormal),
        aaaGrande: estado(resultado.cumpleAaaGrande),
      });
    },
  });
}