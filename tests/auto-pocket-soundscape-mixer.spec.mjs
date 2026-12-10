import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-soundscape-mixer.js', import.meta.url), 'utf8');

function create() {
  let metadata, factory, buttons;
  const window = { PocketOddities: { register: (m, f) => { metadata = m; factory = f; } } };
  vm.runInNewContext(source, { window }, { timeout: 1000 });
  const state = { score: 0 };
  const result = { outcome: null };
  const api = {
    state,
    colors: { blue: '#91baff', mint: '#79efc4', yellow: '#ffe18d', pink: '#f3a5d0', white: '#f7f7ff' },
    art: { base() {}, R() {}, O() {}, T() {}, L() {}, panel() {} },
    controls(value) { buttons = value; },
    beep() {},
    addScore(amount = 1) { state.score += amount; },
    finish(won, message) { state.ended = true; result.outcome = { won, message }; }
  };
  const game = factory(api);
  game.init();
  return { game, state, result, metadata, buttons };
}

function setMix(game, values) {
  const rows = [158, 205, 252, 299];
  values.forEach((value, index) => game.tap(68 + value * 56, rows[index]));
}
function record(game) { game.tap(180, 370); }

test('registers the mixer as an original puzzle pack with direct touch tracks', () => {
  const run = create();
  expect(run.metadata[0]).toBe('Pocket Soundscape Mixer');
  expect(run.metadata[1]).toBe('puzzle');
  expect(run.buttons).toEqual([]);
});

test('three distinct field mixes can be tuned and recorded for a win', () => {
  const run = create();
  setMix(run.game, [1, 2, 4, 1]);
  record(run.game);
  expect(run.state.round).toBe(1);
  expect(run.state.score).toBe(100);
  setMix(run.game, [0, 4, 1, 2]);
  record(run.game);
  expect(run.state.round).toBe(2);
  setMix(run.game, [2, 1, 0, 4]);
  record(run.game);
  expect(run.result.outcome?.won).toBe(true);
  expect(run.state.score).toBe(300);
});

test('a wrong mix points to the first masking track and three bad takes end the session', () => {
  const run = create();
  record(run.game);
  expect(run.state.misses).toBe(1);
  expect(run.state.note).toContain('rain');
  record(run.game);
  record(run.game);
  expect(run.result.outcome?.won).toBe(false);
  expect(run.state.score).toBe(0);
});

test('touch taps select all five levels and taps outside the tracks do nothing', () => {
  const run = create();
  run.game.tap(999, 158);
  expect(run.state.mix[0]).toBe(2);
  run.game.tap(292, 158);
  expect(run.state.mix[0]).toBe(4);
  run.game.tap(12, 158);
  expect(run.state.mix[0]).toBe(4);
});

test('compact Android touch can tune and record a take', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Soundscape Mixer');
  await page.getByRole('button', { name: 'Play Pocket Soundscape Mixer', exact: true }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Soundscape Mixer');

  const canvas = page.locator('#arena');
  const box = await canvas.boundingBox();
  if (!box) throw new Error('Game arena was not laid out');
  async function touch(x, y) {
    await canvas.tap({ position: { x: box.width * x / 360, y: box.height * y / 450 } });
  }
  for (const [x, y] of [[124, 158], [180, 205], [292, 252], [124, 299]]) await touch(x, y);
  await touch(180, 370);
  await expect(page.locator('#score')).toHaveText('100');
});
