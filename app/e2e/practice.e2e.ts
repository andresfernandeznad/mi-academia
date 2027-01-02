import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { isolate } from './app.ts';

test.beforeEach(({ context }) => isolate(context));

test('solves a simulation step by step until its reasoning', async ({ page }) => {
  await page.goto('.');
  await page.getByRole('link', { name: 'Practicar para el trabajo' }).click();
  await page.getByRole('link', { name: 'El agente dice que ya está' }).click();
  const total = 5;
  for (let i = 0; i < total; i++) {
    const card = page.locator('app-question-card').nth(i);
    await expect(card).toBeVisible();
    await expect(page.locator('app-question-card')).toHaveCount(i + 1);
    if (await card.locator('app-open-answer-card').count()) {
      await card.getByRole('button', { name: 'No lo sé' }).click();
      await card.getByRole('button', { name: 'Terminar' }).click();
    } else if (await card.locator('app-change-review-card').count()) {
      await card.getByRole('button', { name: 'Aprobar' }).click();
    } else {
      await card.getByRole('button').first().click();
    }
  }
  await expect(page.getByRole('heading', { name: 'Qué decidía este caso' })).toBeVisible();
});

test('writes the portfolio, downloads it, and the interview uses it', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('m/desarrollar-con-agentes/proyecto');
  const boxes = page.locator('.goals input[type="checkbox"]');
  await expect(boxes.first()).toBeVisible();
  for (const box of await boxes.all()) await box.check();
  await page.getByLabel('Enlace público').fill('https://github.com/ana/helpdesk-ia');
  await page.getByRole('button', { name: 'Entregar' }).click();

  await page.goto('portfolio');
  await page.getByLabel('Nombre que se verá').fill('Ana');
  await page.locator('.exercise').getByRole('checkbox').check();
  await page.getByLabel('Qué problema resuelve').fill('Avisos que nadie mira <b>desde hace días</b>.');
  await page.getByLabel('Qué decidiste').fill('El plazo depende de la prioridad.');
  await page.getByRole('button', { name: 'Ver la página' }).click();
  await expect(page.frameLocator('iframe').getByRole('heading', { name: 'Ana' })).toBeVisible();
  const downloading = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Descargar index.html' }).click();
  const download = await downloading;
  expect(download.suggestedFilename()).toBe('index.html');
  expect(await readFile((await download.path())!, 'utf8')).toContain('&lt;b&gt;desde hace días');

  await page.goto('entrevistas');
  await page.getByRole('button', { name: 'Copiar el guion' }).click();
  await expect(page.getByText('Copiado.')).toBeVisible();
  const script = await page.evaluate(() => navigator.clipboard.readText());
  expect(script).toContain('El plazo depende de la prioridad.');
  expect(script).toContain('https://github.com/ana/helpdesk-ia');
  await page.getByRole('button', { name: 'Ver mis puntos débiles' }).click();
  await expect(page.getByRole('heading', { name: '3. Tus puntos débiles' })).toBeVisible();
});
