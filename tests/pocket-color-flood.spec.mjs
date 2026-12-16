import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-color-flood.js', import.meta.url), 'utf8');
function boot() {
  let factory, result;
  vm.runInNewContext(source, { window: { PocketOddities: { register(_, f) { factory = f; } } } });
  const state = { score: 0, ended: false };
  const game = factory({
    state, art: { base() {}, R() {}, T() {} }, controls() {}, beep() {},
    addScore(n) { state.score += n; },
    finish(won) { result = won; state.ended = true; }
  });
  game.init();
  return { game, state, result: () => result };
}
test('floods all three mosaics within limits', () => {
  const r = boot();
  for (const c of [1, 2, 3, 1, 2, 3, 1, 2, 3, 0]) {
    r.game.action('color-' + c);
    r.game.draw();
  }
  expect(r.result()).toBe(true);
  expect(r.state.score).toBe(60);
});
test('same color is free and exhausting moves loses', () => {
  const r = boot();
  r.game.action('color-0');
  expect(r.state.moves).toBe(0);
  for (const c of [1, 0, 1, 0]) r.game.action('color-' + c);
  expect(r.result()).toBe(false);
});
test('Android touch selects a swatch and returns home', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Color Flood');
  await page.getByRole('button', { name: 'Play Pocket Color Flood', exact: true }).tap();
  const canvas = page.locator('#arena'), box = await canvas.boundingBox();
  for (const c of [1, 2, 3]) {
    await canvas.tap({ position: { x: box.width * (60 + c * 80) / 360, y: box.height * 374 / 450 } });
  }
  await expect(page.locator('#score')).toHaveText('20');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox', { name: 'Search games' })).toBeVisible();
});
