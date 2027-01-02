/** Address of the README of a GitHub link: a repository, a branch or a folder. Undefined if it is not one. */
export function readmeAddress(link: string): string | undefined {
  const match = /^https:\/\/github\.com\/([\w.-]+)\/([\w.-]+)(?:\/tree\/([^/?#]+)(?:\/([^?#]+?))?)?\/?$/.exec(link.trim());
  if (!match) return undefined;
  const [, owner, repo, branch, folder] = match;
  return `https://api.github.com/repos/${owner}/${repo}/readme${folder ? `/${folder}` : ''}${branch ? `?ref=${branch}` : ''}`;
}

const PROBLEM = /problema|para qu[eé]|qu[eé] (es|hace|resuelve)/i;
const DECISION = /decisi[oó]n|alternativa/i;

/** What the learner already wrote, as a first draft to correct. Headings tell which part is which. */
export function fromReadme(markdown: string): { problem: string; decision: string } {
  const clean = markdown.replace(/\r\n/g, '\n').replace(/^(```|~~~)[\s\S]*?^\1.*$/gm, '');
  const sections = clean.split(/^(?=##? )/m).map((part) => {
    const [, title = '', body = ''] = /^##? (.+)\n?([\s\S]*)$/.exec(part) ?? ['', '', part];
    return { title, body };
  });
  const bodyOf = (pattern: RegExp) => toPlain(sections.find(({ title }) => pattern.test(title))?.body ?? '');
  const firstParagraph = () => {
    const paragraphs = sections.flatMap(({ body }) => body.split(/\n{2,}/)).map(toPlain);
    return paragraphs.find((text) => text !== '')?.replace(/\n/g, ' ') ?? '';
  };
  return { problem: bodyOf(PROBLEM) || firstParagraph(), decision: bodyOf(DECISION) };
}

const toPlain = (markdown: string) =>
  markdown
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^(#{1,6}|[-*+]|\d+\.|>) +/gm, '')
    .replace(/\*\*|__|`/g, '')
    .replace(/\n{2,}/g, '\n')
    .trim();
