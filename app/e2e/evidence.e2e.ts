import { expect, test } from '@playwright/test';
import { isolate } from './app.ts';

test('delivers a project without tests, and its challenge opens a month later', async ({ page, context }) => {
  await isolate(context);
  await page.clock.setFixedTime(new Date('2027-03-01T10:00:00'));
  await page.goto('m/desarrollar-con-agentes/proyecto');
  const boxes = page.locator('.goals input[type="checkbox"]');
  await expect(boxes.first()).toBeVisible();
  for (const box of await boxes.all()) await box.check();
  await page.getByLabel('Enlace público').fill('https://github.com/ana/helpdesk-ia');
  await page.getByRole('button', { name: 'Entregar' }).click();
  await expect(page.getByText('Entregado el 1/3/2027')).toBeVisible();

  await page.goto('competencias');
  await expect(page.getByRole('link', { name: 'Entregado, valorado por ti' }).first()).toBeVisible();
  await page.goto('m/desarrollar-con-agentes');
  await expect(page.getByText('Se abre el 31/3/2027')).toBeVisible();

  await page.clock.setFixedTime(new Date('2027-03-31T10:00:00'));
  await page.goto('m/desarrollar-con-agentes');
  await page.locator('.challenge a').click();
  await page.getByLabel('Enlace público').fill('https://github.com/ana/helpdesk-ia/tree/reto-0-2');
  await page.getByRole('button', { name: 'Cerrar con objetivos sin cumplir' }).click();
  await expect(page.getByText('queda por reforzar')).toBeVisible();
});

test('copies a prompt for the own assistant', async ({ page, context }) => {
  await isolate(context);
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('m/curso-0-java/java-hoy');
  await page.getByRole('button', { name: 'Preguntar a tu IA' }).click();
  await expect(page.getByText('Copiado.')).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('Actúa como tutor');
});
