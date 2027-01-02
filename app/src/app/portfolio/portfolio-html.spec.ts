import { PortfolioPage, portfolioHtml } from './portfolio-html';

const page: PortfolioPage = {
  name: 'Ada',
  headline: 'Desarrollo full stack',
  github: 'ada',
  projects: [
    {
      title: 'API de avisos',
      problem: 'Dos personas editan a la vez.',
      decision: 'Bloqueo optimista.\nDescarté bloquear la fila.',
      authorship: 'La concurrencia, a mano.',
      url: 'https://github.com/ada/helpdesk-ia',
      proof: { text: 'Pasa los tests', url: 'https://github.com/ada/helpdesk-ia/actions' },
    },
  ],
};

describe('portfolioHtml', () => {
  it('is a complete page that loads nothing from anywhere', () => {
    const html = portfolioHtml(page);
    expect(html).toMatch(/^<!doctype html>/);
    expect(html).toContain('<html lang="es">');
    expect(html).not.toMatch(/<script|<link|src=|@import|url\(/);
    const document = new DOMParser().parseFromString(html, 'text/html');
    expect(document.title).toBe('Ada · Portfolio');
    expect(document.querySelectorAll('article')).toHaveLength(1);
    expect(document.querySelector('article')!.textContent).toContain('Descarté bloquear la fila.');
  });

  it('leaves out what is empty', () => {
    const html = portfolioHtml({ ...page, github: '', projects: [{ ...page.projects[0], decision: ' ', authorship: '', proof: undefined }] });
    expect(html).not.toContain('Decisiones');
    expect(html).not.toContain('Quién lo escribió');
    expect(html).not.toContain('github.com/ada"');
  });

  it('never turns what the learner writes into markup', () => {
    const evil = '"><img src=x onerror=alert(1)>';
    const html = portfolioHtml({ ...page, name: evil, projects: [{ ...page.projects[0], problem: evil, title: evil }] });
    const document = new DOMParser().parseFromString(html, 'text/html');
    expect(document.querySelector('img')).toBeNull();
    expect(document.querySelector('h1')!.textContent).toBe(evil);
  });
});
