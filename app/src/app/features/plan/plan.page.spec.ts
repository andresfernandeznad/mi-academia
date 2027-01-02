import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { STUDY_PATH_STORAGE_KEY } from '../../skills/study-path.service';
import { STUDY_PLAN_STORAGE_KEY } from '../../today/study-plan.service';
import { PlanPage } from './plan.page';

describe('PlanPage', () => {
  const forget = () => [STUDY_PLAN_STORAGE_KEY, STUDY_PATH_STORAGE_KEY].forEach((key) => localStorage.removeItem(key));
  beforeEach(forget);
  afterEach(forget);

  it('remembers the path, the days and the minutes', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(PlanPage);
    await fixture.whenStable();
    const page: HTMLElement = fixture.nativeElement;
    const goal = page.querySelector<HTMLSelectElement>('#goal')!;
    expect(goal.value).toBe('5');

    goal.value = '3';
    goal.dispatchEvent(new Event('change'));
    const minutes = page.querySelector<HTMLSelectElement>('#minutes')!;
    minutes.value = '60';
    minutes.dispatchEvent(new Event('change'));
    page.querySelector<HTMLInputElement>('input[value="product"]')!.click();

    expect(JSON.parse(localStorage.getItem(STUDY_PLAN_STORAGE_KEY)!)).toEqual({ weeklyGoal: 3, minutes: 60 });
    expect(localStorage.getItem(STUDY_PATH_STORAGE_KEY)).toBe('product');
  });
});
