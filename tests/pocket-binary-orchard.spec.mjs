import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-binary-orchard.js', import.meta.url), 'utf8');

function boot() {
  let metadata, factory, outcome;
  vm.runInNewContext(source, { window: { PocketOddities: { register(m, f) { metadata = m; factory = f; } } } });
  const state = { score: 0, ended: false };
  const api = {
    state,
    art: { base() {}, R() {}, O() {}, S() {}, L() {}, T() {} },
    controls(buttons) { api.buttons = buttons; },
    addScore(points) { state.score += points; },
    beep() {},
    finish(won, message) { outcome = { won, message }; state.ended = true; }
  };
  const game = factory(api);
  game.init();
  return { metadata, state, api, game, outcome: () => outcome };
}

const solutions = [
  [0, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 0],
  [0, 1, 1, 0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1, 0],
  [0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 0, 1]
];
const givens = [[0, 1, 4, 7, 10, 13], [0, 3, 4, 5, 11, 14], [0, 2, 5, 8, 10, 15]];

function solve(run, round) {
  solutions[round].forEach((value, index) => {
    if (givens[round].includes(index)) return;
    run.game.action('plot-' + index);
    if (value === 1) run.game.action('plot-' + index);
  });
  run.game.action('check');
}

test('registers fixed day-night plots and touch-sized controls', () => {
  const run = boot();
  expect(run.metadata[0]).toBe('Pocket Binary Orchard');
  expect(run.api.buttons.map(button => button[1])).toEqual(['check', 'clear']);
  const fixed = run.state.cells[0];
  run.game.action('plot-0');
  expect(run.state.cells[0]).toBe(fixed);
});

test('three valid binary orchards win with balanced unique lines', () => {
  const run = boot();
  solutions.forEach((_, round) => solve(run, round));
  expect(run.outcome()?.won).toBe(true);
  expect(run.state.score).toBe(120);
});

test('incomplete inspections fail and clear preserves the gold plots', () => {
  const run = boot();
  run.game.action('plot-2');
  run.game.action('clear');
  expect(run.state.cells[2]).toBe(-1);
  expect(run.state.cells[0]).toBe(0);
  run.game.action('check');
  run.game.action('check');
  run.game.action('check');
  expect(run.outcome()?.won).toBe(false);
  expect(run.state.faults).toBe(3);
});

test('compact Android touch completes the first orchard', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Binary Orchard');
  await page.getByRole('button', { name: 'Play Pocket Binary Orchard', exact: true }).tap();
  const canvas = page.locator('#arena');
  const box = await canvas.boundingBox();
  for (let index = 0; index < 16; index++) {
    if (givens[0].includes(index)) continue;
    const row = Math.floor(index / 4), col = index % 4;
    const position = { x: box.width * (84 + col * 64) / 360, y: box.height * (120 + row * 64) / 450 };
    await canvas.tap({ position });
    if (solutions[0][index] === 1) await canvas.tap({ position });
  }
  await page.getByRole('button', { name: 'CHECK ORCHARD', exact: true }).tap();
  await expect(page.locator('#score')).toHaveText('40');
  await expect(page.locator('#game-title')).toHaveText('Pocket Binary Orchard');
});
