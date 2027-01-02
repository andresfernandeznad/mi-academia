import { type BrowserContext, type Page, expect } from '@playwright/test';

export const LESSON = 'm/curso-0-java/java-hoy';

/** No test may reach GitHub or the real database. */
export async function isolate(context: BrowserContext): Promise<void> {
  await context.route(/^https:\/\//, (route) =>
    route.request().url().startsWith('https://api.github.com/')
      ? route.fulfill({ json: { total_count: 0, workflow_runs: [] } })
      : route.abort(),
  );
}

/** Answers every question of the open lesson, whatever its type, without minding if it is right. */
export async function answerLesson(page: Page): Promise<number> {
  const cards = page.locator('app-question-card');
  await expect(cards.first()).toBeVisible();
  const total = await cards.count();
  for (let i = 0; i < total; i++) {
    const card = cards.nth(i);
    if (await card.locator('app-open-answer-card').count()) {
      await card.getByRole('button', { name: 'No lo sé' }).click();
      await card.getByRole('button', { name: 'Terminar' }).click();
    } else if (await card.locator('app-change-review-card').count()) {
      await card.getByRole('button', { name: 'Aprobar' }).click();
    } else {
      await card.getByRole('button').first().click();
    }
    await expect(card.locator('.feedback').first()).not.toBeEmpty();
  }
  return total;
}

export const javaModule = (page: Page) => page.locator('a.row', { hasText: 'Java esencial' });
