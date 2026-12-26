import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-tent-ledger.js', import.meta.url), 'utf8');

function boot() {
  let metadata, factory, outcome;
  vm.runInNewContext(source, { window: { PocketOddities: { register(m, f) { metadata = m; factory = f; } } } });
  const state = { score: 0, ended: false };
  const api = {
    state,
    art: { base() {}, R() {}, O() {}, L() {}, T() {} },
    controls(buttons) { api.buttons = buttons; },
    addScore(points) { state.score += points; },
    beep() {},
    finish(won, message) { outcome = { won, message }; state.ended = true; }
  };
  const game = factory(api);
  game.init();
  return { metadata, state, api, game, outcome: () => outcome };
}

const solutions = [[1, 7, 8, 14], [2, 11, 12], [0, 6, 13, 15]];

function solve(run, round) {
  solutions[round].forEach(index => run.game.action('plot-' + index));
  run.game.action('audit');
}

test('registers large camp controls and keeps trees immutable', () => {
  const run = boot();
  expect(run.metadata[0]).toBe('Pocket Tent Ledger');
  expect(run.api.buttons.map(button => button[1])).toEqual(['audit', 'clear']);
  run.game.action('plot-0');
  expect(run.state.tents.size).toBe(0);
});

test('three valid non-touching camp ledgers win with score', () => {
  const run = boot();
  solutions.forEach((_, round) => solve(run, round));
  expect(run.outcome()?.won).toBe(true);
  expect(run.state.score).toBe(135);
});

test('clear removes tents and three bad audits lose', () => {
  const run = boot();
  run.game.action('plot-1');
  run.game.action('clear');
  expect(run.state.tents.size).toBe(0);
  run.game.action('audit');
  run.game.action('audit');
  run.game.action('audit');
  expect(run.outcome()?.won).toBe(false);
  expect(run.state.faults).toBe(3);
});

test('compact Android taps pitch the first valid camp', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Tent Ledger');
  await page.getByRole('button', { name: 'Play Pocket Tent Ledger', exact: true }).tap();
  const canvas = page.locator('#arena');
  const box = await canvas.boundingBox();
  for (const index of solutions[0]) {
    const row = Math.floor(index / 4), col = index % 4;
    await canvas.tap({ position: { x: box.width * (84 + col * 64) / 360, y: box.height * (128 + row * 64) / 450 } });
  }
  await page.getByRole('button', { name: 'AUDIT CAMP', exact: true }).tap();
  await expect(page.locator('#score')).toHaveText('45');
  await expect(page.locator('#game-title')).toHaveText('Pocket Tent Ledger');
});
