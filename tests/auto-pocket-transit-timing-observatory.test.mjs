import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-transit-timing-observatory.js', import.meta.url), 'utf8');
function setup() {
  let metadata, factory;
  const window = { PocketOddities: { register(m, f) { metadata = m; factory = f; } } };
  vm.runInNewContext(source, { window }, { timeout: 1000 });
  const state = { score: 0 };
  const result = { outcome: null };
  const api = {
    state, colors: {},
    art: Object.fromEntries(['base','R','O','L','T','panel'].map(k => [k, () => {}])),
    controls(rows) { api.buttons = rows; },
    addScore(n = 1) { state.score += n; },
    beep() {},
    finish(won, message) { state.ended = true; result.outcome = { won, message }; }
  };
  const game = factory(api);
  game.init();
  return { metadata, state, result, api, game };
}
function tune(game, current, target) {
  while (current < target) { game.action('faster'); current++; }
  while (current > target) { game.action('slower'); current--; }
}
test('registers a unique observatory game with four thumb controls', () => {
  const g = setup();
  assert.equal(g.metadata[0], 'Pocket Transit Timing Observatory');
  assert.deepEqual(Array.from(g.api.buttons, x => x[1]), ['slower','faster','record','restart']);
  assert.equal(g.state.speed, 2);
});
test('calibrates all three stellar transits for 60 points', () => {
  const g = setup();
  for (const target of [3,1,4]) {
    tune(g.game, g.state.speed, target);
    g.game.action('record');
  }
  assert.equal(g.result.outcome?.won, true);
  assert.equal(g.state.score, 60);
  assert.equal(g.state.round, 3);
});
test('wrong recording costs a miss but permits recalibration', () => {
  const g = setup();
  g.game.action('record');
  assert.equal(g.state.misses, 1);
  assert.equal(g.state.round, 0);
  tune(g.game, g.state.speed, 3);
  g.game.action('record');
  assert.equal(g.state.round, 1);
  assert.equal(g.state.score, 20);
});
test('three bad records end the shift', () => {
  const g = setup();
  g.game.action('record');
  g.game.action('record');
  g.game.action('record');
  assert.equal(g.result.outcome?.won, false);
  assert.equal(g.state.misses, 3);
});
test('speed is clamped between zero and four', () => {
  const g = setup();
  for (let i = 0; i < 8; i++) g.game.action('slower');
  assert.equal(g.state.speed, 0);
  for (let i = 0; i < 8; i++) g.game.action('faster');
  assert.equal(g.state.speed, 4);
});
test('restart clears score, round, misses and timer', () => {
  const g = setup();
  tune(g.game, 2, 3);
  g.game.action('record');
  g.game.action('restart');
  assert.equal(g.state.score, 0);
  assert.equal(g.state.round, 0);
  assert.equal(g.state.misses, 0);
  assert.equal(g.state.timer, 100);
  assert.equal(g.state.ended, false);
});
test('timeout ends an unfinished observatory shift', () => {
  const g = setup();
  g.game.update(100);
  assert.equal(g.result.outcome?.won, false);
  assert.equal(g.state.ended, true);
});
