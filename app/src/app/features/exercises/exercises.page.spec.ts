import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { indexWithProjectFixture } from '../../content/content.fixtures';
import { PROJECT_FEEDBACK_STORAGE_KEY } from '../../project-status/project-feedback.service';
import { PROJECT_STATUS_STORAGE_KEY } from '../../project-status/project-status.service';
import { ExercisesPage } from './exercises.page';

describe('ExercisesPage', () => {
  it('lists the exercises of every module with their progress', async () => {
    localStorage.removeItem(PROJECT_STATUS_STORAGE_KEY);
    localStorage.removeItem(PROJECT_FEEDBACK_STORAGE_KEY);
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'ejercicios', component: ExercisesPage }]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    const http = TestBed.inject(HttpTestingController);
    const harness = await RouterTestingHarness.create('/ejercicios');
    http.expectOne('content/index.json').flush(indexWithProjectFixture);
    await vi.waitFor(() => {
      const requests = http.match((request) => request.url.startsWith('https://api.github.com/'));
      expect(requests.length).toBe(2);
      requests.forEach((request) => request.flush({ total_count: 0, workflow_runs: [] }));
    });
    await harness.fixture.whenStable();

    const cards = Array.from(harness.routeNativeElement!.querySelectorAll('app-exercise-card a'));
    expect(cards.map((a) => a.getAttribute('href'))).toEqual(['/m/curso-0-java/proyecto']);
    expect(cards[0].textContent).toContain('0 de 3 objetivos');
    http.verify();
  });
});
