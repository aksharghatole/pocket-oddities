import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-maglev-stabilizer.js', import.meta.url), 'utf8');
function boot() {
  let metadata, factory, result, controls = [];
  vm.runInNewContext(source, { window: { PocketOddities: { register(m, f) { metadata = m; factory = f; } } } }, { timeout: 1000 });
  const state = { score: 0, ended: false };
  const api = {
    get state() { return state; }, colors: {},
    art: Object.fromEntries(['base', 'R', 'O', 'L', 'T'].map(k => [k, () => {}])),
    controls(rows) { controls = rows; },
    addScore(n = 1) { state.score += n; },
    beep() {},
    finish(won, message) { state.ended = true; result = { won, message }; }
  };
  const game = factory(api);
  // Match the real launcher lifecycle: the factory is created before a run state exists.
  state = { score: 0, elapsed: 0, level: 1, ended: false, t: 0 };
  game.init();
  return { metadata, state, game, controls: () => controls, result: () => result };
}

test('registers a mobile maglev calibration game with six controls', () => {
  const r = boot();
  r.game.draw();
  assert.equal(r.metadata[0], 'Pocket Maglev Stabilizer');
  assert.equal(r.controls().map(x => x[1]).join(','), 'current-down,current-up,gap-close,gap-open,test,restart');
  assert.equal(r.state.t, 110);
});

test('three calibrated payloads complete for exactly 60 points', () => {
  const r = boot();
  // Stage 1: 4 × 2 − 2 = 6.
  r.game.action('current-up'); r.game.action('current-up'); r.game.action('gap-close'); r.game.action('test');
  // Stage 2: 5 × 2 − 2 = 8.
  r.game.action('current-up'); r.game.action('test');
  // Stage 3: 3 × 2 − 2 = 4.
  r.game.action('current-down'); r.game.action('current-down'); r.game.action('test');
  assert.equal(r.state.score, 60);
  assert.equal(r.result().won, true);
});

test('failed lift test adds a miss without advancing the payload', () => {
  const r = boot();
  r.game.action('test');
  assert.equal(r.state.misses, 1);
  assert.equal(r.state.stage, 0);
});

test('three failed lift tests end the shift', () => {
  const r = boot();
  r.game.action('test'); r.game.action('test'); r.game.action('test');
  assert.equal(r.state.misses, 3);
  assert.equal(r.result().won, false);
});

test('current and gap controls stay within their physical bounds', () => {
  const r = boot();
  for (let i = 0; i < 10; i++) r.game.action('current-down');
  for (let i = 0; i < 10; i++) r.game.action('gap-open');
  assert.equal(r.state.current, 1);
  assert.equal(r.state.gap, 4);
});

test('restart resets score, payload, misses, controls and timer', () => {
  const r = boot();
  r.game.action('current-up'); r.game.action('test'); r.game.action('restart');
  assert.equal(r.state.score, 0);
  assert.equal(r.state.stage, 0);
  assert.equal(r.state.current, 2);
  assert.equal(r.state.gap, 3);
  assert.equal(r.state.misses, 0);
  assert.equal(r.state.t, 110);
  assert.equal(r.state.ended, false);
});

test('timeout ends an unfinished calibration shift', () => {
  const r = boot();
  r.game.update(111);
  assert.equal(r.result().won, false);
});

test('finished game ignores further calibration actions', () => {
  const r = boot();
  r.game.action('test'); r.game.action('test'); r.game.action('test');
  r.game.action('current-up'); r.game.action('test');
  assert.equal(r.state.score, 0);
  assert.equal(r.state.stage, 0);
});
