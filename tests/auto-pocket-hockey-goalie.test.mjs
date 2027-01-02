import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../game-packs/auto-pocket-hockey-goalie.js', import.meta.url), 'utf8');

function createGame() {
  let metadata;
  let factory;
  let controls = [];
  const window = { PocketOddities: { register(meta, make) { metadata = meta; factory = make; } } };
  vm.runInNewContext(source, { window });
  let state = null;
  const api = {
    get state() { return state; },
    art: {},
    controls(value) { controls = value; },
    addScore(value = 1) { state.score += value; },
    beep() {},
    finish(won, message) { state.ended = true; state.win = won; state.message = message; }
  };
  const game = factory(api);
  // Match the launcher lifecycle: factory construction precedes state initialization.
  state = { score: 0, elapsed: 0, level: 1, ended: false, t: 0 };
  game.init();
  return { metadata, game, state, get controls() { return controls; } };
}

test('registers one five-shot hockey game with five touch controls', () => {
  const { metadata, controls } = createGame();
  assert.equal(metadata[0], 'Pocket Hockey Goalie');
  assert.equal(metadata[1], 'strategy');
  assert.deepEqual(Array.from(controls, item => item[1]), [
    'lane-left', 'lane-center', 'lane-right', 'save', 'restart'
  ]);
});

test('reads all five shot lanes and wins with a perfect 100-point shootout', () => {
  const { game, state } = createGame();
  game.action('lane-left'); game.action('save');
  game.action('lane-center'); game.action('save');
  game.action('lane-right'); game.action('save');
  game.action('lane-left'); game.action('save');
  game.action('lane-center'); game.action('save');
  assert.equal(state.shot, 5);
  assert.equal(state.saves, 5);
  assert.equal(state.goals, 0);
  assert.equal(state.score, 100);
  assert.equal(state.ended, true);
  assert.equal(state.win, true);
});

test('a missed lane allows the shootout to continue but concedes a goal', () => {
  const { game, state } = createGame();
  game.action('lane-right');
  game.action('save');
  assert.equal(state.shot, 1);
  assert.equal(state.goals, 1);
  assert.equal(state.saves, 0);
  assert.equal(state.score, 0);
  assert.equal(state.ended, false);
});

test('three goals end the shootout as a loss', () => {
  const { game, state } = createGame();
  game.action('lane-right'); game.action('save');
  game.action('lane-right'); game.action('save');
  game.action('lane-left'); game.action('save');
  assert.equal(state.shot, 3);
  assert.equal(state.goals, 3);
  assert.equal(state.ended, true);
  assert.equal(state.win, false);
});

test('lane selection is bounded and restart resets all game state', () => {
  const { game, state } = createGame();
  game.action('lane-left');
  assert.equal(state.lane, 0);
  game.action('lane-right');
  assert.equal(state.lane, 2);
  game.action('lane-center');
  assert.equal(state.lane, 1);
  game.action('lane-left'); game.action('save');
  game.action('restart');
  assert.equal(state.shot, 0);
  assert.equal(state.lane, 1);
  assert.equal(state.goals, 0);
  assert.equal(state.saves, 0);
  assert.equal(state.score, 0);
  assert.equal(state.ended, false);
});

test('timeout ends an unfinished shootout and blocks later saves', () => {
  const { game, state } = createGame();
  game.update(96);
  game.action('lane-left');
  game.action('save');
  assert.equal(state.ended, true);
  assert.equal(state.win, false);
  assert.equal(state.shot, 0);
  assert.equal(state.score, 0);
});