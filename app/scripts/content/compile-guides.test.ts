import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { compileGuide } from './compile-guides.ts';

const source = `# Título del documento

Entrada.

## Uno

Mira [el plan](PLAN.md), [una parte](PLAN.md#hitos), [aquí](#uno) y [Maven](https://maven.apache.org/).

## Dos

Texto dos.
`;

describe('compileGuide', () => {
  it('renders a whole document without its title', () => {
    const { guide, errors } = compileGuide({ id: 'g', title: 'Guía', summary: 'S', file: 'docs/G.md' }, source);
    assert.deepEqual(errors, []);
    assert.equal(guide?.title, 'Guía');
    assert.match(guide!.html, /^<p>Entrada\.<\/p>[\s\S]*<h2>Uno<\/h2>[\s\S]*<h2>Dos<\/h2>/);
  });

  it('points the links between documents to GitHub, where they live, and drops the ones inside the page', () => {
    const { guide } = compileGuide({ id: 'g', title: 'Guía', summary: 'S', file: 'docs/G.md' }, source);
    const docs = 'https://github.com/andresfernandeznad/mi-academia/blob/main/docs';
    assert.match(guide!.html, new RegExp(`href="${docs}/PLAN.md"`));
    assert.match(guide!.html, new RegExp(`href="${docs}/PLAN.md#hitos"`));
    assert.match(guide!.html, /, aquí y <a href="https:\/\/maven/);
  });

  it('keeps in the app the links to a document that is whole in it', () => {
    const { guide } = compileGuide({ id: 'g', title: 'G', summary: 'S', file: 'docs/G.md' }, '# T\n\n[S](SECTOR.md#datos)');
    assert.match(guide!.html, /href="guia\/sector"/);
  });

  it('takes only the chosen sections, and fails if one disappears', () => {
    const entry = { id: 'g', title: 'Guía', summary: 'S', file: 'docs/G.md', sections: ['Dos'] };
    assert.equal(compileGuide(entry, source).guide?.html.trim(), '<h2>Dos</h2>\n<p>Texto dos.</p>');
    assert.deepEqual(compileGuide({ ...entry, sections: ['Tres'] }, source).errors, ['docs/G.md: no section "## Tres"']);
  });
});
