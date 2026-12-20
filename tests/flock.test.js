import assert from 'node:assert/strict';
import test from 'node:test';
import { Flock } from '../compiled/interests/simulation.js';
import { offset } from '../compiled/interests/bird.js';

const orb = { x: 600, y: 200, r: 20 };

test('neighbors can see one another across the edge', () => {
  assert.equal(offset(790, 800), -10);
  assert.equal(offset(-790, 800), 10);
});

test('reset uses the current viewport and a second click removes a bird', () => {
  const flock = new Flock();
  flock.resize(375, 800);
  flock.reset();
  assert.equal(flock.birds.length, 22);
  const { x, y } = flock.birds[0];
  flock.edit(x, y, 18, false);
  assert.equal(flock.birds.length, 21);
  flock.resize(1200, 800);
  flock.reset();
  assert.equal(flock.birds.length, 42);
});

test('the grouping slider controls attraction independently of speed', () => {
  for (const grouping of [0, 100]) {
    const flock = new Flock();
    flock.resize(800, 600);
    flock.edit(100, 100, 18, false);
    flock.edit(175, 100, 18, false);
    for (const bird of flock.birds) {
      bird.vx = 0;
      bird.vy = 55;
    }
    flock.step(1 / 60, grouping, orb);
    const [left, right] = flock.birds;
    assert.equal(left.vx > 0, grouping > 0);
    assert.equal(right.vx < 0, grouping > 0);
    assert.equal(left.vy, 55);
  }
});

test('resizing preserves relative positions', () => {
  const flock = new Flock();
  flock.resize(100, 200);
  flock.edit(20, 100, 18, false);
  flock.resize(500, 400);
  assert.equal(flock.birds[0].x, 100);
  assert.equal(flock.birds[0].y, 200);
});

test('a bird added at the orb center recovers without invalid coordinates', () => {
  const flock = new Flock();
  flock.resize(800, 600);
  flock.edit(orb.x, orb.y, 18, false);
  const bird = flock.birds[0];
  bird.keepClear(orb);
  assert(Math.hypot(bird.x - orb.x, bird.y - orb.y) > orb.r);
  for (let i = 0; i < 600; i++) {
    flock.step(1 / 60, 100, orb);
    assert(bird.x >= 0 && bird.x < 800 && bird.y >= 0 && bird.y < 600);
  }
});
