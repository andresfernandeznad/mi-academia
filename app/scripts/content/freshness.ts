/** A lesson that nobody has looked at in this long is worth a review: what it teaches may have changed. */
export const MAX_AGE_DAYS = 180;

export interface LessonAge {
  file: string;
  /** "YYYY-MM-DD" of its last review or, without one, of the day it was written. */
  reviewed: string;
}

export interface Link {
  url: string;
  files: string[];
}

/** `unknown`: the site did not let a script look, or it was down. It does not mean that the page is gone. */
export type LinkState = 'ok' | 'broken' | 'unknown';

const daysBetween = (from: string, to: string) => (Date.parse(to) - Date.parse(from)) / 86_400_000;

export const staleLessons = (lessons: readonly LessonAge[], today: string): LessonAge[] =>
  lessons
    .filter(({ reviewed }) => daysBetween(reviewed, today) > MAX_AGE_DAYS)
    .sort((a, b) => a.reviewed.localeCompare(b.reviewed));

/** Links of each file, once each, without the fragment. Those of the app itself are left out: the build knows its pages. */
export function linksOf(files: readonly { file: string; text: string }[], ownUrl: string): Link[] {
  const links = new Map<string, Set<string>>();
  for (const { file, text } of files) {
    // One level of parentheses, as in the anchors of Javadoc; the code between backticks holds examples.
    for (const [match] of text.replace(/```[\s\S]*?```|`[^`\n]*`/g, '').matchAll(/https:\/\/(?:[^\s()<>"'\]|]|\([^\s()]*\))+/g)) {
      const url = match.replace(/#.*$/, '').replace(/[.,;:]+$/, '');
      if (url.startsWith(ownUrl)) continue;
      links.set(url, (links.get(url) ?? new Set()).add(file));
    }
  }
  return [...links].map(([url, owners]) => ({ url, files: [...owners] }));
}

export const stateOf = (status: number | 'no-host' | 'failed'): LinkState => {
  if (status === 404 || status === 410 || status === 'no-host') return 'broken';
  return typeof status === 'number' && status < 400 ? 'ok' : 'unknown';
};

/** Markdown for the monthly issue, or undefined when there is nothing to do. Links that could not be checked do not open it alone. */
export function report(broken: readonly Link[], unknown: readonly Link[], stale: readonly LessonAge[]): string | undefined {
  if (broken.length + stale.length === 0) return undefined;
  const list = (title: string, lines: string[]) => (lines.length > 0 ? `## ${title}\n\n${lines.map((line) => `- [ ] ${line}`).join('\n')}` : '');
  const toLine = ({ url, files }: Link) => `${url} — ${files.map((file) => `\`${file}\``).join(', ')}`;
  return [
    'Comprobación mensual del contenido. Cómo se corrige: `docs/CONTENIDO.md`, «Mantener el contenido al día».',
    list('Enlaces rotos', broken.map(toLine)),
    list(`Lecciones sin revisar en ${MAX_AGE_DAYS} días`, stale.map(({ file, reviewed }) => `\`${file}\` — ${reviewed}`)),
    list('Enlaces que no se han podido comprobar', unknown.map(toLine)),
  ]
    .filter(Boolean)
    .join('\n\n');
}
