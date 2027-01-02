import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../game-packs/auto-pocket-dose-budget.js', import.meta.url), 'utf8');
function createGame() {
  let metadata, factory, controls = [];
  const window = { PocketOddities: { register(meta, make) { metadata = meta; factory = make; } } };
  vm.runInNewContext(source, { window });
  let state = null;
  const api = {
    get state() { return state; }, art: {},
    controls(value) { controls = value; },
    addScore(value = 1) { state.score += value; },
    beep() {},
    finish(won, message) { state.ended = true; state.win = won; state.message = message; }
  };
  const game = factory(api);
  state = { score: 0, elapsed: 0, level: 1, ended: false, t: 0 };
  game.init();
  return { metadata, game, state, controls };
}
test('registers one game with seven mobile controls', () => {
  const { metadata, controls } = createGame();
  assert.equal(metadata[0], 'Pocket Dose Budget');
  assert.deepEqual(Array.from(controls, c => c[1]), ['time-down','time-up','distance-down','distance-up','shield-next','measure','restart']);
});
test('completes all three survey plans for 60 points', () => {
  const { game, state } = createGame();
  game.action('time-down'); game.action('time-down'); game.action('distance-up'); game.action('measure');
  assert.equal(state.round, 1);
  game.action('time-down'); game.action('time-down'); game.action('distance-up'); game.action('distance-up'); game.action('measure');
  assert.equal(state.round, 2);
  game.action('time-down'); game.action('time-down'); game.action('distance-up'); game.action('shield-next'); game.action('shield-next'); game.action('measure');
  assert.equal(state.ended, true);
  assert.equal(state.win, true);
  assert.equal(state.score, 60);
});
test('rejects over-budget measurements and ends after three misses', () => {
  const { game, state } = createGame();
  game.action('measure'); game.action('measure'); game.action('measure');
  assert.equal(state.misses, 3);
  assert.equal(state.ended, true);
  assert.equal(state.win, false);
  assert.equal(state.score, 0);
});
test('controls respect bounds and restart resets every scenario field', () => {
  const { game, state } = createGame();
  for (let i = 0; i < 8; i++) { game.action('time-up'); game.action('distance-up'); }
  assert.equal(state.time, 5);
  assert.equal(state.distance, 4);
  game.action('shield-next'); game.action('shield-next'); game.action('shield-next');
  assert.equal(state.shield, 0);
  game.action('restart');
  assert.equal(state.time, 3); assert.equal(state.distance, 1);
  assert.equal(state.shield, 0); assert.equal(state.round, 0);
  assert.equal(state.misses, 0); assert.equal(state.score, 0); assert.equal(state.ended, false);
});
test('timeout ends an unfinished shift and post-finish actions are ignored', () => {
  const { game, state } = createGame();
  game.timeout();
  game.action('measure');
  assert.equal(state.ended, true); assert.equal(state.win, false); assert.equal(state.round, 0);
});
