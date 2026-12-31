import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../game-packs/auto-pocket-volleyball-serve-coach.js', import.meta.url), 'utf8');
function createGame() {
  let metadata;
  let factory;
  const window = { PocketOddities: { register(meta, make) { metadata = meta; factory = make; } } };
  vm.runInNewContext(source, { window });
  let state = null;
  let controls = [];
  const api = {
    get state() { return state; }, art: {}, colors: {},
    controls(value) { controls = value; },
    addScore(value = 1) { state.score += value; },
    beep() {},
    finish(won, message) { state.ended = true; state.win = won; state.message = message; }
  };
  const game = factory(api);
  // Match the real launcher lifecycle: the factory is created before a run state exists.
  state = { score: 0, elapsed: 0, level: 1, ended: false, t: 0 };
  game.init();
  return { metadata, game, state, get controls() { return controls; } };
}

test('registers a three-round volleyball serve game with mobile controls', () => {
  const { metadata, controls } = createGame();
  assert.equal(metadata[0], 'Pocket Volleyball Serve Coach');
  assert.equal(metadata[1], 'strategy');
  assert.deepEqual(Array.from(controls, item => item[1]), ['serve-next', 'zone-next', 'serve', 'restart']);
});

test('reads all three formations and scores 60 for three winning serves', () => {
  const { game, state } = createGame();
  game.action('serve');
  assert.equal(state.stage, 1);
  game.action('serve-next');
  game.action('zone-next');
  game.action('serve');
  assert.equal(state.stage, 2);
  game.action('serve-next');
  game.action('serve-next');
  game.action('zone-next');
  game.action('zone-next');
  game.action('serve');
  assert.equal(state.ended, true);
  assert.equal(state.win, true);
  assert.equal(state.score, 60);
});

test('wrong serve or placement counts as a fault without advancing', () => {
  const { game, state } = createGame();
  game.action('zone-next');
  game.action('serve');
  assert.equal(state.stage, 0);
  assert.equal(state.faults, 1);
  assert.equal(state.score, 0);
});

test('three serve faults end the set', () => {
  const { game, state } = createGame();
  game.action('zone-next');
  game.action('serve');
  game.action('serve');
  game.action('serve');
  assert.equal(state.ended, true);
  assert.equal(state.win, false);
  assert.equal(state.faults, 3);
});

test('serve and zone selectors wrap and restart clears the set', () => {
  const { game, state } = createGame();
  for (let i = 0; i < 3; i++) { game.action('serve-next'); game.action('zone-next'); }
  assert.equal(state.serveType, 0);
  assert.equal(state.zone, 0);
  game.action('serve');
  game.action('restart');
  assert.equal(state.stage, 0);
  assert.equal(state.faults, 0);
  assert.equal(state.score, 0);
  assert.equal(state.serveType, 0);
  assert.equal(state.zone, 0);
  assert.equal(state.ended, false);
});

test('timeout ends an unfinished set', () => {
  const { game, state } = createGame();
  game.update(101);
  assert.equal(state.ended, true);
  assert.equal(state.win, false);
});