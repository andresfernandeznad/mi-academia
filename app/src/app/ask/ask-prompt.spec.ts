import { askPrompt, toText } from './ask-prompt';

describe('askPrompt', () => {
  it('asks to guide without the solution, before the text of the exercise', () => {
    const prompt = askPrompt({ kind: 'exercise', title: 'CLI', url: 'https://x/m/a/proyecto', html: '<p>Haz una CLI.</p>' });
    expect(prompt).toContain('«CLI»');
    expect(prompt.indexOf('no escribas código')).toBeGreaterThan(0);
    expect(prompt.indexOf('no escribas código')).toBeLessThan(prompt.indexOf('Haz una CLI.'));
  });

  it('keeps headings, lists, code and links as text', () => {
    expect(toText('<h2>Uno</h2>\n<ul>\n<li><a href="https://a.b">doc</a></li>\n</ul>\n<pre><code>a &lt; b\nc</code></pre>')).toBe(
      '## Uno\n\n- doc (https://a.b)\n\na < b\nc',
    );
  });
});
