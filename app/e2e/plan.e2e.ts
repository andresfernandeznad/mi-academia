import { expect, test } from '@playwright/test';
import { LESSON, answerLesson, isolate } from './app.ts';

test.beforeEach(({ context }) => isolate(context));

test('someone new reads how to study, and gets a plan after the first lesson', async ({ page }) => {
  await page.goto('.');
  await page.getByRole('link', { name: 'Cómo estudiar y preparar el ordenador' }).click();
  await expect(page.getByRole('heading', { name: 'Prepara el ordenador' })).toBeVisible();

  await page.goto(LESSON);
  await answerLesson(page);
  await page.goto('.');
  await expect(page.locator('app-today-card .button.primary')).toHaveCount(1);
});

test('downloads a reminder that links to the review', async ({ page }) => {
  await page.goto('plan');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Descargar recordatorio' }).click();
  const stream = await (await download).createReadStream();
  const calendar = (await stream.toArray()).join('');
  expect(calendar).toContain('BEGIN:VCALENDAR');
  expect(calendar.replaceAll('\r\n ', '')).toContain('/mi-academia/repaso');
});

test('skips a lesson of the diagnosis without creating cards', async ({ page }) => {
  await page.goto('m/curso-0-java/diagnostico');
  const left = page.getByText(/^Quedan \d+ lecciones$/);
  const before = await left.textContent();
  await page.getByRole('button', { name: 'No lo sé, pasar' }).click();
  await expect(left).not.toHaveText(before!);
  await page.goto('repaso');
  await expect(page.getByText('No tienes preguntas pendientes')).toBeVisible();
});
