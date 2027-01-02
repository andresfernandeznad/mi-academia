import { fromReadme, readmeAddress } from './readme';

describe('readmeAddress', () => {
  it('asks for the README of the repository, branch and folder of the link', () => {
    const api = 'https://api.github.com/repos/ada/helpdesk-ia/readme';
    expect(readmeAddress('https://github.com/ada/helpdesk-ia')).toBe(api);
    expect(readmeAddress('https://github.com/ada/helpdesk-ia/tree/curso-0')).toBe(`${api}?ref=curso-0`);
    expect(readmeAddress('https://github.com/ada/helpdesk-ia/tree/reto-1/retos/cita')).toBe(`${api}/retos/cita?ref=reto-1`);
  });

  it('only GitHub', () => {
    expect(readmeAddress('https://example.com/ada/x')).toBeUndefined();
    expect(readmeAddress('https://github.com.evil.com/ada/x')).toBeUndefined();
    expect(readmeAddress('nada')).toBeUndefined();
  });
});

describe('fromReadme', () => {
  it('takes the problem and the decisions from their headings', () => {
    const readme = '# API\n\nIntro.\n\n## El problema\n\nDos **personas** editan.\n\n```sh\ncurl x\n```\n\n## Decisiones técnicas\n\n- Uso [ETag](https://a.b).\n- Sin `lock`.\n\n### Detalle\n\nMás.\n\n## Otro\n\nNo.';
    expect(fromReadme(readme)).toEqual({ problem: 'Dos personas editan.', decision: 'Uso ETag.\nSin lock.\nDetalle\nMás.' });
  });

  it('uses the first paragraph when nothing says which is the problem', () => {
    expect(fromReadme('# CLI\n\n![demo](x.png)\n\nImporta tickets\nde un CSV.\n\nMás.')).toEqual({ problem: 'Importa tickets de un CSV.', decision: '' });
  });
});
