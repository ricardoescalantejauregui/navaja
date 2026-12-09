// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';

const MAXIMOS_PIXELES = 16_000_000;

function dibujarMarcador(contexto, marcador) {
  const { ancho, alto, color, texto } = marcador;
  const canales = [1, 3, 5].map((indice) => Number.parseInt(color.slice(indice, indice + 2), 16) / 255);
  const luminancia = 0.2126 * canales[0] + 0.7152 * canales[1] + 0.0722 * canales[2];
  const colorTexto = luminancia > 0.5 ? '#1A1A1A' : '#FFFFFF';
  const tamanoTexto = Math.max(12, Math.min(48, Math.round(Math.min(ancho, alto) / 10)));
  contexto.fillStyle = color;
  contexto.fillRect(0, 0, ancho, alto);
  contexto.fillStyle = colorTexto;
  contexto.font = `${tamanoTexto}px sans-serif`;
  contexto.textAlign = 'center';
  contexto.textBaseline = 'middle';
  contexto.fillText(texto, ancho / 2, alto / 2, ancho - 16);
}

function crearBlobPng(marcador) {
  return new Promise((resolver, rechazar) => {
    const lienzo = document.createElement('canvas');
    lienzo.width = marcador.ancho;
    lienzo.height = marcador.alto;
    const contexto = lienzo.getContext('2d');
    if (!contexto) {
      rechazar(new ErrorHerramienta('MARCADOR_PNG_NO_DISPONIBLE'));
      return;
    }
    dibujarMarcador(contexto, marcador);
    lienzo.toBlob((resultado) => resultado ? resolver(resultado) : rechazar(new ErrorHerramienta('MARCADOR_PNG_NO_DISPONIBLE')), 'image/png');
  });
}

export async function generarPngMarcador(marcador) {
  if (marcador.ancho * marcador.alto > MAXIMOS_PIXELES) throw new ErrorHerramienta('MARCADOR_DIMENSIONES');
  if (typeof Worker !== 'function') return crearBlobPng(marcador);

  let trabajador;
  try {
    trabajador = new Worker(new URL('./imagen-placeholder.worker.js', import.meta.url), { type: 'module' });
  } catch {
    return crearBlobPng(marcador);
  }

  return new Promise((resolver, rechazar) => {
    const terminar = () => trabajador.terminate();
    trabajador.addEventListener('message', async ({ data }) => {
      if (data.ready) {
        if (!data.compatible) {
          terminar();
          try {
            resolver(await crearBlobPng(marcador));
          } catch (fallo) {
            rechazar(fallo);
          }
          return;
        }
        try {
          trabajador.postMessage({ marcador });
        } catch {
          terminar();
          rechazar(new ErrorHerramienta('MARCADOR_PNG_NO_DISPONIBLE'));
        }
        return;
      }
      terminar();
      if (data.error) {
        rechazar(new ErrorHerramienta(data.error.codigo, data.error.datos));
        return;
      }
      resolver(new Blob([data.png], { type: 'image/png' }));
    });
    trabajador.addEventListener('error', () => {
      terminar();
      rechazar(new ErrorHerramienta('MARCADOR_PNG_NO_DISPONIBLE'));
    });
  });
}