// Looks for broken links and lessons without a recent review, and prints a Markdown report (nothing if all is fine).
// Runs every month in .github/workflows/check-content.yml. By hand: npm run check:content
import { execFileSync } from 'node:child_process';
import { globSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { type Link, type LinkState, linksOf, report, staleLessons, stateOf } from './content/freshness.ts';
import { parseLesson } from './content/validators.ts';

const repoDir = resolve(import.meta.dirname, '../..');
const read = (file: string) => readFileSync(join(repoDir, file), 'utf8');
const list = (pattern: string) => globSync(pattern, { cwd: repoDir }).map((file) => file.replaceAll('\\', '/')).sort();

const lessons = list('content/*/lessons/*.md');
const ages = lessons.map((file) => {
  const source = read(file);
  const { lesson } = parseLesson(file.slice(file.lastIndexOf('/') + 1, -3), source);
  // The day it was written, not the last change: fixing a typo is not a review.
  const written = () =>
    execFileSync('git', ['log', '--follow', '--diff-filter=A', '--format=%as', '--', file], { cwd: repoDir, encoding: 'utf8' }).trim().split('\n').at(-1);
  return { file, reviewed: lesson?.reviewed ?? (written() || new Date().toISOString().slice(0, 10)) };
});

async function check(url: string): Promise<LinkState> {
  for (let attempt = 1; ; attempt++) {
    let state: LinkState;
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(20_000), headers: { 'user-agent': 'Mozilla/5.0 (link checker)' } });
      await response.body?.cancel();
      state = stateOf(response.status);
    } catch (error) {
      const code = ((error as Error).cause as { code?: string } | undefined)?.code;
      state = stateOf(code === 'ENOTFOUND' ? 'no-host' : 'failed');
    }
    if (state === 'ok' || attempt === 2) return state;
  }
}

const files = [...lessons, ...list('proyectos/**/*.md'), ...list('docs/*.md')].map((file) => ({ file, text: read(file) }));
const links = linksOf(files, 'https://andresfernandeznad.github.io/');
const byState: Record<LinkState, Link[]> = { ok: [], broken: [], unknown: [] };
const queue = [...links];
await Promise.all(
  Array.from({ length: 8 }, async () => {
    for (let link = queue.shift(); link; link = queue.shift()) byState[await check(link.url)].push(link);
  }),
);

console.error(`${links.length} links: ${byState.ok.length} ok, ${byState.broken.length} broken, ${byState.unknown.length} not checked. ${ages.length} lessons.`);
const text = report(byState.broken, byState.unknown, staleLessons(ages, new Date().toISOString().slice(0, 10)));
if (text) console.log(text);
