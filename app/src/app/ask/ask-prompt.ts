export interface AskContext {
  kind: 'lesson' | 'exercise';
  title: string;
  /** Page of the app. */
  url: string;
  /** Compiled HTML of the page. */
  html: string;
}

/** Prompt for the assistant that the learner already uses. The rules go first: a long text must not push them out. */
export function askPrompt({ kind, title, url, html }: AskContext): string {
  const rules =
    kind === 'lesson'
      ? [
          'Antes de explicar, pregúntame qué entiendo y qué no.',
          'Explica con un ejemplo distinto del de la lección, y después hazme una pregunta para comprobar que lo he entendido.',
        ]
      : [
          'Pregúntame en qué objetivo estoy y qué he probado.',
          'En los objetivos «A mano», no escribas código ni la solución, aunque te lo pida: da una pista cada vez, de menos a más concreta.',
          'En los objetivos «Con un agente», ayúdame a precisar el encargo y a revisar el resultado.',
        ];
  return [
    `Estoy aprendiendo desarrollo full stack con ${kind === 'lesson' ? 'la lección' : 'el ejercicio'} «${title}» de Mi Academia (${url}). Actúa como tutor, en español.`,
    ['Reglas:', ...rules, 'Si no estás seguro de algo, dilo y enlaza la documentación oficial.'].join('\n- '),
    `Texto ${kind === 'lesson' ? 'de la lección' : 'del ejercicio'}:\n\n${toText(html)}`,
    'Empieza con tu primera pregunta.',
  ].join('\n\n');
}

/** Plain text that keeps blocks apart, lists and the address of each link. */
export function toText(html: string): string {
  const { body } = new DOMParser().parseFromString(html, 'text/html');
  for (const link of body.querySelectorAll('a[href]')) link.append(` (${link.getAttribute('href')})`);
  for (const item of body.querySelectorAll('li')) item.prepend('- ');
  for (const heading of body.querySelectorAll('h2, h3')) heading.prepend('\n## ');
  for (const cell of body.querySelectorAll('td, th')) cell.append(' |');
  return body.textContent!.replace(/\n{3,}/g, '\n\n').trim();
}
