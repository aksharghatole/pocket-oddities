import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-pebble-nim.js', import.meta.url), 'utf8');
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
test('registers and draws a three pile strategy game', () => {
  const r = boot();
  expect(r.metadata[0]).toBe('Pocket Pebble Nim');
  expect(Array.from(r.state.piles)).toEqual([3,4,5]);
  expect(() => r.game.draw()).not.toThrow();
});
test('invalid takes leave the board unchanged and legal turns get a reply', () => {
  const r = boot();
  r.game.action('take4');
  expect(Array.from(r.state.piles)).toEqual([3,4,5]);
  r.game.action('take1');
  expect(r.state.piles.reduce((a,b) => a+b, 0)).toBeLessThan(11);
});
test('touch selection and last stone resolve the match', () => {
  const r = boot();
  r.game.tap(180, 200);
  expect(r.state.selected).toBe(1);
  r.state.piles = [0, 2, 0];
  r.game.action('take2');
  expect(r.state.wins).toBe(1);
  expect(r.state.score).toBe(20);
  r.game.tap(50, 200);
  r.state.piles = [1, 0, 0];
  r.game.action('take1');
  expect(r.outcome()).toBe(true);
});
test('compact Android taps select piles and return to the arcade', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Pebble Nim');
  await page.getByRole('button', { name: 'Play Pocket Pebble Nim', exact: true }).tap();
  const canvas = page.locator('#arena'), box = await canvas.boundingBox();
  await canvas.tap({ position: { x: box.width * 76 / 360, y: box.height * 210 / 450 } });
  await page.getByRole('button', { name: 'TAKE 1', exact: true }).tap();
  await expect(page.locator('#score')).toHaveText('0');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox', { name: 'Search games' })).toBeVisible();
  await page.getByRole('button', { name: 'Play Pocket Pebble Nim', exact: true }).tap();
  await expect(page.locator('#score')).toHaveText('0');
});
