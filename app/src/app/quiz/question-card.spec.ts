import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Question } from '../content/content.model';
import { QuestionAnswer, QuestionCard } from './question-card';

const quiz: Question = {
  id: 'java-hoy-1',
  type: 'quiz',
  prompt: '¿Qué es JShell?',
  options: ['Un REPL', 'Un IDE', 'Un servidor'],
  answer: 0,
  explanation: 'Es el REPL del JDK.',
};
const bug: Question = {
  id: 'java-hoy-2',
  type: 'find-the-bug',
  prompt: '¿Qué línea falla?',
  code: 'mi-cli/\n  pom.xml\n  src/main/test/AppTest.java',
  answer: 3,
  explanation: 'Los tests van en src/test/java.',
};
const decision: Question = {
  id: 'java-hoy-3',
  type: 'design-decision',
  prompt: '¿Qué usas?',
  options: ['JShell', 'Maven'],
  answer: 0,
  explanation: 'Para explorar, JShell.',
};

describe('QuestionCard', () => {
  let fixture: ComponentFixture<QuestionCard>;
  let answers: QuestionAnswer[];

  const render = async (question: Question) => {
    fixture = TestBed.createComponent(QuestionCard);
    fixture.componentRef.setInput('question', question);
    answers = [];
    fixture.componentInstance.answered.subscribe((a) => answers.push(a));
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  };

  const button = (el: HTMLElement, label: string) =>
    Array.from(el.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === label || b.getAttribute('aria-label') === label,
    )!;

  const choose = async (el: HTMLElement, label: string) => {
    button(el, label).click();
    await fixture.whenStable();
  };

  it('shows the prompt and every option', async () => {
    const el = await render(quiz);

    expect(el.textContent).toContain('¿Qué es JShell?');
    expect(
      Array.from(el.querySelectorAll('button'))
        .map((b) => b.textContent?.trim())
        .sort(),
    ).toEqual(['Un IDE', 'Un REPL', 'Un servidor']);
  });

  it('confirms a correct answer and explains it', async () => {
    const el = await render(quiz);

    await choose(el, 'Un REPL');

    expect(el.querySelector('[role=status]')?.textContent).toContain('Correcto');
    expect(el.textContent).toContain('Es el REPL del JDK.');
    expect(answers).toEqual([{ questionId: 'java-hoy-1', grade: 'correct', full: true }]);
  });

  it('marks a wrong answer, highlights the right one and locks the options', async () => {
    const el = await render(quiz);

    await choose(el, 'Un IDE');

    expect(el.querySelector('[role=status]')?.textContent).toContain('Incorrecto');
    expect(button(el, 'Un REPL').classList).toContain('is-answer');
    expect(button(el, 'Un IDE').classList).toContain('is-wrong');
    expect(Array.from(el.querySelectorAll('button')).every((b) => b.disabled)).toBe(true);
    expect(answers).toEqual([{ questionId: 'java-hoy-1', grade: 'incorrect', full: false }]);
  });

  it('lets the learner pick a code line in find-the-bug', async () => {
    const el = await render(bug);

    expect(el.querySelectorAll('button').length).toBe(3);
    await choose(el, 'Línea 3');

    expect(el.querySelector('[role=status]')?.textContent).toContain('Correcto');
    expect(answers).toEqual([{ questionId: 'java-hoy-2', grade: 'correct', full: true }]);
  });

  it('reveals the recommended option of a design decision without grading it', async () => {
    const el = await render(decision);

    await choose(el, 'Maven');

    const status = el.querySelector('[role=status]')?.textContent ?? '';
    expect(status).toContain('Respuesta recomendada');
    expect(status).not.toContain('Incorrecto');
    expect(button(el, 'JShell').classList).toContain('is-answer');
    expect(el.textContent).toContain('Para explorar, JShell.');
    expect(answers).toEqual([{ questionId: 'java-hoy-3', grade: 'self-assessed', full: false }]);
  });

  const open: Question = {
    id: 'o-1',
    type: 'open-answer',
    prompt: '¿Por qué un record?',
    answer: 'Porque es inmutable.',
    criteria: ['Dice que es inmutable', 'Da un ejemplo'],
    explanation: 'Se suele olvidar la copia de listas.',
  };
  const change: Question = {
    id: 'c-1',
    type: 'review-change',
    prompt: 'Revisa',
    code: '+uno\n+dos\n tres',
    issues: [{ lines: [2], explanation: 'Dos falla.' }],
    explanation: 'Resumen.',
  };

  it('hides the model answer until the learner writes theirs, and then asks for the criteria', async () => {
    const el = await render(open);
    expect(button(el, 'Comparar con la respuesta modelo').disabled).toBe(true);

    const area = el.querySelector('textarea')!;
    area.value = 'No cambia';
    area.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(el.textContent).not.toContain('Porque es inmutable.');
    await choose(el, 'Comparar con la respuesta modelo');
    expect(el.textContent).toContain('Porque es inmutable.');
    expect(answers).toEqual([]);

    el.querySelector<HTMLInputElement>('input[type=checkbox]')!.click();
    await choose(el, 'Terminar');
    expect(el.textContent).toContain('1 de 2 criterios');
    expect(answers).toEqual([{ questionId: 'o-1', grade: 'self-assessed', full: false }]);
  });

  it('counts an open answer that meets no criterion as wrong', async () => {
    const el = await render(open);
    await choose(el, 'No lo sé');
    await choose(el, 'Terminar');
    expect(answers).toEqual([{ questionId: 'o-1', grade: 'incorrect', full: false }]);
  });

  it('tells found, missed and false alarms apart in a change', async () => {
    const el = await render(change);
    await choose(el, 'Línea 1: +uno');
    await choose(el, 'Terminar con 1 línea marcada');

    const text = el.querySelector('[role=status]')!.textContent!;
    expect(text).toContain('Encontrados: 0 de 1 · Falsas alarmas: 1');
    expect(text).toContain('Se te ha pasado, línea 2: Dos falla.');
    expect(answers).toEqual([{ questionId: 'c-1', grade: 'incorrect', full: false }]);
  });

  it('lets the learner change their mind before finishing the review', async () => {
    const el = await render(change);
    await choose(el, 'Línea 1: +uno');
    await choose(el, 'Línea 1: +uno');
    await choose(el, 'Línea 2: +dos');
    await choose(el, 'Terminar con 1 línea marcada');
    expect(answers).toEqual([{ questionId: 'c-1', grade: 'correct', full: true }]);
  });

  it('starts again with the next question of the same type', async () => {
    const el = await render(open);
    await choose(el, 'No lo sé');
    fixture.componentRef.setInput('question', { ...open, id: 'o-2' });
    await fixture.whenStable();
    expect(el.textContent).not.toContain('Porque es inmutable.');
  });
});
