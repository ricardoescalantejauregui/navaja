// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';

const UNIDADES_ADMITIDAS = new Set(['px', 'rem', 'em', '%', 'vw', 'vh']);
const DECIMALES_MAXIMOS = 6;

function numeroFinito(valor) {
  if (typeof valor === 'string' && valor.trim() === '') return null;
  const numero = Number(valor);
  return Number.isFinite(numero) ? numero : null;
}

function redondear(valor) {
  return Number(valor.toFixed(DECIMALES_MAXIMOS));
}

function validarContexto(tamanoBaseOriginal, anchoOriginal, altoOriginal) {
  const tamanoBase = numeroFinito(tamanoBaseOriginal);
  if (tamanoBase === null || tamanoBase <= 0) throw new ErrorHerramienta('BASE_INVALIDA');

  const anchoViewport = numeroFinito(anchoOriginal);
  const altoViewport = numeroFinito(altoOriginal);
  if (anchoViewport === null || anchoViewport <= 0 || altoViewport === null || altoViewport <= 0) {
    throw new ErrorHerramienta('VIEWPORT_INVALIDO');
  }
  return { tamanoBase, anchoViewport, altoViewport };
}

export function convertirUnidades(valorOriginal, unidad, contexto = {}) {
  const valor = numeroFinito(valorOriginal);
  if (valor === null) throw new ErrorHerramienta('VALOR_INVALIDO');
  if (!UNIDADES_ADMITIDAS.has(unidad)) {
    throw new ErrorHerramienta('UNIDAD_NO_ADMITIDA', { unidad });
  }

  const { tamanoBase, anchoViewport, altoViewport } = validarContexto(
    contexto.tamanoBase,
    contexto.anchoViewport,
    contexto.altoViewport,
  );
  const factoresAPixeles = {
    px: 1,
    rem: tamanoBase,
    em: tamanoBase,
    '%': tamanoBase / 100,
    vw: anchoViewport / 100,
    vh: altoViewport / 100,
  };
  const pixeles = valor * factoresAPixeles[unidad];

  return {
    px: redondear(pixeles),
    rem: redondear(pixeles / tamanoBase),
    em: redondear(pixeles / tamanoBase),
    porcentaje: redondear((pixeles / tamanoBase) * 100),
    vw: redondear((pixeles / anchoViewport) * 100),
    vh: redondear((pixeles / altoViewport) * 100),
  };
}