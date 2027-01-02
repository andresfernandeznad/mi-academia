import { expect, test } from '@playwright/test';
import { LESSON, answerLesson, isolate } from './app.ts';

test.beforeEach(({ context }) => isolate(context));

test('finds a lesson by its text, without accents', async ({ page }) => {
  await page.goto('.');
  await page.getByRole('link', { name: 'Buscar' }).click();
  await page.getByLabel('En las lecciones y los ejercicios').fill('idempotencia reintentar');
  await expect(page.getByText(/\d+ resultado/)).toBeVisible();
  await page.locator('ul.rows a').first().click();
  await expect(page.locator('article')).toBeVisible();
  await page.goBack();
  await expect(page.getByLabel('En las lecciones y los ejercicios')).toHaveValue('idempotencia reintentar');
});

test('reports an error with the id of the content, and nothing of the learner', async ({ page }) => {
  await page.goto(LESSON);
  await answerLesson(page);
  const link = page.locator('app-question-card app-report-link a').first();
  const url = new URL((await link.getAttribute('href'))!);
  expect(url.searchParams.get('title')).toMatch(/^Error en la pregunta java-hoy-/);
  await expect(page.locator('.sheet > app-report-link a')).toHaveAttribute('href', /curso-0-java%2Fjava-hoy/);

  await page.goto('reforzar');
  await expect(page.getByRole('heading', { name: 'Lo que viene' })).toBeVisible();
});
