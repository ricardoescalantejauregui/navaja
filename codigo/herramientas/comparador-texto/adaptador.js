// SPDX-License-Identifier: AGPL-3.0-only
// Decide si la comparación corre en el hilo principal o en un Web Worker (RF-C7).
import { compararTextos, dividirLineas } from './logica.js';

const LINEAS_EN_HILO_PRINCIPAL = 5000;
let trabajadorActivo = null;

function detenerTrabajador() {
  trabajadorActivo?.terminate();
  trabajadorActivo = null;
}

export function necesitaTrabajador(original, nuevo) {
  return dividirLineas(original).length + dividirLineas(nuevo).length > LINEAS_EN_HILO_PRINCIPAL;
}

// Cada llamada cancela la comparación anterior que siga en curso.
export function comparar(original, nuevo, opciones) {
  detenerTrabajador();
  if (!necesitaTrabajador(original, nuevo)) return Promise.resolve(compararTextos(original, nuevo, opciones));

  return new Promise((resolver, rechazar) => {
    const trabajador = new Worker(new URL('./trabajador.js', import.meta.url), { type: 'module' });
    trabajadorActivo = trabajador;
    trabajador.addEventListener('message', ({ data }) => {
      detenerTrabajador();
      resolver(data);
    });
    trabajador.addEventListener('error', (evento) => {
      detenerTrabajador();
      rechazar(evento.error ?? new Error(evento.message));
    });
    trabajador.postMessage({ original, nuevo, opciones });
  });
}

export function cancelarComparacion() {
  detenerTrabajador();
}
