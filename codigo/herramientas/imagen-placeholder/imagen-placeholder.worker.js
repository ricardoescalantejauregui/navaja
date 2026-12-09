// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';

const COMPATIBLE = typeof OffscreenCanvas === 'function'
  && typeof OffscreenCanvas.prototype.convertToBlob === 'function';

self.addEventListener('message', async ({ data }) => {
  try {
    if (!COMPATIBLE) throw new ErrorHerramienta('MARCADOR_PNG_NO_DISPONIBLE');
    const marcador = data.marcador;
    const lienzo = new OffscreenCanvas(marcador.ancho, marcador.alto);
    const contexto = lienzo.getContext('2d');
    if (!contexto) throw new ErrorHerramienta('MARCADOR_PNG_NO_DISPONIBLE');
    const canales = [1, 3, 5].map((indice) => Number.parseInt(marcador.color.slice(indice, indice + 2), 16) / 255);
    const luminancia = 0.2126 * canales[0] + 0.7152 * canales[1] + 0.0722 * canales[2];
    const colorTexto = luminancia > 0.5 ? '#1A1A1A' : '#FFFFFF';
    const tamanoTexto = Math.max(12, Math.min(48, Math.round(Math.min(marcador.ancho, marcador.alto) / 10)));
    contexto.fillStyle = marcador.color;
    contexto.fillRect(0, 0, marcador.ancho, marcador.alto);
    contexto.fillStyle = colorTexto;
    contexto.font = `${tamanoTexto}px sans-serif`;
    contexto.textAlign = 'center';
    contexto.textBaseline = 'middle';
    contexto.fillText(marcador.texto, marcador.ancho / 2, marcador.alto / 2, marcador.ancho - 16);
    const png = await lienzo.convertToBlob({ type: 'image/png' });
    self.postMessage({ png: new Uint8Array(await png.arrayBuffer()) });
  } catch (fallo) {
    const error = fallo instanceof ErrorHerramienta
      ? { codigo: fallo.codigo, datos: fallo.datos }
      : { codigo: 'MARCADOR_PNG_NO_DISPONIBLE', datos: {} };
    self.postMessage({ error });
  }
});

self.postMessage({ ready: true, compatible: COMPATIBLE });