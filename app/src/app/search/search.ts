import { SearchEntry } from '../content/content.model';

export interface SearchResult {
  entry: SearchEntry;
  /** Piece of the text around the first match, split so that the match can be marked. */
  snippet: { before: string; match: string; after: string };
}

const MAX_RESULTS = 20;
const CONTEXT = 70;

/** Without case or accents, and with the same length as the text, so positions match. */
export const fold = (text: string) =>
  [...text].map((char) => char.normalize('NFD')[0].toLowerCase().padEnd(char.length).slice(0, char.length)).join('');

export interface SearchIndex {
  entries: readonly SearchEntry[];
  folded: { title: string; text: string }[];
}

export const toIndex = (entries: readonly SearchEntry[]): SearchIndex => ({
  entries,
  folded: entries.map(({ title, text }) => ({ title: fold(title), text: fold(text) })),
});

/** Long words match without their ending: «idempotencia» also finds «idempotente», and «reintentar», «reintento». */
const stem = (word: string) => (word.length >= 7 ? word.slice(0, Math.max(5, Math.ceil(word.length * 0.6))) : word);

/** Pages with every word, those that have them in the title first. */
export function search({ entries, folded }: SearchIndex, query: string): SearchResult[] {
  const typed = fold(query).split(/\s+/).filter((word) => word.length > 1);
  const words = typed.map(stem);
  if (words.length === 0) return [];
  return entries
    .map((entry, i) => {
      const { title, text } = folded[i];
      if (!words.every((word) => title.includes(word) || text.includes(word))) return undefined;
      const inTitle = words.filter((word) => title.includes(word)).length;
      const times = typed.reduce((sum, word) => sum + text.split(word).length - 1, 0);
      return { entry, inTitle, times, snippet: snippetOf(entry.text, text, words) };
    })
    .filter((result) => result !== undefined)
    .sort((a, b) => b.inTitle - a.inTitle || b.times - a.times)
    .slice(0, MAX_RESULTS);
}

function snippetOf(text: string, folded: string, words: string[]): SearchResult['snippet'] {
  const word = words.find((w) => folded.includes(w));
  if (!word) return { before: `${text.slice(0, CONTEXT * 2)}…`, match: '', after: '' };
  const at = folded.indexOf(word);
  const start = at <= CONTEXT ? 0 : text.indexOf(' ', at - CONTEXT) + 1;
  // Up to the end of the word, which may be longer than what was looked for.
  const end = at + word.length + folded.slice(at + word.length).search(/[^\p{L}\p{N}]|$/u);
  return {
    before: (start > 0 ? '…' : '') + text.slice(Math.min(start, at), at),
    match: text.slice(at, end),
    after: text.slice(end, end + CONTEXT) + (end + CONTEXT < text.length ? '…' : ''),
  };
}
