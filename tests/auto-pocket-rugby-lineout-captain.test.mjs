import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../game-packs/auto-pocket-rugby-lineout-captain.js', import.meta.url), 'utf8');
let metadata, factory;
const window = { PocketOddities: { register(meta, make) { metadata = meta; factory = make; } } };
vm.runInNewContext(source, { window, Math });
function start() {
  const state = { score: 0, elapsed: 0, level: 1, ended: false, t: 0 };
  let controls = [], outcome = null;
  const api = {
    state, art: { base() {}, R() {}, O() {}, L() {}, T() {} }, colors: {},
    controls(value) { controls = value; }, beep() {},
    addScore(value = 1) { state.score += value; },
    finish(won, message) { state.ended = true; outcome = { won, message }; }
  };
  const game = factory(api);
  game.init();
  return { game, state, get controls() { return controls; }, get outcome() { return outcome; } };
}

test('registers a strategy game with five touch controls', () => {
  const g = start();
  assert.equal(metadata[0], 'Pocket Rugby Lineout Captain');
  assert.equal(metadata[1], 'strategy');
  assert.deepEqual(Array.from(g.controls, c => c[1]), ['pod-next', 'arc-next', 'call-next', 'throw', 'restart']);
});

test('three tactical calls win and score exactly 60 points', () => {
  const g = start();
  g.game.action('throw');
  assert.equal(g.state.stage, 1);
  for (const action of ['pod-next', 'arc-next', 'call-next', 'throw']) g.game.action(action);
  assert.equal(g.state.stage, 2);
  for (const action of ['pod-next', 'pod-next', 'arc-next', 'call-next', 'call-next', 'throw']) g.game.action(action);
  assert.equal(g.state.ended, true);
  assert.equal(g.outcome.won, true);
  assert.equal(g.state.score, 60);
});

test('incorrect calls add an error without advancing the lineout', () => {
  const g = start();
  g.game.action('arc-next');
  g.game.action('throw');
  assert.equal(g.state.stage, 0);
  assert.equal(g.state.errors, 1);
  assert.equal(g.state.score, 0);
});

test('three lost lineouts end the session', () => {
  const g = start();
  g.game.action('arc-next');
  g.game.action('throw');
  g.game.action('throw');
  g.game.action('throw');
  assert.equal(g.state.ended, true);
  assert.equal(g.outcome.won, false);
  assert.equal(g.state.errors, 3);
});

test('selectors wrap, restart resets, and timeout ends play', () => {
  const g = start();
  for (let i = 0; i < 3; i++) {
    g.game.action('pod-next'); g.game.action('arc-next'); g.game.action('call-next');
  }
  assert.equal(g.state.pod, 0); assert.equal(g.state.arc, 1); assert.equal(g.state.call, 0);
  g.game.action('restart');
  assert.equal(g.state.stage, 0); assert.equal(g.state.errors, 0); assert.equal(g.state.score, 0);
  g.game.update(106);
  assert.equal(g.state.ended, true);
  assert.equal(g.outcome.won, false);
});

test('canvas tap zones advance the corresponding selector and throw', () => {
  const g = start();
  g.game.tap(70, 330);
  g.game.tap(180, 330);
  g.game.tap(290, 330);
  assert.equal(g.state.pod, 1); assert.equal(g.state.arc, 1); assert.equal(g.state.call, 1);
  g.game.tap(180, 400);
  assert.equal(g.state.errors, 1);
});
