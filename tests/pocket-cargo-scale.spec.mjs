import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const source = readFileSync(new URL('../game-packs/auto-pocket-cargo-scale.js', import.meta.url), 'utf8');
function boot() {
  let factory, outcome;
  vm.runInNewContext(source, { window: { PocketOddities: { register(m, f) { factory = f; } } } });
  const state = { score: 0, ended: false };
  const art = Object.fromEntries(['base','R','T','panel'].map(k => [k, () => {}]));
  const game = factory({ state, art, controls() {}, beep() {}, addScore(n) { state.score += n; },
    finish(won) { outcome = won; state.ended = true; } });
  game.init();
  return { game, state, outcome: () => outcome };
}
function tap(game, i) { game.tap(100 + i % 2 * 148, 175 + Math.floor(i / 2) * 91); }
test('matching manifests completes the shipment series', () => {
  const r = boot();
  for (const pair of [[1,2],[1,2],[0,1,3]]) {
    pair.forEach(i => tap(r.game, i));
    expect(() => r.game.draw()).not.toThrow();
    r.game.action('ship');
  }
  expect(r.state.score).toBe(60);
  expect(r.outcome()).toBe(true);
});
test('unload and incorrect shipments handle attempts', () => {
  const r = boot();
  tap(r.game, 0); r.game.action('unload');
  expect(r.state.loaded.length).toBe(0);
  for (let i = 0; i < 3; i++) r.game.action('ship');
  expect(r.outcome()).toBe(false);
});
test('Android touch loads and ships a manifest', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Cargo Scale');
  await page.getByRole('button', { name: 'Play Pocket Cargo Scale', exact: true }).tap();
  const canvas = page.locator('#arena'), box = await canvas.boundingBox();
  for (const i of [1,2]) {
    await canvas.tap({ position: { x: box.width * (100 + i % 2 * 148) / 360,
      y: box.height * (175 + Math.floor(i / 2) * 91) / 450 } });
  }
  await page.getByRole('button', { name: 'SHIP', exact: true }).tap();
  await expect(page.locator('#score')).toHaveText('20');
  await page.locator('#back-btn').tap();
  await expect(page.getByRole('searchbox', { name: 'Search games' })).toBeVisible();
});
