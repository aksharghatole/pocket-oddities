import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-radix-relay.js', import.meta.url), 'utf8');

function boot() {
  let metadata, factory;
  const window = { PocketOddities: { register: (m, f) => { metadata = m; factory = f; } } };
  const state = { score: 0, ended: false };
  const result = { outcome: null };
  const api = {
    state,
    art: { base() {}, R() {}, O() {}, T() {}, L() {} },
    controls() {},
    beep() {},
    addScore(points) { state.score += points; },
    finish(won, message) { state.ended = true; result.outcome = { won, message }; }
  };
  vm.runInNewContext(source, { window }, { timeout: 1000 });
  const game = factory(api);
  game.init();
  return { metadata, game, state, result };
}

function route(game, dock) { game.tap(69 + dock * 108, 289); }

test('registers a binary-to-decimal puzzle with clear place-value instructions', () => {
  const run = boot();
  expect(run.metadata[0]).toBe('Pocket Radix Relay');
  expect(run.metadata[1]).toBe('puzzle');
  expect(run.metadata[4]).toContain('place value');
  expect(run.state.round).toBe(0);
});

test('five correctly routed beacons complete the relay', () => {
  const run = boot();
  for (const dock of [1, 0, 1, 0, 2]) route(run.game, dock);
  expect(run.result.outcome?.won).toBe(true);
  expect(run.state.delivered).toBe(5);
  expect(run.state.score).toBe(100);
});

test('wrong docks cost a miss and three wrong routes lose the shift', () => {
  const run = boot();
  route(run.game, 0);
  expect(run.state.round).toBe(0);
  expect(run.state.misses).toBe(1);
  route(run.game, 2);
  route(run.game, 0);
  expect(run.result.outcome?.won).toBe(false);
  expect(run.state.misses).toBe(3);
});

test('taps outside the dock row are ignored', () => {
  const run = boot();
  run.game.tap(180, 211);
  run.game.tap(350, 289);
  expect(run.state.round).toBe(0);
  expect(run.state.misses).toBe(0);
});

test('compact Android touch can route a beacon to the correct decimal dock', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Radix Relay');
  await page.getByRole('button', { name: 'Play Pocket Radix Relay', exact: true }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Radix Relay');
  const canvas = page.locator('#arena');
  await canvas.evaluate(el => el.scrollIntoView({ block: 'center' }));
  const box = await canvas.boundingBox();
  if (!box) throw new Error('Game arena was not laid out');
  await canvas.tap({ position: { x: box.width * 180 / 360, y: box.height * 289 / 450 } });
  await expect(page.locator('#score')).toHaveText('20');
});
