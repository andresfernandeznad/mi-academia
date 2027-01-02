import { Interview } from '../content/content.model';
import { interviewPrompt } from './interview-prompt';

const interview: Interview = {
  path: 'full-stack',
  title: 'Full stack',
  summary: '.',
  rounds: [
    { title: 'Tu proyecto', minutes: 10, ask: 'Pídeme que lo explique.', criteria: [{ text: 'Expliqué el problema.', module: { id: 'a', title: 'A', available: true } }] },
    { title: 'Fallos', minutes: 15, ask: 'Describe un fallo.', criteria: [{ text: 'Seguí la petición.', module: { id: 'b', title: 'B', available: false } }] },
  ],
};

describe('interviewPrompt', () => {
  it('gives the script, the criteria and the project, and asks to start', () => {
    const prompt = interviewPrompt({ interview, title: 'API de avisos', html: '<p>Resuelve X.</p>', objectives: ['Crear'], url: 'https://github.com/ada/x', notes: 'Decisión: ETag' });
    for (const text of ['Full stack', '1. Tu proyecto (10 min)', '2. Fallos (15 min)', 'Seguí la petición.', 'Resuelve X.', '- Crear', 'https://github.com/ada/x', 'Decisión: ETag']) {
      expect(prompt).toContain(text);
    }
    expect(prompt.indexOf('Una pregunta cada vez')).toBeLessThan(prompt.indexOf('Resuelve X.'));
    expect(prompt.trim()).toMatch(/primera pregunta\.$/);
  });

  it('works without repository or notes', () => {
    const prompt = interviewPrompt({ interview, title: 'X', html: '', objectives: [] });
    expect(prompt).not.toContain('undefined');
  });
});
