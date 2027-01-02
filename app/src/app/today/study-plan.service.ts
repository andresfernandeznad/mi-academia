import { Injectable, inject, signal } from '@angular/core';
import { ActiveAccount } from '../account/active-account';

export const STUDY_PLAN_STORAGE_KEY = 'mi-academia:plan';
export const MINUTES = [15, 30, 60, 90] as const;

export interface StudyPlan {
  /** Study days per week that the learner aims at. */
  weeklyGoal: number;
  /** Minutes for a normal day. */
  minutes: number;
}

const DEFAULT: StudyPlan = { weeklyGoal: 5, minutes: 30 };

export const isStudyPlan = (value: unknown): value is StudyPlan => {
  const { weeklyGoal, minutes } = (value ?? {}) as Partial<StudyPlan>;
  return (
    Number.isInteger(weeklyGoal) && weeklyGoal! >= 1 && weeklyGoal! <= 7 && (MINUTES as readonly unknown[]).includes(minutes)
  );
};

/** Pace of the learner. Kept on this device and apart for each account. */
@Injectable({ providedIn: 'root' })
export class StudyPlanService {
  private readonly key = [STUDY_PLAN_STORAGE_KEY, inject(ActiveAccount).current?.key].filter(Boolean).join(':');
  private readonly plan = signal<StudyPlan>(this.read());
  readonly current = this.plan.asReadonly();

  change(changes: Partial<StudyPlan>): void {
    const plan = { ...this.plan(), ...changes };
    if (!isStudyPlan(plan)) return;
    this.plan.set(plan);
    try {
      localStorage.setItem(this.key, JSON.stringify(plan));
    } catch {
      // Storage blocked (private mode): it lasts for this visit.
    }
  }

  private read(): StudyPlan {
    try {
      const stored: unknown = JSON.parse(localStorage.getItem(this.key) ?? 'null');
      return isStudyPlan(stored) ? stored : DEFAULT;
    } catch {
      return DEFAULT;
    }
  }
}
