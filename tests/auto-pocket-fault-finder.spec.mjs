import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-fault-finder.js', import.meta.url), 'utf8');

function boot() {
  let factory, metadata;
  const window = { PocketOddities: { register: (meta, create) => { metadata = meta; factory = create; } } };
  const math = Object.create(Math);
  math.random = () => 0.6;
  vm.runInNewContext(source, { window, Math: math }, { timeout: 1000 });
  const state = { score: 0, ended: false };
  const api = {
    state,
    art: { base() {}, R() {}, O() {}, T() {} },
    helpers: { irnd: () => 3 },
    addScore: amount => { state.score += amount; },
    beep() {},
    finish: (won, message) => { state.ended = true; api.result = { won, message }; }
  };
  const game = factory(api);
  game.init();
  return { api, game, metadata, state };
}

function tapCell(game, row, col) {
  game.tap(49 + col * 53 + 23, 92 + row * 53 + 23);
}

test('a direct probe locates the epicenter and scores a clean survey', () => {
  const { api, game, metadata, state } = boot();
  expect(metadata[0]).toBe('Pocket Fault Finder');
  tapCell(game, 3, 3);
  expect(api.result.won).toBe(true);
  expect(state.score).toBe(100);
  expect(state.probes).toHaveLength(1);
});

test('a field reading reports distance and bearing, and duplicate probes cost nothing', () => {
  const { game, state } = boot();
  tapCell(game, 0, 0);
  tapCell(game, 0, 0);
  expect(state.probes).toHaveLength(1);
  expect(state.probes[0]).toMatchObject({ distance: 6, bearing: 'SE', label: 'A1' });
});

test('six incorrect probes end the survey without awarding a win', () => {
  const { api, game, state } = boot();
  [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4], [1, 0]].forEach(([row, col]) => tapCell(game, row, col));
  expect(state.probes).toHaveLength(6);
  expect(api.result.won).toBe(false);
});

test('a compact Android touch probe updates the visible field reading', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Fault Finder');
  await page.getByRole('button', { name: 'Play Pocket Fault Finder', exact: true }).tap();
  const canvas = page.locator('#arena');
  await canvas.evaluate(el => el.scrollIntoView({ block: 'center' }));
  const before = await canvas.evaluate(el => el.toDataURL());
  const box = await canvas.boundingBox();
  await canvas.tap({ position: { x: box.width * (49 + 23) / 360, y: box.height * (92 + 23) / 450 } });
  await expect.poll(() => canvas.evaluate(el => el.toDataURL())).not.toBe(before);
});
