// SPDX-License-Identifier: AGPL-3.0-only
// DEV-11 cURL a código: cada prueba lleva el nombre exacto de su escenario.
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const entrada = (page) => page.getByRole('textbox', { name: 'Comando cURL' });
const resultado = (page) => page.getByRole('textbox', { name: 'Resultado' });

async function revisarAccesibilidad(page) {
  const { violations: violaciones } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violaciones.map(({ id, nodes }) => `${id}: ${nodes[0].target}`)).toEqual([]);
}

async function esperarResultado(page, fragmento) {
  await expect.poll(() => resultado(page).inputValue()).toContain(fragmento);
}

test.describe('DEV-11 cURL a código', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/curl-a-codigo/');
    await expect(page.getByRole('heading', { level: 1, name: 'cURL a código' })).toBeVisible();
  });

  test('Convertir una petición POST a fetch', async ({ page }) => {
    await entrada(page).fill(
      `curl 'https://api.ejemplo.test/notas' -X POST -H 'Content-Type: application/json' --data-raw '{"titulo":"Prueba"}'`,
    );
    await esperarResultado(page, 'fetch("https://api.ejemplo.test/notas"');
    await esperarResultado(page, 'method: "POST"');
    await esperarResultado(page, 'cabeceras.append("Content-Type", "application/json")');
    await esperarResultado(page, 'body: "{\\"titulo\\":\\"Prueba\\"}"');

    const descarga = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Descargar' }).click();
    expect((await descarga).suggestedFilename()).toBe('codigo-generado.txt');
    await revisarAccesibilidad(page);
  });

  test('Convertir autenticación básica a Python', async ({ page }) => {
    await page.getByRole('radio', { name: 'requests de Python' }).check();
    await entrada(page).fill('curl -u ana:secreto https://api.ejemplo.test/perfil');
    await esperarResultado(page, "requests.get('https://api.ejemplo.test/perfil'");
    await esperarResultado(page, "auth=('ana', 'secreto')");
    await revisarAccesibilidad(page);
  });

  test('Rechazar una opción no admitida', async ({ page }) => {
    await entrada(page).fill("curl --form 'archivo=@foto.png' https://api.ejemplo.test/archivos");
    await expect(page.getByRole('alert')).toHaveText('La opción --form todavía no está admitida.');
    await expect(entrada(page)).toHaveAttribute('aria-invalid', 'true');
    await expect(resultado(page)).toHaveValue('');
    await revisarAccesibilidad(page);
  });

  test('Convertir un comando multilínea a C#', async ({ page }) => {
    await page.getByRole('radio', { name: 'HttpClient de C#' }).check();
    await entrada(page).fill(
      "curl --request PATCH \\\n  --url 'https://api.ejemplo.test/notas/1' \\\n  --header 'X-Nombre: O\"Brien' \\\n  --data 'línea 1\\nlínea 2'",
    );
    await esperarResultado(page, 'new HttpRequestMessage(HttpMethod.Patch, "https://api.ejemplo.test/notas/1")');
    await esperarResultado(page, 'TryAddWithoutValidation("X-Nombre", "O\\"Brien")');
    await esperarResultado(page, 'new StringContent("línea 1\\\\nlínea 2")');
    await revisarAccesibilidad(page);
  });
});