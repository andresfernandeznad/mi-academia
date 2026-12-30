import { TestBed } from '@angular/core/testing';
import { ACTIVE_ACCOUNT_STORAGE_KEY, ActiveAccount, RELOAD, databaseName } from './active-account';

const ana = { key: 'github:1', login: 'ana' };
const luis = { key: 'github:2', login: 'luis' };

describe('ActiveAccount', () => {
  let reloads: number;

  /** A fresh page load: only localStorage survives. */
  const start = () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [{ provide: RELOAD, useValue: () => reloads++ }] });
    return TestBed.inject(ActiveAccount);
  };

  beforeEach(() => {
    localStorage.removeItem(ACTIVE_ACCOUNT_STORAGE_KEY);
    reloads = 0;
  });
  afterEach(() => localStorage.removeItem(ACTIVE_ACCOUNT_STORAGE_KEY));

  it('starts without account', () => {
    expect(start().current).toBeNull();
  });

  it('switches account by reloading, so nothing in memory outlives its account', () => {
    const active = start();
    active.switchTo(ana);

    expect(active.current).toBeNull();
    expect(reloads).toBe(1);
    expect(start().current).toEqual(ana);
  });

  it('does nothing when the account is already active', () => {
    start().switchTo(ana);
    start().switchTo({ ...ana });

    expect(reloads).toBe(1);
  });

  it('goes back to no account', () => {
    start().switchTo(ana);
    start().switchTo(null);

    expect(start().current).toBeNull();
  });

  it('follows an account change made in another tab', () => {
    start().switchTo(ana);
    start();
    reloads = 0;
    localStorage.setItem(ACTIVE_ACCOUNT_STORAGE_KEY, JSON.stringify(luis));
    dispatchEvent(new StorageEvent('storage', { key: ACTIVE_ACCOUNT_STORAGE_KEY }));

    expect(reloads).toBe(1);
  });

  it('ignores a corrupt stored value', () => {
    localStorage.setItem(ACTIVE_ACCOUNT_STORAGE_KEY, '{"login":3');
    expect(start().current).toBeNull();
    localStorage.setItem(ACTIVE_ACCOUNT_STORAGE_KEY, '{"login":3}');
    expect(start().current).toBeNull();
  });
});

describe('databaseName', () => {
  it('keeps the original database for progress without account, so upgrading moves nothing', () => {
    expect(databaseName(null)).toBe('mi-academia');
  });

  it('gives each account its own database', () => {
    expect(databaseName(ana)).toBe('mi-academia:github:1');
    expect(databaseName(luis)).not.toBe(databaseName(ana));
  });
});
