import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-runway-registry.js', import.meta.url), 'utf8');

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
  [0, 7, 14, 16, 23],
  [4, 6, 13, 15, 22],
  [0, 8, 11, 19, 22]
];

function solve(run, round) {
  solutions[round].forEach(index => run.game.action('square-' + index));
  run.game.action('inspect');
}

test('registers touch-first registry controls', () => {
  const run = boot();
  expect(run.metadata[0]).toBe('Pocket Runway Registry');
  expect(run.api.buttons.map(button => button[1])).toEqual(['inspect', 'clear']);
  run.game.action('square-0');
  expect([...run.state.planes]).toEqual([0]);
});

test('three valid airfields win with score', () => {
  const run = boot();
  solutions.forEach((_, round) => solve(run, round));
  expect(run.outcome()?.won).toBe(true);
  expect(run.state.score).toBe(150);
});

test('clear removes planes and three incomplete inspections lose', () => {
  const run = boot();
  run.game.action('square-0');
  run.game.action('clear');
  expect(run.state.planes.size).toBe(0);
  run.game.action('inspect');
  run.game.action('inspect');
  run.game.action('inspect');
  expect(run.outcome()?.won).toBe(false);
  expect(run.state.faults).toBe(3);
});

test('compact Android taps approve the first airfield', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Runway Registry');
  await page.getByRole('button', { name: 'Play Pocket Runway Registry', exact: true }).tap();
  const canvas = page.locator('#arena');
  const box = await canvas.boundingBox();
  for (const index of solutions[0]) {
    const row = Math.floor(index / 5), col = index % 5;
    await canvas.tap({ position: { x: box.width * (72 + col * 54) / 360, y: box.height * (118 + row * 54) / 450 } });
  }
  await page.getByRole('button', { name: 'APPROVE REGISTRY', exact: true }).tap();
  await expect(page.locator('#score')).toHaveText('50');
  await expect(page.locator('#game-title')).toHaveText('Pocket Runway Registry');
});
