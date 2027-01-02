import { marked } from 'marked';
import type { Guide } from '../../src/app/content/content.model.ts';

interface GuideEntry extends Omit<Guide, 'html'> {
  file: string;
  /** Titles of the sections to show; the whole document without it. */
  sections?: string[];
}

const DOCS_URL = 'https://github.com/andresfernandeznad/mi-academia/blob/main/docs';

/** Documents of the repository that are also read in the app. There is no second copy to maintain. */
export const GUIDES: GuideEntry[] = [
  {
    id: 'como-estudiar',
    title: 'Cómo estudiar',
    summary: 'El ciclo de cada módulo, tu ritmo y cómo preparar el ordenador',
    file: 'docs/COMO-ESTUDIAR.md',
  },
  {
    id: 'temario',
    title: 'El temario',
    summary: 'Qué se aprende en cada módulo y qué añade al proyecto',
    file: 'docs/DISENO.md',
    sections: ['Objetivo y perfil destino', 'Temario del roadmap 1'],
  },
  {
    id: 'sector',
    title: 'Qué pide el sector',
    summary: 'Los datos que justifican el temario y las tres salidas',
    file: 'docs/SECTOR.md',
  },
  {
    id: 'metodo',
    title: 'El método',
    summary: 'En qué estudios se apoya y qué no está demostrado',
    file: 'docs/PLAN.md',
    sections: ['El método que la app tiene que apoyar'],
  },
];

export function compileGuide(entry: GuideEntry, source: string): { guide?: Guide; errors: string[] } {
  const { file, sections, ...guide } = entry;
  const [intro, ...parts] = source
    .replace(/\r\n/g, '\n')
    .replace(/^# .+\n/, '')
    .split(/^(?=## )/m);
  const titleOf = (part: string) => part.slice(3, part.indexOf('\n')).trim();
  const missing = (sections ?? []).filter((title) => !parts.some((part) => titleOf(part) === title));
  if (missing.length > 0) return { errors: missing.map((title) => `${file}: no section "## ${title}"`) };

  const chosen = sections ? sections.map((title) => parts.find((part) => titleOf(part) === title)!) : [intro, ...parts];
  const markdown = chosen
    .join('\n')
    .replace(/\]\(([\w-]+\.md)(#[^)]*)?\)/g, (_, name: string, anchor = '') => {
      const inApp = GUIDES.find((other) => other.file === `docs/${name}` && !other.sections);
      // Relative to <base href>, like every other URL of the app.
      return inApp ? `](guia/${inApp.id})` : `](${DOCS_URL}/${name}${anchor})`;
    })
    // The app has no anchors inside a page: the text stays and the link goes.
    .replace(/\[([^\]]+)\]\(#[^)]*\)/g, '$1');
  return { guide: { ...guide, html: marked.parse(markdown.trim(), { async: false }) }, errors: [] };
}
