import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-inequality-forge.js', import.meta.url), 'utf8');

function boot() {
  let metadata, factory, outcome;
  vm.runInNewContext(source, { window: { PocketOddities: { register(m, f) { metadata = m; factory = f; } } } });
  const state = { score: 0, ended: false };
  const api = {
    state,
    art: { base() {}, R() {}, L() {}, T() {} },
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
  [1, 2, 3, 4, 2, 3, 4, 1, 3, 4, 1, 2, 4, 1, 2, 3],
  [2, 4, 1, 3, 3, 1, 4, 2, 4, 2, 3, 1, 1, 3, 2, 4],
  [3, 1, 4, 2, 4, 2, 1, 3, 1, 3, 2, 4, 2, 4, 3, 1]
];
const givens = [[0, 6, 9, 15], [0, 5, 10, 15], [1, 4, 11, 14]];

function solve(run, round) {
  solutions[round].forEach((value, index) => {
    if (givens[round].includes(index)) return;
    for (let tap = 0; tap < value; tap++) run.game.action('plate-' + index);
  });
  run.game.action('inspect');
}

test('registers forge controls and protects gold plates', () => {
  const run = boot();
  expect(run.metadata[0]).toBe('Pocket Inequality Forge');
  expect(run.api.buttons.map(button => button[1])).toEqual(['inspect', 'clear']);
  run.game.action('plate-0');
  expect(run.state.cells[0]).toBe(1);
});

test('three valid inequality plates win with score', () => {
  const run = boot();
  solutions.forEach((_, round) => solve(run, round));
  expect(run.outcome()?.won).toBe(true);
  expect(run.state.score).toBe(135);
});

test('clear keeps givens and three incomplete inspections lose', () => {
  const run = boot();
  run.game.action('plate-1');
  run.game.action('clear');
  expect(run.state.cells[1]).toBe(0);
  expect(run.state.cells[0]).toBe(1);
  run.game.action('inspect');
  run.game.action('inspect');
  run.game.action('inspect');
  expect(run.outcome()?.won).toBe(false);
  expect(run.state.faults).toBe(3);
});

test('compact Android taps finish the first forging', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Inequality Forge');
  await page.getByRole('button', { name: 'Play Pocket Inequality Forge', exact: true }).tap();
  const canvas = page.locator('#arena');
  const box = await canvas.boundingBox();
  for (let index = 0; index < 16; index++) {
    if (givens[0].includes(index)) continue;
    const row = Math.floor(index / 4), col = index % 4;
    const position = { x: box.width * (70 + col * 68) / 360, y: box.height * (115 + row * 68) / 450 };
    for (let tap = 0; tap < solutions[0][index]; tap++) await canvas.tap({ position });
  }
  await page.getByRole('button', { name: 'INSPECT PLATE', exact: true }).tap();
  await expect(page.locator('#score')).toHaveText('45');
  await expect(page.locator('#game-title')).toHaveText('Pocket Inequality Forge');
});
