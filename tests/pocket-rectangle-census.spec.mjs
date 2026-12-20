import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-rectangle-census.js', import.meta.url), 'utf8');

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
  [[0, 5], [2, 3], [6, 7], [8, 12], [9, 15]],
  [[0, 8], [1, 6], [3, 7], [9, 11], [12, 15]],
  [[0, 2], [3, 11], [4, 9], [6, 10], [12, 15]]
];

function solve(run, round) {
  solutions[round].forEach(([start, end]) => {
    run.game.action('clue-' + start);
    run.game.action('corner-' + end);
  });
}

test('registers a single clear control and marker selection', () => {
  const run = boot();
  expect(run.metadata[0]).toBe('Pocket Rectangle Census');
  expect(run.api.buttons.map(button => button[1])).toEqual(['clear']);
  run.game.action('clue-0');
  expect(run.state.selected).toBe(0);
});

test('three complete rectangle maps win with score', () => {
  const run = boot();
  solutions.forEach((_, round) => solve(run, round));
  expect(run.outcome()?.won).toBe(true);
  expect(run.state.score).toBe(120);
});

test('overlarge rectangles fault and three bad surveys lose', () => {
  const run = boot();
  for (let attempt = 0; attempt < 3; attempt++) {
    run.game.action('clue-0');
    run.game.action('corner-15');
  }
  expect(run.outcome()?.won).toBe(false);
  expect(run.state.faults).toBe(3);
});

test('clear removes recorded districts without adding faults', () => {
  const run = boot();
  run.game.action('clue-0');
  run.game.action('corner-5');
  run.game.action('clear');
  expect(Object.keys(run.state.placed)).toHaveLength(0);
  expect(run.state.faults).toBe(0);
});

test('compact Android taps complete the first map', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Rectangle Census');
  await page.getByRole('button', { name: 'Play Pocket Rectangle Census', exact: true }).tap();
  const canvas = page.locator('#arena');
  const box = await canvas.boundingBox();
  for (const [start, end] of solutions[0]) {
    for (const index of [start, end]) {
      const row = Math.floor(index / 4), col = index % 4;
      await canvas.tap({ position: { x: box.width * (84 + col * 64) / 360, y: box.height * (126 + row * 64) / 450 } });
    }
  }
  await expect(page.locator('#score')).toHaveText('40');
  await expect(page.locator('#game-title')).toHaveText('Pocket Rectangle Census');
});
