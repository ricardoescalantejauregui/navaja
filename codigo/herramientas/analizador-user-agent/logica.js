// SPDX-License-Identifier: AGPL-3.0-only
const PATRONES_NAVEGADOR = [
  { nombre: 'edge', patron: /(?:Edg|EdgA|EdgiOS)\/([\d.]+)/u },
  { nombre: 'opera', patron: /(?:OPR|Opera)(?:\/|\s)([\d.]+)/u },
  { nombre: 'firefox', patron: /(?:Firefox|FxiOS)\/([\d.]+)/u },
  { nombre: 'chrome', patron: /(?:Chrome|CriOS|Chromium)\/([\d.]+)/u },
  { nombre: 'safari', patron: /Version\/([\d.]+).*Safari\//u },
];

function identificarNavegador(userAgent) {
  for (const { nombre, patron } of PATRONES_NAVEGADOR) {
    const coincidencia = userAgent.match(patron);
    if (coincidencia) return { navegador: nombre, version: coincidencia[1] };
  }
  return { navegador: 'desconocido', version: '' };
}

function identificarSistema(userAgent) {
  if (/iPhone|iPad|iPod|CPU OS/u.test(userAgent)) return 'ios';
  if (/Android/u.test(userAgent)) return 'android';
  if (/Windows NT/u.test(userAgent)) return 'windows';
  if (/CrOS/u.test(userAgent)) return 'chromeos';
  if (/Mac OS X|Macintosh/u.test(userAgent)) return 'macos';
  if (/Linux/u.test(userAgent)) return 'linux';
  return 'desconocido';
}

function identificarDispositivo(userAgent) {
  if (/iPad|Tablet|Android(?!.*Mobile)/u.test(userAgent)) return 'tableta';
  if (/iPhone|iPod|Android|Mobile|IEMobile|Windows Phone/u.test(userAgent)) return 'movil';
  return 'escritorio';
}

export function analizarUserAgent(userAgent) {
  if (typeof userAgent !== 'string') {
    return { navegador: 'desconocido', version: '', sistema: 'desconocido', dispositivo: 'escritorio' };
  }
  return {
    ...identificarNavegador(userAgent),
    sistema: identificarSistema(userAgent),
    dispositivo: identificarDispositivo(userAgent),
  };
}