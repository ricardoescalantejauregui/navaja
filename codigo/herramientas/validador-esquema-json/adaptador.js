// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';

const TIEMPO_MAXIMO = 500;

export function validarEsquemaEnWorker(datos) {
  if (typeof Worker !== 'function') throw new ErrorHerramienta('ESQUEMA_WORKER');

  return new Promise((resolver, rechazar) => {
    let trabajador;
    try {
      trabajador = new Worker(new URL('./validador-esquema-json.worker.js', import.meta.url), { type: 'module' });
    } catch {
      rechazar(new ErrorHerramienta('ESQUEMA_WORKER'));
      return;
    }

    let temporizador;
    const terminar = () => {
      if (temporizador !== undefined) clearTimeout(temporizador);
      trabajador.terminate();
    };

    trabajador.addEventListener('message', ({ data }) => {
      if (data.ready) {
        temporizador = setTimeout(() => {
          trabajador.terminate();
          rechazar(new ErrorHerramienta('ESQUEMA_TIEMPO_AGOTADO'));
        }, TIEMPO_MAXIMO);
        try {
          trabajador.postMessage(datos);
        } catch {
          terminar();
          rechazar(new ErrorHerramienta('ESQUEMA_WORKER'));
        }
        return;
      }
      terminar();
      if (data.error) {
        rechazar(new ErrorHerramienta(data.error.codigo, data.error.datos));
        return;
      }
      resolver(data.resultado);
    });
    trabajador.addEventListener('error', () => {
      terminar();
      rechazar(new ErrorHerramienta('ESQUEMA_WORKER'));
    });
  });
}