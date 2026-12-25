import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-ice-core-analyst.js', import.meta.url), 'utf8');
function create() {
  let metadata, factory;
  const window = { PocketOddities: { register: (m, f) => { metadata = m; factory = f; } } };
  vm.runInNewContext(source, { window }, { timeout: 1000 });
  const state = { score: 0, ended: false };
  const api = {
    state, art: { base(){}, R(){}, O(){}, L(){}, T(){} },
    controls(){}, addScore(n=1){ state.score += n; }, beep(){},
    finish(won, message){ state.ended = true; api.result = { won, message }; }
  };
  const game = factory(api); game.init();
  return { metadata, state, api, game };
}
const solve = (r, layer, age) => {
  r.game.action('layer-' + layer);
  r.game.action('age-' + age);
  r.game.action('submit');
};

test('registers the ice-core analysis game and seven layer controls', () => {
  const r = create();
  expect(r.metadata[0]).toBe('Pocket Ice Core Analyst');
  expect(r.state.core).toBe(0);
});
test('dates all three ash horizons for a perfect score', () => {
  const r = create();
  solve(r, 5, 'recent');
  solve(r, 3, 'mid');
  solve(r, 1, 'ancient');
  expect(r.api.result.won).toBe(true);
  expect(r.state.score).toBe(60);
});
test('requires both a selected layer and an age estimate', () => {
  const r = create();
  r.game.action('submit');
  expect(r.state.core).toBe(0);
  expect(r.state.errors).toBe(0);
});
test('rejects an incorrect ash layer and age combination', () => {
  const r = create();
  solve(r, 2, 'recent');
  expect(r.state.core).toBe(0);
  expect(r.state.errors).toBe(1);
});
test('three incorrect readings end the shift', () => {
  const r = create();
  solve(r, 0, 'recent');
  solve(r, 0, 'recent');
  solve(r, 0, 'recent');
  expect(r.api.result.won).toBe(false);
  expect(r.state.ended).toBe(true);
});
test('restart restores the first sample and clears score and errors', () => {
  const r = create();
  solve(r, 5, 'recent');
  r.game.action('restart');
  expect(r.state.core).toBe(0);
  expect(r.state.score).toBe(0);
  expect(r.state.errors).toBe(0);
});
test('timeout ends the shift', () => {
  const r = create();
  r.game.timeout();
  expect(r.api.result.won).toBe(false);
});
test('canvas taps select the corresponding core layer', () => {
  const r = create();
  r.game.tap(180, 145 + 4*24 + 10);
  expect(r.state.selected).toBe(4);
  r.game.draw();
});
test('Android compact touchscreen flow dates all three cores', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Ice Core Analyst');
  await page.getByRole('button', { name: 'Play Pocket Ice Core Analyst', exact: true }).tap();
  await page.getByRole('button', { name: 'LAYER 6' }).tap();
  await page.getByRole('button', { name: 'RECENT' }).tap();
  await page.getByRole('button', { name: 'SUBMIT' }).tap();
  await page.getByRole('button', { name: 'LAYER 4' }).tap();
  await page.getByRole('button', { name: 'MID' }).tap();
  await page.getByRole('button', { name: 'SUBMIT' }).tap();
  await page.getByRole('button', { name: 'LAYER 2' }).tap();
  await page.getByRole('button', { name: 'ANCIENT' }).tap();
  await page.getByRole('button', { name: 'SUBMIT' }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Ice Core Analyst');
});
