import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-sunspot-observatory.js', import.meta.url), 'utf8');

function boot() {
  let factory, metadata;
  const window = { PocketOddities: { register: (meta, create) => { metadata = meta; factory = create; } } };
  const state = { score: 0, ended: false };
  const helpers = { clamp: (v, lo, hi) => Math.max(lo, Math.min(hi, v)), rnd: (lo, hi) => (lo + hi) / 2, irnd: () => 0 };
  const api = { state, helpers, art: { base() {}, R() {}, O() {}, S() {}, T() {}, L() {} }, addScore: n => { state.score += n; }, beep() {}, finish: (won, message) => { state.ended = true; api.result = { won, message }; } };
  vm.runInNewContext(source, { window }, { timeout: 1000 });
  const game = factory(api);
  game.init();
  return { api, game, metadata, state };
}

test('sunspots score and ten observations win the shift', () => {
  const { api, game, metadata, state } = boot();
  expect(metadata[0]).toBe('Pocket Sunspot Observatory');
  state.objects = Array.from({ length: 10 }, (_, i) => ({ x: 180, y: 380, r: 8, vy: 0, vx: 0, flare: false }));
  game.move(180);
  game.update(0.01);
  expect(api.result.won).toBe(true);
  expect(state.spots).toBe(10);
  expect(state.score).toBe(100);
});

test('three flare collisions end the observation', () => {
  const { api, game, state } = boot();
  state.objects = Array.from({ length: 3 }, (_, i) => ({ x: 180, y: 380, r: 11, vy: 0, vx: 0, flare: true }));
  game.move(180);
  game.update(0.01);
  expect(api.result.won).toBe(false);
  expect(state.flareHits).toBe(3);
});

test('lens movement stays inside the usable screen', () => {
  const { game, state } = boot();
  game.move(-200);
  expect(state.lensX).toBe(28);
  game.move(900);
  expect(state.lensX).toBe(332);
});

test('compact Android players can sweep the lens with touch', async ({ page }) => {
  test.setTimeout(45_000);
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Sunspot Observatory');
  await page.getByRole('button', { name: 'Play Pocket Sunspot Observatory', exact: true }).tap();
  const canvas = page.locator('#arena');
  await canvas.evaluate(el => el.scrollIntoView({ block: 'center' }));
  const box = await canvas.boundingBox();
  await canvas.tap({ position: { x: box.width * 0.7, y: box.height * 0.85 } });
  await expect(canvas).toBeVisible();
});
