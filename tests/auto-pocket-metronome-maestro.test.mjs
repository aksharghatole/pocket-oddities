import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-metronome-maestro.js', import.meta.url), 'utf8');
function boot() {
  let factory, metadata, buttons = [];
  const state = { score: 0, ended: false, elapsed: 0, t: 110 };
  const window = { PocketOddities: { register(m, f) { metadata = m; factory = f; } } };
  vm.runInNewContext(source, { window }, { timeout: 1000 });
  const api = {
    state,
    art: { base() {}, R() {}, O() {}, T() {} },
    controls(value) { buttons = value; },
    beep() {},
    addScore(value = 1) { state.score += value; },
    finish(won, message) { state.ended = true; state.outcome = { won, message }; }
  };
  const game = factory(api);
  game.init();
  return { game, state, metadata, buttons: () => buttons };
}
function tempo(game, from, to) {
  const action = to > from ? 'tempo-up' : 'tempo-down';
  for (let bpm = from; bpm !== to; bpm += to > from ? 4 : -4) game.action(action);
}
function bar(game, state, bpm) {
  game.action('beat');
  for (let i = 1; i < 4; i++) {
    state.elapsed += 60 / bpm; // The arcade frame owns elapsed-time advancement.
    game.action('beat');
  }
}

test('registers one rhythm game with four touch controls and a 110-second clock', () => {
  const g = boot();
  assert.equal(g.metadata[0], 'Pocket Metronome Maestro');
  assert.equal(g.buttons().length, 4);
  assert.equal(g.state.t, 110);
});
test('plays all three tempos and awards exactly sixty points', () => {
  const g = boot();
  tempo(g.game, 88, 72); bar(g.game, g.state, 72);
  tempo(g.game, 72, 96); bar(g.game, g.state, 96);
  tempo(g.game, 96, 120); bar(g.game, g.state, 120);
  assert.equal(g.state.score, 60);
  assert.equal(g.state.ended, true);
  assert.equal(g.state.outcome.won, true);
});
test('rejects a beat when the metronome is not on the target tempo', () => {
  const g = boot();
  g.game.action('beat');
  assert.equal(g.state.misses, 1);
  assert.equal(g.state.beats, 0);
});
test('rejects an interval outside the timing window', () => {
  const g = boot();
  tempo(g.game, 88, 72);
  g.game.action('beat');
  g.state.elapsed += 0.1;
  g.game.action('beat');
  assert.equal(g.state.misses, 1);
  assert.equal(g.state.beats, 0);
});
test('accepts realistic touchscreen tap latency within the forgiving timing window', () => {\n  const g = boot();\n  tempo(g.game, 88, 120);\n  g.game.action('beat');\n  g.state.elapsed += 0.68; // 120 BPM expects 0.5s; Android tap latency can add a little drift.\n  g.game.action('beat');\n  assert.equal(g.state.misses, 0);\n  assert.equal(g.state.beats, 2);\n});\ntest('accepts realistic touchscreen tap latency within the forgiving timing window', () => {
  const g = boot();
  tempo(g.game, 88, 120);
  g.game.action('beat');
  g.state.elapsed += 0.68; // 120 BPM expects 0.5s; Android tap latency can add a little drift.
  g.game.action('beat');
  assert.equal(g.state.misses, 0);
  assert.equal(g.state.beats, 2);
});
test('three missed beats end the rehearsal', () => {
  const g = boot();
  for (let i = 0; i < 3; i++) g.game.action('beat');
  assert.equal(g.state.ended, true);
  assert.equal(g.state.outcome.won, false);
});
test('tempo dial is bounded from 60 to 160 BPM', () => {
  const g = boot();
  for (let i = 0; i < 20; i++) g.game.action('tempo-down');
  assert.equal(g.state.bpm, 60);
  for (let i = 0; i < 30; i++) g.game.action('tempo-up');
  assert.equal(g.state.bpm, 160);
});
test('restart clears score, tempo, round, misses and beat progress', () => {
  const g = boot();
  tempo(g.game, 88, 72); bar(g.game, g.state, 72);
  g.game.action('restart');
  assert.equal(g.state.score, 0);
  assert.equal(g.state.round, 0);
  assert.equal(g.state.bpm, 88);
  assert.equal(g.state.misses, 0);
  assert.equal(g.state.beats, 0);
});
test('timeout ends the rehearsal', () => {
  const g = boot();
  g.game.timeout();
  assert.equal(g.state.ended, true);
  assert.equal(g.state.outcome.won, false);
});
