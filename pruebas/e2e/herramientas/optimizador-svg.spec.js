// SPDX-License-Identifier: AGPL-3.0-only
// DIS-25 Optimizador SVG: los nombres de prueba coinciden con los escenarios.
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const entrada = (page) => page.getByRole('textbox', { name: 'Código SVG' });
const resultado = (page) => page.getByRole('textbox', { name: 'Resultado' });

async function revisarAccesibilidad(page) {
  const { violations: violaciones } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violaciones.map(({ id, nodes }) => `${id}: ${nodes[0].target}`)).toEqual([]);
}

test.describe('DIS-25 Optimizador SVG', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/optimizador-svg/');
    await expect(page.getByRole('heading', { level: 1, name: 'Optimizador SVG' })).toBeVisible();
  });

  test('Eliminar scripts y atributos de evento', async ({ page }) => {
    await entrada(page).fill('<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"><script>alert(2)</script><rect width="10"/></svg>');
    await expect(resultado(page)).toHaveValue('<svg xmlns="http://www.w3.org/2000/svg"><rect width="10"/></svg>');
    await revisarAccesibilidad(page);
  });

  test('Rechazar un SVG mal formado', async ({ page }) => {
    await entrada(page).fill('<svg><rect></svg>');
    await expect(page.getByRole('alert')).toContainText('El SVG no es válido:');
    await revisarAccesibilidad(page);
  });

  test('Conservar referencias internas', async ({ page }) => {
    await entrada(page).fill('<svg><defs><path id="icono" d="M0 0"/></defs><use href="#icono"/><image href="https://ejemplo.test/a.png"/></svg>');
    await expect(resultado(page)).toHaveValue(/href="#icono"/);
    await expect(resultado(page)).not.toHaveValue(/https:/);
    await revisarAccesibilidad(page);
  });
});