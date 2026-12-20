import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { summarize } from '../compiled/work/activity.js';

test('the published contribution snapshot covers consecutive days', () => {
  const file = new URL('../work/activity.json', import.meta.url);
  const snapshot = summarize(JSON.parse(readFileSync(file, 'utf8')));
  assert.ok(snapshot.total > 0);
});

test('partial weeks and leap days are included when deriving dates and levels', () => {
  const snapshot = summarize({
    start: '2024-02-27',
    end: '2024-03-05',
    contributions: [0, 1, 3, 4, 7, 8, 14, 15],
  });
  assert.equal(snapshot.range, 'Feb 2024 – Mar 2024');
  assert.equal(snapshot.weeks, 2);
  assert.equal(snapshot.total, 52);
  assert.equal(snapshot.days[2].date.toISOString(), '2024-02-29T00:00:00.000Z');
  assert.deepEqual(
    snapshot.days.map((day) => day.level),
    [0, 1, 1, 2, 2, 3, 3, 4],
  );
});

test('an incomplete or invalid snapshot cannot silently mislabel days', () => {
  for (const contributions of [[], [1], [0, -1], [0, 0.5]]) {
    assert.throws(() => summarize({ start: '2025-01-01', end: '2025-01-02', contributions }));
  }
});
