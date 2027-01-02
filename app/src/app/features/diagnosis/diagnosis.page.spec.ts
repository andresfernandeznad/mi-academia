import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';
import { indexFixture } from '../../content/content.fixtures';
import { ReviewQuestion } from '../../content/content.model';
import { CardState } from '../../review/leitner';
import { InMemoryReviewRepository, ReviewRepository } from '../../review/review.repository';
import { ReviewService } from '../../review/review.service';

const question = (lessonId: string, n: number, moduleId = 'curso-0-java'): ReviewQuestion => ({
  id: `${lessonId}-${n}`,
  moduleId,
  lessonId,
  lessonTitle: lessonId,
  type: 'quiz',
  prompt: `${lessonId} ${n}`,
  options: ['Bien', 'Mal'],
  answer: 0,
  explanation: 'Porque sí.',
});
const questions = [
  question('java-hoy', 1),
  question('java-hoy', 2),
  question('tipos', 1),
  question('tipos', 2),
  question('otra', 1, 'http-apis'),
];

describe('DiagnosisPage', () => {
  let harness: RouterTestingHarness;
  let page: HTMLElement;

  const open = async (cards: CardState[] = []) => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes, withComponentInputBinding()),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ReviewRepository, useValue: new InMemoryReviewRepository(cards) },
      ],
    });
    harness = await RouterTestingHarness.create('/m/curso-0-java/diagnostico');
    const http = TestBed.inject(HttpTestingController);
    http.expectOne('content/index.json').flush(indexFixture);
    http.expectOne('content/questions.json').flush(questions);
    await harness.fixture.whenStable();
    page = harness.routeNativeElement as HTMLElement;
  };
  const click = async (...labels: string[]) => {
    for (const label of labels) {
      Array.from(page.querySelectorAll('button')).find((b) => b.textContent?.trim() === label)!.click();
      await harness.fixture.whenStable();
    }
  };
  const prompt = () => page.querySelector('.prompt')?.textContent;
  const cards = () => TestBed.inject(ReviewService).allCards().map((card) => card.questionId);

  it('completes the lessons with every answer right', async () => {
    await open();
    await click('Bien');
    expect(page.textContent).toContain('Porque sí.');
    await click('Siguiente', 'Bien', 'Siguiente');
    expect(prompt()).toBe('tipos 1');
    await click('Bien', 'Siguiente', 'Bien', 'Siguiente');

    expect(page.querySelector('.result')?.textContent).toContain('2 de 2 lecciones');
    expect(cards().length).toBe(4);
  });

  it('leaves the lesson pending after a miss, without card, and goes on with the next one', async () => {
    await open();
    await click('Mal');
    expect(page.textContent).toContain('queda pendiente');
    await click('Siguiente');
    expect(prompt()).toBe('tipos 1');
    await click('No lo sé, pasar a otra lección');

    expect(cards()).toEqual([]);
    expect(page.querySelector('.result')?.textContent).toContain('0 de 2 lecciones');
    expect(page.querySelector('a.primary')?.getAttribute('href')).toBe('/m/curso-0-java/java-hoy');
  });

  it('does not ask again what already has a card', async () => {
    await open([{ questionId: 'java-hoy-1', box: 1, due: '2026-11-01' }]);

    expect(prompt()).toBe('java-hoy 2');
  });
});
