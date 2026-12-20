import assert from 'node:assert/strict';
import test from 'node:test';
import { isDaytime } from '../compiled/interests/sky.js';

test('the sky changes at 06:00 and 18:00 Bengaluru time regardless of browser time zone', () => {
  for (const [time, day] of [
    ['00:29', false],
    ['00:30', true],
    ['12:29', true],
    ['12:30', false],
  ]) {
    assert.equal(isDaytime(new Date('2026-06-01T' + time + ':00Z')), day);
  }
});
