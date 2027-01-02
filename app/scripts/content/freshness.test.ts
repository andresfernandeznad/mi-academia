import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { linksOf, report, staleLessons, stateOf } from './freshness.ts';

describe('freshness', () => {
  it('lists the lessons without a review in six months, the oldest first', () => {
    const lessons = [
      { file: 'a', reviewed: '2027-01-01' },
      { file: 'b', reviewed: '2026-06-01' },
      { file: 'c', reviewed: '2026-05-01' },
    ];
    assert.deepEqual(staleLessons(lessons, '2027-01-02').map((l) => l.file), ['c', 'b']);
  });

  it('collects each link once with its files, without examples in code nor pages of the app', () => {
    const links = linksOf(
      [
        { file: 'a', text: 'Lee [x](https://a.b/c#d) y https://a.b/c. `https://example.com/1` [y](https://own.app/m/x)' },
        { file: 'b', text: '[z](https://a.b/c) [javadoc](https://j.d/F.html#parse(java.lang.String))\n```\nhttps://code.com\n```' },
      ],
      'https://own.app/',
    );
    assert.deepEqual(links, [
      { url: 'https://a.b/c', files: ['a', 'b'] },
      { url: 'https://j.d/F.html', files: ['b'] },
    ]);
  });

  it('only calls broken what is surely gone', () => {
    assert.deepEqual([200, 301, 404, 410, 'no-host', 403, 429, 503, 'failed'].map((s) => stateOf(s as number)), [
      'ok', 'ok', 'broken', 'broken', 'broken', 'unknown', 'unknown', 'unknown', 'unknown',
    ]);
  });

  it('writes a report only when there is something to do', () => {
    const link = { url: 'https://a.b', files: ['a'] };
    assert.equal(report([], [link], []), undefined);
    assert.match(report([link], [], [{ file: 'l', reviewed: '2026-01-01' }])!, /## Enlaces rotos\n\n- \[ \] https:\/\/a\.b — `a`[\s\S]*`l` — 2026-01-01/);
  });
});
