import { expect, test } from '@playwright/test';
import { LESSON, answerLesson, isolate, javaModule } from './app.ts';

test.beforeEach(({ context }) => isolate(context));

test('completes a lesson and keeps it after reloading', async ({ page }) => {
  await page.goto(LESSON);
  await answerLesson(page);
  await expect(page.locator('app-lesson-quiz .summary')).toBeVisible();

  await page.goto('.');
  await expect(javaModule(page)).toContainText(/^.*1 de \d+ lecciones/);
  await page.reload();
  await expect(javaModule(page)).toContainText(/1 de \d+ lecciones/);
});

test('reviews a question the next day it is due', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-03-01T10:00:00'));
  await page.goto(LESSON);
  const total = await answerLesson(page);
  await page.goto('repaso');
  await expect(page.getByText('No tienes preguntas pendientes para hoy')).toBeVisible();

  // Four days later even the cards that went up one box are due.
  await page.clock.setFixedTime(new Date('2027-03-05T10:00:00'));
  await page.goto('repaso');
  await expect(page.getByText(`Quedan ${total}`)).toBeVisible();
  await answerLesson(page);
  await page.locator('.rating button').first().click();
  await expect(page.getByText(`Quedan ${total - 1}`)).toBeVisible();
});

test('opens a lesson never visited without connection', async ({ page, context }) => {
  await page.goto('.');
  // The service worker downloads all the content before it takes over.
  await page.waitForFunction(() => navigator.serviceWorker.ready.then((r) => !!r.active));
  await expect
    .poll(async () => page.evaluate(async () => (await caches.keys()).some((key) => key.includes('content'))))
    .toBe(true);
  await page.reload();
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);

  await context.setOffline(true);
  await page.goto('m/http-apis/metodos');
  await expect(page.locator('article h2').first()).toBeVisible();
  await answerLesson(page);
});

test('recovers the progress in a clean browser, and deletes it', async ({ page, browser }) => {
  await page.goto(LESSON);
  await answerLesson(page);
  await page.goto('cuenta');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Exportar progreso' }).click();
  const file = await (await download).path();

  const clean = await browser.newContext();
  await isolate(clean);
  const other = await clean.newPage();
  await other.goto(new URL('cuenta', page.url()).href);
  await other.getByLabel('Copia de tu progreso').setInputFiles(file);
  await expect(other.getByText(/Recuperadas \d+ preguntas y 1 días/)).toBeVisible();
  await other.goto(new URL('.', page.url()).href);
  await expect(javaModule(other)).toContainText('1 de');

  await page.getByRole('button', { name: 'Borrar mi progreso' }).click();
  await page.getByRole('button', { name: 'Sí, borrar todo' }).click();
  await page.waitForEvent('load');
  await page.goto('.');
  await expect(javaModule(page)).toContainText('0 de');
});
