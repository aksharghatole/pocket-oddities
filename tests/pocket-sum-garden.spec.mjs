import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-sum-garden.js', import.meta.url), 'utf8');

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

const solutions = [
  [1, 2, 4, 3, 5, 1, 4, 1, 3],
  [2, 5, 1, 4, 1, 3, 1, 3, 5],
  [5, 1, 3, 2, 4, 1, 1, 3, 5]
];
const givens = [[0, 4, 8], [1, 3, 7], [2, 4, 6]];

function solve(run, round) {
  solutions[round].forEach((value, index) => {
    if (givens[round].includes(index)) return;
    for (let tap = 0; tap < value; tap++) run.game.action('plot-' + index);
  });
  run.game.action('inspect');
}

test('registers the sum garden and protects its gold clues', () => {
  const run = boot();
  expect(run.metadata[0]).toBe('Pocket Sum Garden');
  expect(run.api.buttons.map(button => button[1])).toEqual(['inspect', 'clear']);
  run.game.action('plot-0');
  expect(run.state.cells[0]).toBe(1);
});

test('three valid arithmetic gardens win and score each bed', () => {
  const run = boot();
  solutions.forEach((_, round) => solve(run, round));
  expect(run.outcome()?.won).toBe(true);
  expect(run.state.score).toBe(105);
});

test('clear preserves clues and three bad inspections lose', () => {
  const run = boot();
  run.game.action('plot-1');
  run.game.action('clear');
  expect(run.state.cells[1]).toBe(0);
  expect(run.state.cells[0]).toBe(1);
  run.game.action('inspect');
  run.game.action('inspect');
  run.game.action('inspect');
  expect(run.outcome()?.won).toBe(false);
  expect(run.state.faults).toBe(3);
});

test('compact Android taps complete the first garden', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Sum Garden');
  await page.getByRole('button', { name: 'Play Pocket Sum Garden', exact: true }).tap();
  const canvas = page.locator('#arena');
  const box = await canvas.boundingBox();
  for (let index = 0; index < 9; index++) {
    if (givens[0].includes(index)) continue;
    const row = Math.floor(index / 3), col = index % 3;
    const position = { x: box.width * (89 + col * 78) / 360, y: box.height * (151 + row * 78) / 450 };
    for (let tap = 0; tap < solutions[0][index]; tap++) await canvas.tap({ position });
  }
  await page.getByRole('button', { name: 'INSPECT GARDEN', exact: true }).tap();
  await expect(page.locator('#score')).toHaveText('35');
  await expect(page.locator('#game-title')).toHaveText('Pocket Sum Garden');
});
