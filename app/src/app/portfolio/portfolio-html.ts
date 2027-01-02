export interface PortfolioProject {
  title: string;
  problem: string;
  decision: string;
  /** What was written by hand and what with an agent. */
  authorship: string;
  url: string;
  /** What backs it up, in words that do not promise more than there is. */
  proof?: { text: string; url?: string };
}

export interface PortfolioPage {
  name: string;
  headline: string;
  /** GitHub user, without the address. */
  github: string;
  projects: PortfolioProject[];
}

const escape = (text: string) =>
  text.trim().replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const STYLE = `
:root{color-scheme:light dark;--bg:#f5f5f5;--ink:#161616;--muted:#5c5c5c;--line:#cfcfcf;--accent:#a84300}
@media(prefers-color-scheme:dark){:root{--bg:#141414;--ink:#e4e4e4;--muted:#a3a3a3;--line:#333;--accent:#ff9a57}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font:1rem/1.6 system-ui,sans-serif}
header,main,footer{max-width:44rem;margin:0 auto;padding:0 20px}
header{padding-top:clamp(40px,10vw,96px)}
h1{margin:0;font-size:clamp(2rem,8vw,3.25rem);line-height:1.1;letter-spacing:-.02em;overflow-wrap:anywhere}
header p{margin:12px 0 0;font-size:1.125rem;color:var(--muted)}
article{margin-top:56px;padding-top:24px;border-top:1px solid var(--line)}
h2{margin:0 0 12px;font-size:1.5rem;line-height:1.25}
h3{margin:24px 0 4px;font-size:1rem}
p{margin:0 0 12px;overflow-wrap:anywhere}
.text{white-space:pre-line}
a{color:var(--accent);text-underline-offset:3px}
a:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.links{display:flex;flex-wrap:wrap;gap:4px 24px;margin-top:20px}
.proof{color:var(--muted);font-size:.9375rem}
footer{padding-block:56px 40px;color:var(--muted);font-size:.875rem}
`;

/** One file with everything inside, so that publishing it is uploading it. It loads nothing and runs no code. */
export function portfolioHtml({ name, headline, github, projects }: PortfolioPage): string {
  const block = (title: string, text: string) => (text.trim() ? `<h3>${title}</h3>\n<p class="text">${escape(text)}</p>\n` : '');
  const proofOf = (proof: PortfolioProject['proof']) =>
    !proof ? '' : `<p class="proof">${proof.url ? `<a href="${escape(proof.url)}">${escape(proof.text)}</a>` : escape(proof.text)}</p>\n`;
  const articles = projects.map(
    (project) => `<article>
<h2>${escape(project.title)}</h2>
${project.problem.trim() ? `<p class="text">${escape(project.problem)}</p>\n` : ''}${block('Decisiones', project.decision)}${block('Quién lo escribió', project.authorship)}${project.url ? `<p class="links"><a href="${escape(project.url)}">Ver el código</a></p>\n` : ''}${proofOf(project.proof)}</article>`,
  );
  const profile = github.trim() && `<p><a href="https://github.com/${encodeURIComponent(github.trim())}">github.com/${escape(github)}</a></p>\n`;
  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(name)} · Portfolio</title>
<meta name="description" content="${escape(headline)}">
<style>${STYLE}</style>
</head>
<body>
<header>
<h1>${escape(name)}</h1>
${headline.trim() ? `<p>${escape(headline)}</p>\n` : ''}${profile}</header>
<main>
${articles.join('\n')}
</main>
<footer>Los casos son ejercicios con datos inventados.</footer>
</body>
</html>
`;
}
