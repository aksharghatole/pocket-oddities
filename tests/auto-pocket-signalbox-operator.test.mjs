import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../game-packs/auto-pocket-signalbox-operator.js', import.meta.url), 'utf8');
function createGame() {
  let metadata;
  let factory;
  const window = { PocketOddities: { register(meta, make) { metadata = meta; factory = make; } } };
  vm.runInNewContext(source, { window });
  const state = { score: 0, elapsed: 0, level: 1, ended: false, t: 0 };
  let controls = [];
  const api = {
    state,
    art: {},
    colors: {},
    controls(value) { controls = value; },
    addScore(value = 1) { state.score += value; },
    beep() {},
    finish(won, message) { state.ended = true; state.win = won; state.message = message; }
  };
  const game = factory(api);
  game.init();
  return { metadata, game, state, get controls() { return controls; } };
}

test('registers a three-route signalbox game with touch controls', () => {
  const { metadata, controls } = createGame();
  assert.equal(metadata[0], 'Pocket Signalbox Operator');
  assert.equal(metadata[1], 'strategy');
  assert.deepEqual(Array.from(controls, item => item[1]), ['points-next', 'signal-next', 'dispatch', 'restart']);
});

test('dispatches main, siding and depot trains for exactly 60 points', () => {
  const { game, state } = createGame();
  game.action('dispatch');
  assert.equal(state.stage, 1);
  game.action('points-next');
  game.action('signal-next');
  game.action('dispatch');
  assert.equal(state.stage, 2);
  game.action('points-next');
  game.action('points-next');
  game.action('signal-next');
  game.action('signal-next');
  game.action('dispatch');
  assert.equal(state.ended, true);
  assert.equal(state.win, true);
  assert.equal(state.score, 60);
});

test('rejects a mismatched turnout and signal without advancing', () => {
  const { game, state } = createGame();
  game.action('signal-next');
  game.action('dispatch');
  assert.equal(state.stage, 0);
  assert.equal(state.faults, 1);
  assert.equal(state.score, 0);
});

test('three unsafe route settings suspend the shift', () => {
  const { game, state } = createGame();
  for (let i = 0; i < 3; i++) {
    game.action('signal-next');
    game.action('dispatch');
  }
  assert.equal(state.ended, true);
  assert.equal(state.win, false);
  assert.equal(state.faults, 3);
});

test('route controls wrap around and restart clears progress', () => {
  const { game, state } = createGame();
  game.action('points-next');
  game.action('points-next');
  game.action('points-next');
  assert.equal(state.points, 0);
  game.action('dispatch');
  game.action('restart');
  assert.equal(state.stage, 0);
  assert.equal(state.faults, 0);
  assert.equal(state.score, 0);
  assert.equal(state.points, 0);
  assert.equal(state.signal, 0);
  assert.equal(state.ended, false);
});

test('timeout ends an unfinished shift', () => {
  const { game, state } = createGame();
  game.update(106);
  assert.equal(state.ended, true);
  assert.equal(state.win, false);
});