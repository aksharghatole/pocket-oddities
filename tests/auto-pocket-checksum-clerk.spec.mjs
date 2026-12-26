import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-checksum-clerk.js', import.meta.url), 'utf8');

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

function tapRow(game, row) { game.tap(180, 151 + row * 57); }

test('registers a checksum puzzle and explains its last-digit rule', () => {
  const run = boot();
  expect(run.metadata[0]).toBe('Pocket Checksum Clerk');
  expect(run.metadata[1]).toBe('puzzle');
  expect(run.metadata[4]).toContain('last digit');
  expect(run.state.fixed).toBe(0);
  expect(run.state.round).toBe(0);
});

test('five correct tag checks complete the sorting shift', () => {
  const run = boot();
  for (const damagedRow of [2, 0, 3, 1, 2]) tapRow(run.game, damagedRow);
  expect(run.result.outcome?.won).toBe(true);
  expect(run.state.fixed).toBe(5);
  expect(run.state.score).toBe(100);
});

test('sound tags add a miss and three misses end the shift', () => {
  const run = boot();
  tapRow(run.game, 0);
  expect(run.state.round).toBe(0);
  expect(run.state.misses).toBe(1);
  tapRow(run.game, 1);
  tapRow(run.game, 3);
  expect(run.state.misses).toBe(3);
  expect(run.result.outcome?.won).toBe(false);
});

test('taps outside a tag row do not change the ledger', () => {
  const run = boot();
  run.game.tap(180, 124);
  run.game.tap(12, 151);
  expect(run.state.round).toBe(0);
  expect(run.state.misses).toBe(0);
});

test('compact Android touch can repair the first damaged tag', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Checksum Clerk');
  await page.getByRole('button', { name: 'Play Pocket Checksum Clerk', exact: true }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Checksum Clerk');
  const canvas = page.locator('#arena');
  await canvas.evaluate(el => el.scrollIntoView({ block: 'center' }));
  const box = await canvas.boundingBox();
  if (!box) throw new Error('Game arena was not laid out');
  await canvas.tap({ position: { x: box.width * 180 / 360, y: box.height * 265 / 450 } });
  await expect(page.locator('#score')).toHaveText('20');
});
