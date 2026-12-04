// SPDX-License-Identifier: AGPL-3.0-only
// Web Worker: compara textos grandes sin congelar la interfaz.
import { compararTextos } from './logica.js';

self.addEventListener('message', ({ data }) => {
  self.postMessage(compararTextos(data.original, data.nuevo, data.opciones));
});
