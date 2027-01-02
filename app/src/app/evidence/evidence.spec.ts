import { challengeOf, isDelivery } from './evidence';

const url = 'https://github.com/ana/helpdesk-ia';

describe('challengeOf', () => {
  it('opens 30 days after passing the module', () => {
    expect(challengeOf(undefined, undefined, '2027-02-01')).toBeUndefined();
    expect(challengeOf('2027-01-02', undefined, '2027-01-31')).toEqual({ state: 'waiting', on: '2027-02-01', due: false });
    expect(challengeOf('2027-01-02', undefined, '2027-02-01')).toEqual({ state: 'ready', on: '2027-02-01', due: true });
  });

  it('is demonstrated with every objective, and comes back 30 days after a try that missed some', () => {
    expect(challengeOf('2027-01-02', { url, on: '2027-02-03', missing: 0 }, '2027-05-01')?.state).toBe('demonstrated');
    expect(challengeOf('2027-01-02', { url, on: '2027-02-03', missing: 1 }, '2027-02-10')).toEqual({
      state: 'reinforce',
      on: '2027-03-05',
      due: false,
    });
  });
});

describe('isDelivery', () => {
  it('only takes https links', () => {
    expect(isDelivery({ url, on: '2027-02-03', missing: 0 })).toBe(true);
    expect(isDelivery({ url: 'javascript:alert(1)', on: '2027-02-03', missing: 0 })).toBe(false);
    expect(isDelivery(null)).toBe(false);
  });
});
