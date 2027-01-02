import type { Lesson, ModuleSummary, ProjectBrief, SearchEntry } from '../../src/app/content/content.model.ts';

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" };

/** Readable text of compiled HTML, in one line. */
export const toPlainText = (html: string): string =>
  html
    // A space between blocks, or the last word of one would join the first of the next.
    .replace(/<\/?(?:p|h\d|li|ul|ol|pre|table|tr|td|th|blockquote|br)[^>]*>/g, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/&(amp|lt|gt|quot|#39);/g, (_, name: string) => ENTITIES[name])
    .replace(/\s+/g, ' ')
    .trim();

/** Every lesson and exercise guide, for the search that runs in the browser. Challenges stay out: they are not to be seen early. */
export function compileSearch(modules: readonly ModuleSummary[], lessons: readonly Lesson[], briefs: readonly ProjectBrief[]): SearchEntry[] {
  return modules.flatMap((module) => [
    ...lessons
      .filter((lesson) => lesson.moduleId === module.id)
      .map(({ id, title, html }) => ({ path: `m/${module.id}/${id}`, title, module: module.title, text: toPlainText(html) })),
    ...briefs
      .filter((brief) => brief.moduleId === module.id && brief.kind === 'proyecto')
      .map(({ title, html, objectives, htmlAfter }) => ({
        path: `m/${module.id}/proyecto`,
        title,
        module: module.title,
        text: toPlainText([html, ...objectives.map((o) => `<p>${o.title}. ${o.html}</p>`), htmlAfter].join(' ')),
      })),
  ]);
}
