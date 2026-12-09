// SPDX-License-Identifier: AGPL-3.0-only
import { crearMarco } from '../../componentes/marco-herramienta/marco-herramienta.js';
import { t } from '../../nucleo/i18n.js';
import { convertirColorCss } from './adaptador.js';

const PREFIJO = 'herramientas.convertidor-color';
const formatoDecimal = new Intl.NumberFormat('es-MX', { maximumFractionDigits: 6 });

function porcentaje(valor) {
  return `${formatoDecimal.format(valor * 100)}%`;
}

export function crearVista() {
  return crearMarco({
    id: 'convertidor-color',
    procesar: ({ texto }) => {
      const resultado = convertirColorCss(texto);
      const alfa = resultado.rgb.alfa < 1 ? ` / ${formatoDecimal.format(resultado.rgb.alfa)}` : '';
      return t(`${PREFIJO}.resultado`, {
        hexadecimal: resultado.hexadecimal,
        rgb: `rgb(${resultado.rgb.rojo} ${resultado.rgb.verde} ${resultado.rgb.azul}${alfa})`,
        hsl: `hsl(${formatoDecimal.format(resultado.hsl.tono)} ${porcentaje(resultado.hsl.saturacion)} ${porcentaje(resultado.hsl.luminancia)}${alfa})`,
        hwb: `hwb(${formatoDecimal.format(resultado.hwb.tono)} ${porcentaje(resultado.hwb.blanco)} ${porcentaje(resultado.hwb.negro)}${alfa})`,
        oklch: `oklch(${porcentaje(resultado.oklch.luminancia)} ${formatoDecimal.format(resultado.oklch.croma)} ${formatoDecimal.format(resultado.oklch.tono)}${alfa})`,
        cmyk: [resultado.cmyk.cian, resultado.cmyk.magenta, resultado.cmyk.amarillo, resultado.cmyk.negro]
          .map(porcentaje)
          .join(' '),
      });
    },
  });
}