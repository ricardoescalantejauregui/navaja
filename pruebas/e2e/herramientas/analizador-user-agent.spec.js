// SPDX-License-Identifier: AGPL-3.0-only
// DEV-36 Analizador de User-Agent: los nombres de prueba coinciden con los escenarios.
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const entrada = (page) => page.getByRole('textbox', { name: 'Cadena User-Agent' });
const resultado = (page) => page.getByRole('textbox', { name: 'Resultado' });

async function revisarAccesibilidad(page) {
  const { violations: violaciones } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violaciones.map(({ id, nodes }) => `${id}: ${nodes[0].target}`)).toEqual([]);
}

test.describe('DEV-36 Analizador de User-Agent', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/analizador-user-agent/');
    await expect(page.getByRole('heading', { level: 1, name: 'Analizador de User-Agent' })).toBeVisible();
  });

  test('Analizar el User-Agent propio del navegador', async ({ page }) => {
    const userAgent = await page.evaluate(() => navigator.userAgent);
    await expect(entrada(page)).toHaveValue(userAgent);
    await expect(resultado(page)).toHaveValue(/Navegador: .+\nVersión: .+\nSistema: .+\nDispositivo: .+/);
    await revisarAccesibilidad(page);
  });

  test('Reconocer Chrome en Windows de escritorio', async ({ page }) => {
    await entrada(page).fill('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124.0.0.0 Safari/537.36');
    await expect(resultado(page)).toHaveValue('Navegador: Chrome\nVersión: 124.0.0.0\nSistema: Windows\nDispositivo: Escritorio');
    await revisarAccesibilidad(page);
  });

  test('Reconocer Safari en iPhone', async ({ page }) => {
    await entrada(page).fill('Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 Version/17.4 Mobile/15E148 Safari/604.1');
    await expect(resultado(page)).toHaveValue('Navegador: Safari\nVersión: 17.4\nSistema: iOS\nDispositivo: Móvil');
    await revisarAccesibilidad(page);
  });

  test('Analizar una cadena desconocida', async ({ page }) => {
    await entrada(page).fill('Agente/1.0');
    await expect(resultado(page)).toHaveValue('Navegador: Desconocido\nVersión: No identificada\nSistema: Desconocido\nDispositivo: Escritorio');
    await revisarAccesibilidad(page);
  });
});