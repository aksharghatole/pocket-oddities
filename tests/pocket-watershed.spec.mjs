import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-watershed.js', import.meta.url), 'utf8');
function boot() {
  let factory, metadata, outcome;
  vm.runInNewContext(source, { window: { PocketOddities: { register(m, f) { metadata = m; factory = f; } } } });
  const state = { score: 0, ended: false };
  const art = Object.fromEntries(['base','R','O','T','panel'].map(k => [k, () => {}]));
  const game = factory({ state, art, controls() {}, beep() {}, addScore(n) { state.score += n; },
    finish(won) { state.ended = true; outcome = won; } });
  game.init();
  return { game, state, metadata, outcome: () => outcome };
}
function tile(game, col, row) { game.tap(68 + col * 56, 144 + row * 52); }
test('registers and ignores protected cells and excess barriers', () => {
  const { game, state, metadata } = boot();
  expect(metadata[0]).toBe('Pocket Watershed');
  tile(game, 0, 1); tile(game, 4, 1); tile(game, 2, 0);
  expect(state.barriers.length).toBe(0);
  tile(game, 1, 0); tile(game, 1, 1); tile(game, 1, 2);
  expect(Array.from(state.barriers)).toEqual([1, 6]);
  tile(game, 1, 0);
  expect(Array.from(state.barriers)).toEqual([6]);
  expect(() => game.draw()).not.toThrow();
});
test('flooding costs a try and three failed plans end the game', () => {
  const { game, state, outcome } = boot();
  for (let i = 0; i < 3; i++) game.action('flood');
  expect(state.lives).toBe(0);
  expect(outcome()).toBe(false);
  expect(state.score).toBe(0);
});
test('barriers protect every garden across all valleys', () => {
  const { game, state, outcome } = boot();
  for (const rows of [[1,3], [0,4], [2,3]]) {
    for (const row of rows) tile(game, 2, row);
    game.action('flood');
  }
  expect(state.score).toBe(60);
  expect(outcome()).toBe(true);
});
test('compact Android touch can place, clear and protect a valley', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Watershed');
  await page.getByRole('button', { name: 'Play Pocket Watershed', exact: true }).tap();
  const canvas = page.locator('#arena'), box = await canvas.boundingBox();
  const tap = async (col, row) => canvas.tap({ position: {
    x: box.width * (68 + col * 56) / 360, y: box.height * (144 + row * 52) / 450
  } });
  await tap(2, 1);
  await page.getByRole('button', { name: 'CLEAR', exact: true }).tap();
  await tap(2, 1); await tap(2, 3);
  await page.getByRole('button', { name: 'FLOOD', exact: true }).tap();
  await expect(page.locator('#score')).toHaveText('20');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox', { name: 'Search games' })).toBeVisible();
});
