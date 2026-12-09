// SPDX-License-Identifier: AGPL-3.0-only
import { ErrorHerramienta } from '../../nucleo/errores.js';

const FAMILIAS_ADMITIDAS = new Set(['todos', 'informacion', 'exito', 'redireccion', 'error-cliente', 'error-servidor']);
const CODIGOS = [
  [100, 'informacion', 'continue continuar'],
  [101, 'informacion', 'switching protocols cambio protocolo'],
  [102, 'informacion', 'processing procesando'],
  [103, 'informacion', 'early hints pistas tempranas'],
  [200, 'exito', 'ok correcto exitoso'],
  [201, 'exito', 'created creado recurso creado'],
  [202, 'exito', 'accepted aceptado'],
  [203, 'exito', 'non-authoritative information informacion no autoritativa'],
  [204, 'exito', 'no content sin contenido'],
  [205, 'exito', 'reset content restablecer contenido'],
  [206, 'exito', 'partial content contenido parcial'],
  [207, 'exito', 'multi-status varios estados'],
  [208, 'exito', 'already reported ya informado'],
  [226, 'exito', 'im used delta'],
  [300, 'redireccion', 'multiple choices varias opciones'],
  [301, 'redireccion', 'moved permanently movido permanentemente'],
  [302, 'redireccion', 'found encontrado'],
  [303, 'redireccion', 'see other ver otro'],
  [304, 'redireccion', 'not modified sin cambios'],
  [307, 'redireccion', 'temporary redirect redireccion temporal'],
  [308, 'redireccion', 'permanent redirect redireccion permanente'],
  [400, 'error-cliente', 'bad request solicitud incorrecta'],
  [401, 'error-cliente', 'unauthorized no autorizado autenticacion'],
  [402, 'error-cliente', 'payment required pago requerido'],
  [403, 'error-cliente', 'forbidden prohibido permiso denegado'],
  [404, 'error-cliente', 'not found no encontrado pagina inexistente'],
  [405, 'error-cliente', 'method not allowed metodo no permitido'],
  [406, 'error-cliente', 'not acceptable no aceptable'],
  [407, 'error-cliente', 'proxy authentication required autenticacion de proxy'],
  [408, 'error-cliente', 'request timeout tiempo de espera agotado'],
  [409, 'error-cliente', 'conflict conflicto'],
  [410, 'error-cliente', 'gone recurso eliminado'],
  [411, 'error-cliente', 'length required longitud requerida'],
  [412, 'error-cliente', 'precondition failed condicion previa fallida'],
  [413, 'error-cliente', 'content too large contenido demasiado grande'],
  [414, 'error-cliente', 'uri too long uri demasiado larga'],
  [415, 'error-cliente', 'unsupported media type tipo de medio no admitido'],
  [416, 'error-cliente', 'range not satisfiable rango no satisfacible'],
  [417, 'error-cliente', 'expectation failed expectativa fallida'],
  [418, 'error-cliente', 'im a teapot tetera'],
  [421, 'error-cliente', 'misdirected request solicitud mal dirigida'],
  [422, 'error-cliente', 'unprocessable content contenido no procesable'],
  [423, 'error-cliente', 'locked bloqueado'],
  [424, 'error-cliente', 'failed dependency dependencia fallida'],
  [425, 'error-cliente', 'too early demasiado pronto'],
  [426, 'error-cliente', 'upgrade required actualizacion requerida'],
  [428, 'error-cliente', 'precondition required condicion previa requerida'],
  [429, 'error-cliente', 'too many requests demasiadas solicitudes limite'],
  [431, 'error-cliente', 'request header fields too large encabezados demasiado grandes'],
  [451, 'error-cliente', 'unavailable for legal reasons no disponible por razones legales'],
  [500, 'error-servidor', 'internal server error error interno'],
  [501, 'error-servidor', 'not implemented no implementado'],
  [502, 'error-servidor', 'bad gateway puerta de enlace incorrecta'],
  [503, 'error-servidor', 'service unavailable servicio no disponible'],
  [504, 'error-servidor', 'gateway timeout tiempo de espera de gateway timeout'],
  [505, 'error-servidor', 'http version not supported version http no admitida'],
  [506, 'error-servidor', 'variant also negotiates variante tambien negocia'],
  [507, 'error-servidor', 'insufficient storage almacenamiento insuficiente'],
  [508, 'error-servidor', 'loop detected bucle detectado'],
  [510, 'error-servidor', 'not extended no extendido'],
  [511, 'error-servidor', 'network authentication required autenticacion de red requerida'],
].map(([codigo, familia, terminos]) => ({ codigo, familia, terminos }));

function normalizar(texto) {
  return texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('es-MX');
}

export function buscarCodigosHttp(consulta = '', familia = 'todos') {
  if (!FAMILIAS_ADMITIDAS.has(familia)) {
    throw new ErrorHerramienta('CATEGORIA_NO_ADMITIDA', { familia });
  }
  const busqueda = normalizar(consulta.trim());
  return CODIGOS.filter((registro) => {
    if (familia !== 'todos' && registro.familia !== familia) return false;
    return busqueda === ''
      || String(registro.codigo).includes(busqueda)
      || normalizar(registro.terminos).includes(busqueda);
  });
}