// SPDX-License-Identifier: AGPL-3.0-only
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { convertirCurl } from './logica.js';

describe('DEV-11 convertirCurl', () => {
  test('genera fetch y conserva URL, método, cabeceras repetidas y cuerpo', () => {
    const codigo = convertirCurl(
      `curl 'https://api.ejemplo.test/notas' -X POST -H 'Content-Type: application/json' -H 'X-Etiqueta: uno' -H 'X-Etiqueta: dos' --data-raw '{"titulo":"Prueba"}'`,
      'fetch',
    );

    assert.match(codigo, /fetch\("https:\/\/api\.ejemplo\.test\/notas"/);
    assert.match(codigo, /method: "POST"/);
    assert.match(codigo, /cabeceras\.append\("Content-Type", "application\/json"\)/);
    assert.equal((codigo.match(/cabeceras\.append\("X-Etiqueta"/g) ?? []).length, 2);
    assert.match(codigo, /body: "\{\\"titulo\\":\\"Prueba\\"\}"/);
  });

  test('genera requests de Python y conserva la autenticación básica', () => {
    const codigo = convertirCurl('curl -u ana:secreto https://api.ejemplo.test/perfil', 'python');

    assert.match(codigo, /requests\.get\('https:\/\/api\.ejemplo\.test\/perfil'/);
    assert.match(codigo, /auth=\('ana', 'secreto'\)/);
  });

  test('genera HttpClient de C# con método, cabeceras, cuerpo y autenticación', () => {
    const codigo = convertirCurl(
      "curl --request PATCH --url 'https://api.ejemplo.test/notas/1' --header 'X-Nombre: O\"Brien' --data 'línea 1\\nlínea 2' --user 'ana:secreto'",
      'csharp',
    );

    assert.match(codigo, /new HttpRequestMessage\(HttpMethod\.Patch, "https:\/\/api\.ejemplo\.test\/notas\/1"\)/);
    assert.match(codigo, /TryAddWithoutValidation\("X-Nombre", "O\\"Brien"\)/);
    assert.match(codigo, /new StringContent\("línea 1\\\\nlínea 2"\)/);
    assert.match(codigo, /Encoding\.UTF8\.GetBytes\("ana:secreto"\)/);
  });

  test('deduce POST, concatena varios cuerpos y admite opciones unidas', () => {
    const codigo = convertirCurl("curl -H'Accept: application/json' -d'a=1' -d 'b=dos' https://ejemplo.test", 'fetch');

    assert.match(codigo, /method: "POST"/);
    assert.match(codigo, /body: "a=1&b=dos"/);
    assert.match(codigo, /cabeceras\.append\("Accept", "application\/json"\)/);
  });

  test('admite --json, opciones largas con igual y comandos multilínea', () => {
    const codigo = convertirCurl(
      "curl --url=https://ejemplo.test/datos \\\n  --json='{\"activo\":true}' \\\n  --header=\"X-Clave: valor\"",
      'python',
    );

    assert.match(codigo, /requests\.post/);
    assert.match(codigo, /\('Content-Type', 'application\/json'\)/);
    assert.match(codigo, /\('Accept', 'application\/json'\)/);
    assert.match(codigo, /data='\{\"activo\":true\}'/);
  });

  test('acepta banderas sin efecto semántico y métodos personalizados', () => {
    const codigo = convertirCurl('curl -LsS --compressed -X PROPFIND https://ejemplo.test/recurso', 'fetch');
    assert.match(codigo, /method: "PROPFIND"/);
  });

  test('rechaza entrada vacía, un comando distinto y comillas incompletas', () => {
    assert.throws(() => convertirCurl('', 'fetch'), { codigo: 'ENTRADA_VACIA' });
    assert.throws(() => convertirCurl('wget https://ejemplo.test', 'fetch'), { codigo: 'COMANDO_INVALIDO' });
    assert.throws(() => convertirCurl("curl 'https://ejemplo.test", 'fetch'), { codigo: 'COMANDO_INVALIDO' });
  });

  test('rechaza URL faltante, opciones no admitidas y valores de opción ausentes', () => {
    assert.throws(() => convertirCurl('curl -X POST', 'fetch'), { codigo: 'URL_FALTANTE' });
    assert.throws(() => convertirCurl('curl --form archivo=@foto.png https://ejemplo.test', 'fetch'), {
      codigo: 'OPCION_NO_ADMITIDA',
      datos: { opcion: '--form' },
    });
    assert.throws(() => convertirCurl('curl -H', 'fetch'), { codigo: 'COMANDO_INVALIDO' });
  });

  test('rechaza cabeceras y autenticación mal formadas', () => {
    assert.throws(() => convertirCurl("curl -H 'Accept' https://ejemplo.test", 'fetch'), {
      codigo: 'CABECERA_INVALIDA',
      datos: { cabecera: 'Accept' },
    });
    assert.throws(() => convertirCurl('curl -u ana https://ejemplo.test', 'fetch'), { codigo: 'USUARIO_INVALIDO' });
  });

  test('rechaza destinos no admitidos', () => {
    assert.throws(() => convertirCurl('curl https://ejemplo.test', 'ruby'), {
      codigo: 'DESTINO_NO_ADMITIDO',
      datos: { destino: 'ruby' },
    });
  });
});