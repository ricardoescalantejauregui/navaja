// SPDX-License-Identifier: AGPL-3.0-only
import { crearBoton, crearMarco } from '../../componentes/marco-herramienta/marco-herramienta.js';
import { el } from '../../nucleo/dom.js';
import { t } from '../../nucleo/i18n.js';
import { leerColorDePantalla } from './adaptador.js';
import { normalizarColorHexadecimal } from './logica.js';

const PREFIJO = 'herramientas.cuentagotas';

export function crearVista() {
  const marco = crearMarco({
    id: 'cuentagotas',
    entrada: { inicial: '#FFFFFF' },
    procesar: ({ texto }) => normalizarColorHexadecimal(texto),
  });
  const estado = el('p', {
    clase: 'cuentagotas__estado',
    role: 'status',
    'aria-live': 'polite',
    hidden: true,
  });
  const boton = crearBoton('circulos', t(`${PREFIJO}.boton`), async () => {
    estado.hidden = true;
    try {
      const color = await leerColorDePantalla();
      const campo = marco.querySelector('#marco-entrada');
      campo.value = color;
      campo.dispatchEvent(new Event('input', { bubbles: true }));
    } catch (fallo) {
      estado.textContent = t(`${PREFIJO}.errores.${fallo.codigo}`);
      estado.hidden = false;
    }
  });
  const acciones = el('div', { clase: 'cuentagotas__acciones' }, boton, estado);
  const ayuda = marco.querySelector('.marco-herramienta__uso');
  if (ayuda) marco.insertBefore(acciones, ayuda);
  else marco.append(acciones);
  return marco;
}