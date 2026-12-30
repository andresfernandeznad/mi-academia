import { TestBed } from '@angular/core/testing';
import { ACTIVE_ACCOUNT_STORAGE_KEY } from '../account/active-account';
import { DAILY_LIMIT, DailyLimit } from './daily-limit';

describe('DailyLimit', () => {
  const day = '2026-10-30';
  const signIn = (key: string) =>
    localStorage.setItem(ACTIVE_ACCOUNT_STORAGE_KEY, JSON.stringify({ key, login: 'ana' }));
  /** A new instance, as after reloading the app. */
  const reload = () => {
    TestBed.resetTestingModule();
    return TestBed.inject(DailyLimit);
  };

  beforeEach(() => localStorage.clear());

  it('remembers today after reloading the app', () => {
    reload().spend(day);

    expect(reload().leftOn(day)).toBe(DAILY_LIMIT - 1);
  });

  it('never goes below zero', () => {
    const limit = reload();
    for (let i = 0; i <= DAILY_LIMIT; i++) limit.spend(day);

    expect(limit.leftOn(day)).toBe(0);
  });

  it('is separate for each account on the device', () => {
    signIn('github:1');
    reload().spend(day);

    signIn('github:2');
    expect(reload().leftOn(day)).toBe(DAILY_LIMIT);
  });

  it('starts from the full limit when the stored value is broken', () => {
    for (const broken of ['{', 'null', '{"day":"2026-10-30","left":"x"}', '{"day":"2026-10-30","left":-3}']) {
      localStorage.setItem('mi-academia:review-limit', broken);
      expect(reload().leftOn(day)).toBe(DAILY_LIMIT);
    }
  });
});
