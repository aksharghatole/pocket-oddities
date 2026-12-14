import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-firework-fusewright.js', import.meta.url), 'utf8');

function boot() {
  let factory, metadata;
  const window = { PocketOddities: { register: (meta, create) => { metadata = meta; factory = create; } } };
  const state = { score: 0, ended: false };
  const api = {
    state,
    art: { base() {}, R() {}, O() {}, S() {}, T() {}, L() {} },
    helpers: { clamp: (v, lo, hi) => Math.max(lo, Math.min(hi, v)), rnd: () => 180 },
    addScore: n => { state.score += n; },
    beep() {},
    finish: (won, message) => { state.ended = true; api.result = { won, message }; }
  };
  vm.runInNewContext(source, { window }, { timeout: 1000 });
  const game = factory(api);
  game.init();
  return { api, game, metadata, state };
}

test('five perfectly timed fuses complete the fireworks finale', () => {
  const { api, game, metadata, state } = boot();
  expect(metadata[0]).toBe('Pocket Firework Fusewright');
  for (let i = 0; i < 5; i++) {
    state.sparkX = state.windowX;
    game.tap(state.sparkX, 232);
  }
  expect(api.result.won).toBe(true);
  expect(state.score).toBe(100);
  expect(state.launches).toBe(5);
});

test('three mistimed fuse taps end the show', () => {
  const { api, game, state } = boot();
  state.windowX = 280;
  for (let i = 0; i < 3; i++) game.tap(44, 232);
  expect(api.result.won).toBe(false);
  expect(state.misses).toBe(3);
});

test('taps outside the rail are ignored and update moves the spark', () => {
  const { game, state } = boot();
  game.tap(50, 100);
  expect(state.launches).toBe(0);
  game.update(0.5);
  expect(state.sparkX).toBeGreaterThan(44);
});

test('compact Android touch can time a fuse', async ({ page }) => {
  test.setTimeout(45_000);
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Firework Fusewright');
  await page.getByRole('button', { name: 'Play Pocket Firework Fusewright', exact: true }).tap();
  const canvas = page.locator('#arena');
  await canvas.evaluate(el => el.scrollIntoView({ block: 'center' }));
  const box = await canvas.boundingBox();
  await canvas.tap({ position: { x: box.width / 2, y: box.height * 232 / 450 } });
  await expect(canvas).toBeVisible();
});
