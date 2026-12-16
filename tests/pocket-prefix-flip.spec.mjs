import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-prefix-flip.js', import.meta.url), 'utf8');

function boot() {
  let factory, result;
  vm.runInNewContext(source, { window: { PocketOddities: { register(_, create) { factory = create; } } } });
  const state = { score: 0, ended: false };
  const game = factory({
    state, art: { base() {}, R() {}, T() {} }, controls() {}, beep() {},
    addScore(n) { state.score += n; },
    finish(won) { result = won; state.ended = true; }
  });
  game.init();
  return { game, state, result: () => result, flip: n => game.tap(180, 110 + (n - 1) * 55 + 20) };
}

test('sorts all three stacks within the flip budgets', () => {
  const r = boot();
  for (const n of [2, 3, 4, 2, 2, 3, 5, 3, 5, 2, 3, 5, 3, 2]) {
    r.flip(n);
    r.game.draw();
  }
  expect(r.result()).toBe(true);
  expect(r.state.score).toBe(60);
});

test('invalid taps do not spend flips and repeated flips exhaust the budget', () => {
  const r = boot();
  r.game.tap(10, 180);
  r.flip(1);
  expect(r.state.flips).toBe(0);
  for (let i = 0; i < 4; i++) r.flip(2);
  expect(r.result()).toBe(false);
});

test('Android touch flips the selected prefix and returns home', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Prefix Flip');
  await page.getByRole('button', { name: 'Play Pocket Prefix Flip', exact: true }).tap();
  const canvas = page.locator('#arena');
  const box = await canvas.boundingBox();
  for (const n of [2, 3, 4, 2]) {
    await canvas.tap({ position: { x: box.width / 2, y: box.height * (130 + (n - 1) * 55) / 450 } });
  }
  await expect(page.locator('#score')).toHaveText('20');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox', { name: 'Search games' })).toBeVisible();
});
