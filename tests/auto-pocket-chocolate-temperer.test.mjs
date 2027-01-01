import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-chocolate-temperer.js', import.meta.url), 'utf8');
function boot() {
  let factory, metadata, buttons = [];
  const state = { score: 0, elapsed: 0, t: 130, ended: false };
  const window = { PocketOddities: { register(m, f) { metadata = m; factory = f; } } };
  vm.runInNewContext(source, { window }, { timeout: 1000 });
  const api = {
    state, art: { base() {}, R() {}, O() {}, T() {} },
    controls(value) { buttons = value; }, beep() {},
    addScore(n = 1) { state.score += n; },
    finish(won, message) { state.ended = true; state.outcome = { won, message }; }
  };
  const game = factory(api); game.init();
  return { game, state, metadata, buttons: () => buttons };
}
function runBatch(game, state, melt, seed, work) {
  while (state.temp < melt) game.action('heat');
  while (state.temp > seed) game.action('cool');
  game.action('seed');
  while (state.temp < work) game.action('heat');
  game.action('test');
}
test('registers one chocolate-tempering game with six touch controls and a 130-second clock', () => {
  const g = boot();
  assert.equal(g.metadata[0], 'Pocket Chocolate Temperer');
  assert.equal(g.buttons().length, 6);
  assert.equal(g.state.t, 130);
});
test('tempers dark, milk and white couverture for exactly sixty points', () => {
  const g = boot();
  runBatch(g.game, g.state, 45, 27, 31);
  runBatch(g.game, g.state, 45, 26, 29);
  runBatch(g.game, g.state, 40, 25, 28);
  assert.equal(g.state.score, 60);
  assert.equal(g.state.ended, true);
  assert.equal(g.state.outcome.won, true);
});
test('rejects seed crystals at the wrong temperature', () => {
  const g = boot();
  g.game.action('seed');
  assert.equal(g.state.mistakes, 1);
  assert.equal(g.state.seeded, false);
});
test('rejects temper test before seeding and reaching working temperature', () => {
  const g = boot();
  g.game.action('test');
  assert.equal(g.state.mistakes, 1);
  assert.equal(g.state.score, 0);
});
test('three mistakes end the shift', () => {
  const g = boot();
  for (let i = 0; i < 3; i++) g.game.action('test');
  assert.equal(g.state.ended, true);
  assert.equal(g.state.outcome.won, false);
});
test('batch reset returns to the melt stage without erasing the session score', () => {
  const g = boot();
  runBatch(g.game, g.state, 45, 27, 31);
  g.game.action('reset-batch');
  assert.equal(g.state.round, 1);
  assert.equal(g.state.score, 20);
  assert.equal(g.state.temp, 36);
  assert.equal(g.state.phase, 'melt');
  assert.equal(g.state.seeded, false);
});
test('restart resets progress, mistakes and temperature', () => {
  const g = boot();
  g.game.action('test');
  g.game.action('restart');
  assert.equal(g.state.round, 0);
  assert.equal(g.state.score, 0);
  assert.equal(g.state.mistakes, 0);
  assert.equal(g.state.temp, 36);
});
test('timeout ends the session as a loss', () => {
  const g = boot();
  g.game.timeout();
  assert.equal(g.state.ended, true);
  assert.equal(g.state.outcome.won, false);
});
