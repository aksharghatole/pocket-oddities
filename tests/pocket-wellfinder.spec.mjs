import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-wellfinder.js', import.meta.url), 'utf8');
const springs = [[1, 2], [3, 0], [0, 3]];

function boot() {
  let metadata, factory;
  const window = { PocketOddities: { register: (data, create) => { metadata = data; factory = create; } } };
  vm.runInNewContext(source, { window }, { timeout: 1000 });
  const state = { score: 0, ended: false }, result = { outcome: null };
  const art = Object.fromEntries(['base', 'R', 'O', 'S', 'L', 'T', 'panel'].map(key => [key, () => {}]));
  const api = { state, art, controls() {}, addScore(n = 1) { state.score += n; }, beep() {}, finish(won, message) { state.ended = true; result.outcome = { won, message }; } };
  const game = factory(api); game.init();
  return { metadata, state, game, result };
}

function tapCell(game, col, row) { game.tap(64 + col * 60 + 26, 158 + row * 52 + 22); }

test('registers and draws the soil survey', () => {
  const r = boot();
  expect(r.metadata[0]).toBe('Pocket Wellfinder');
  expect(r.metadata[1]).toBe('puzzle');
  expect(() => r.game.draw()).not.toThrow();
});

test('uses probe heat to find three springs and score the valley', () => {
  const r = boot();
  for (const [col, row] of springs) {
    tapCell(r.game, col, row);
    if (r.state.round < springs.length) expect(r.state.probes.length).toBe(0);
  }
  expect(r.state.score).toBe(60);
  expect(r.result.outcome?.won).toBe(true);
});

test('five dry probes end the survey and duplicate taps do not burn probes', () => {
  const r = boot();
  tapCell(r.game, 0, 0);
  tapCell(r.game, 0, 0);
  expect(r.state.probes).toHaveLength(1);
  for (const [c, y] of [[3, 0], [3, 1], [3, 2], [3, 3]]) tapCell(r.game, c, y);
  expect(r.state.probes).toHaveLength(5);
  expect(r.result.outcome?.won).toBe(false);
});

test('compact Android touches locate each hidden spring', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Wellfinder');
  await page.getByRole('button', { name: 'Play Pocket Wellfinder', exact: true }).tap();
  const canvas = page.locator('#arena');
  const box = await canvas.boundingBox();
  for (const [c, row] of springs) {
    await canvas.tap({ position: { x: box.width * (64 + c * 60 + 26) / 360, y: box.height * (158 + row * 52 + 22) / 450 } });
  }
  await expect(page.locator('#overlay-title')).toHaveText('You did it!');
  await expect(page.locator('#score')).toHaveText('60');
});
