import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { indexFixture } from '../../content/content.fixtures';
import { ReviewQuestion } from '../../content/content.model';
import { DailyLimit } from '../../review/daily-limit';
import { CardState } from '../../review/leitner';
import { InMemoryReviewRepository, ReviewRepository } from '../../review/review.repository';
import { ReviewService } from '../../review/review.service';
import { TODAY } from '../../review/today';
import { StudyDaysService } from '../../study-days/study-days.service';
import { ReviewPage } from './review.page';

const origin = { moduleId: 'curso-0-java', lessonId: 'java-hoy', lessonTitle: 'Java hoy' };
const questions: ReviewQuestion[] = [
  { ...origin, id: 'q1', type: 'quiz', prompt: 'Pregunta uno', options: ['Sí', 'No'], answer: 0, explanation: '.' },
  { ...origin, id: 'q2', type: 'design-decision', prompt: 'Pregunta dos', options: ['A', 'B'], answer: 0, explanation: '.' },
];

describe('ReviewPage', () => {
  let http: HttpTestingController;
  let repository: InMemoryReviewRepository;
  let harness: RouterTestingHarness;

  const open = async (cards: CardState[], reviewedToday = 0) => {
    localStorage.clear();
    repository = new InMemoryReviewRepository(cards);
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'repaso', component: ReviewPage }]),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ReviewRepository, useValue: repository },
        { provide: TODAY, useValue: () => '2026-10-30' },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    await TestBed.inject(ReviewService).ready;
    for (let i = 0; i < reviewedToday; i++) TestBed.inject(DailyLimit).spend('2026-10-30');
    harness = await RouterTestingHarness.create('/repaso');
    http.expectOne('content/questions.json').flush(questions);
    // ContentService loads the index eagerly; a pending request would keep the app from becoming stable.
    http.expectOne('content/index.json').flush(indexFixture);
    await harness.fixture.whenStable();
    return harness.routeNativeElement!;
  };

  const click = async (el: HTMLElement, label: string) => {
    Array.from(el.querySelectorAll('button'))
      .find((b) => b.textContent?.trim() === label)!
      .click();
    await harness.fixture.whenStable();
  };

  afterEach(() => http.verify());

  it('says there is nothing to review when no card is due', async () => {
    const el = await open([{ questionId: 'q1', box: 2, due: '2026-11-01' }]);

    expect(el.textContent).toContain('No tienes preguntas pendientes');
  });

  it('shows the first due question with its lesson and the remaining count', async () => {
    const el = await open([
      { questionId: 'q1', box: 1, due: '2026-10-30' },
      { questionId: 'q2', box: 2, due: '2026-10-30' },
    ]);

    expect(el.textContent).toContain('Pregunta uno');
    expect(el.textContent).toContain('Java hoy');
    expect(el.textContent).toContain('Quedan 2');
  });

  it('offers easy or unsure after a correct answer and moves to the next card', async () => {
    const el = await open([
      { questionId: 'q1', box: 1, due: '2026-10-30' },
      { questionId: 'q2', box: 2, due: '2026-10-30' },
    ]);

    await click(el, 'Sí');
    expect(Array.from(el.querySelectorAll('.rating button')).map((b) => b.textContent?.trim())).toEqual([
      'Fácil',
      'Dudoso',
    ]);
    await click(el, 'Fácil');

    expect(el.textContent).toContain('Pregunta dos');
    expect((await repository.load()).find((c) => c.questionId === 'q1')).toMatchObject({
      questionId: 'q1',
      box: 2,
      due: '2026-11-01',
    });
  });

  it('marks today as a study day when a card is rated', async () => {
    const el = await open([{ questionId: 'q1', box: 1, due: '2026-10-30' }]);

    await click(el, 'Sí');
    await click(el, 'Fácil');

    expect(TestBed.inject(StudyDaysService).allDays()).toEqual(['2026-10-30']);
  });

  it('only lets a wrong answer count as failed', async () => {
    const el = await open([{ questionId: 'q1', box: 3, due: '2026-10-30' }]);

    await click(el, 'No');
    expect(Array.from(el.querySelectorAll('.rating button')).map((b) => b.textContent?.trim())).toEqual(['Siguiente']);
    await click(el, 'Siguiente');

    expect(await repository.load()).toMatchObject([{ questionId: 'q1', box: 1, due: '2026-10-31' }]);
    expect(el.textContent).toContain('No tienes preguntas pendientes');
  });

  it('lets the learner rate a design decision with the three options', async () => {
    const el = await open([{ questionId: 'q2', box: 1, due: '2026-10-30' }]);

    await click(el, 'B');

    expect(Array.from(el.querySelectorAll('.rating button')).map((b) => b.textContent?.trim())).toEqual([
      'Fácil',
      'Dudoso',
      'Fallado',
    ]);
  });

  it('stops at the daily limit and says what is left for the next days', async () => {
    const el = await open(
      [
        { questionId: 'q1', box: 1, due: '2026-10-30' },
        { questionId: 'q2', box: 2, due: '2026-10-30' },
      ],
      19,
    );
    expect(el.textContent).toContain('Quedan 1');

    await click(el, 'Sí');
    await click(el, 'Fácil');

    expect(el.textContent).toContain('Has completado el repaso de hoy');
    expect(el.textContent).toContain('Queda 1 pregunta');
    expect(el.textContent).not.toContain('Pregunta dos');
  });

  it('lets the learner keep going after the daily limit', async () => {
    const el = await open([{ questionId: 'q2', box: 2, due: '2026-10-30' }], 20);

    await click(el, 'Repasar más');

    expect(el.textContent).toContain('Pregunta dos');
  });

  it('ignores cards whose question no longer exists when it counts what is left', async () => {
    const el = await open([{ questionId: 'gone', box: 1, due: '2026-10-30' }], 20);

    expect(el.textContent).toContain('No tienes preguntas pendientes');
  });
});
