import { type Page, expect, test } from '@playwright/test';
import { LESSON, answerLesson, isolate, javaModule } from './app.ts';

interface Row {
  user_id: string;
  question_id?: string;
  day?: string;
}

const users = { ana: { id: '00000000-0000-0000-0000-00000000000a', github: '1' }, luis: { id: '00000000-0000-0000-0000-00000000000b', github: '2' } };

/** Leaves in the browser the session that the GitHub login would have left. */
async function signIn(page: Page, login: keyof typeof users): Promise<void> {
  const { id, github } = users[login];
  const session = {
    access_token: `token-${id}`,
    refresh_token: 'refresh',
    token_type: 'bearer',
    expires_in: 36_000,
    expires_at: Math.floor(Date.now() / 1000) + 36_000,
    user: {
      id,
      aud: 'authenticated',
      app_metadata: {},
      user_metadata: { user_name: login },
      identities: [{ provider: 'github', identity_data: { provider_id: github } }],
      created_at: '2027-01-01T00:00:00Z',
    },
  };
  await page.evaluate((value) => localStorage.setItem('sb-kxddngticjrdjtqwzvkt-auth-token', value), JSON.stringify(session));
  await page.goto('cuenta');
  await expect(page.getByText(`@${login}`)).toBeVisible();
  await expect(page.getByText(/Sincronizado a las/)).toBeVisible();
}

/** Leaving reloads the app; this text only shows once nobody is active. */
async function signOut(page: Page): Promise<void> {
  const reloaded = page.waitForEvent('load');
  await page.getByRole('button', { name: 'Salir' }).click();
  await reloaded;
  await expect(page.getByText('Sin cuenta, todo funciona igual')).toBeVisible();
}

test('two accounts on one browser never see or upload the progress of the other', async ({ page, context }) => {
  await isolate(context);
  const rows: Record<string, Row[]> = { review_cards: [], study_days: [] };
  // Later routes win: a database with the same rule as the real one, each token only reaches its rows.
  await context.route(/supabase\.co\/rest\/v1\//, async (route) => {
    const request = route.request();
    const headers = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
    if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
    const table = new URL(request.url()).pathname.split('/').at(-1)!;
    const user = (await request.headerValue('authorization'))?.replace('Bearer token-', '');
    if (request.method() === 'GET') return route.fulfill({ headers, json: rows[table].filter((row) => row.user_id === user) });
    const sent = request.postDataJSON() as Row[];
    if (sent.some((row) => row.user_id !== user)) return route.fulfill({ status: 403, headers, json: { message: 'RLS' } });
    rows[table].push(...sent);
    return route.fulfill({ status: 201, headers, body: '' });
  });
  await context.route(/supabase\.co\/auth\/v1\/logout/, (route) =>
    route.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' } }),
  );

  await page.goto('.');
  await signIn(page, 'ana');
  await page.goto(LESSON);
  const total = await answerLesson(page);
  await expect.poll(() => new Set(rows['review_cards'].map((row) => row.question_id)).size).toBe(total);

  await page.goto('cuenta');
  await signOut(page);

  await signIn(page, 'luis');
  await page.goto('.');
  await expect(javaModule(page)).toContainText('0 de');
  expect(rows['review_cards'].every((row) => row.user_id === users.ana.id)).toBe(true);

  await page.goto('cuenta');
  await signOut(page);
  await signIn(page, 'ana');
  await page.goto('.');
  await expect(javaModule(page)).toContainText('1 de');
});
