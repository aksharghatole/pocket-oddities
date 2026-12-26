import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-gallery-watch.js', import.meta.url), 'utf8');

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
  [0, 3, 6, 17, 24],
  [0, 6, 10, 19, 21],
  [0, 2, 9, 13, 21]
];

function solve(run, round) {
  solutions[round].forEach(index => run.game.action('tile-' + index));
  run.game.action('audit');
}

test('registers watch controls and ignores walls', () => {
  const run = boot();
  expect(run.metadata[0]).toBe('Pocket Gallery Watch');
  expect(run.api.buttons.map(button => button[1])).toEqual(['audit', 'clear']);
  run.game.action('tile-2');
  expect(run.state.guards.size).toBe(0);
  run.game.action('tile-0');
  expect([...run.state.guards]).toEqual([0]);
});

test('three fully watched galleries win with score', () => {
  const run = boot();
  solutions.forEach((_, round) => solve(run, round));
  expect(run.outcome()?.won).toBe(true);
  expect(run.state.score).toBe(165);
});

test('clear removes guards and three incomplete audits lose', () => {
  const run = boot();
  run.game.action('tile-0');
  run.game.action('clear');
  expect(run.state.guards.size).toBe(0);
  run.game.action('audit');
  run.game.action('audit');
  run.game.action('audit');
  expect(run.outcome()?.won).toBe(false);
  expect(run.state.faults).toBe(3);
});

test('compact Android taps secure the first gallery', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Gallery Watch');
  await page.getByRole('button', { name: 'Play Pocket Gallery Watch', exact: true }).tap();
  const canvas = page.locator('#arena');
  const box = await canvas.boundingBox();
  for (const index of solutions[0]) {
    const row = Math.floor(index / 5), col = index % 5;
    await canvas.tap({ position: { x: box.width * (72 + col * 54) / 360, y: box.height * (118 + row * 54) / 450 } });
  }
  await page.getByRole('button', { name: 'AUDIT WATCH', exact: true }).tap();
  await expect(page.locator('#score')).toHaveText('55');
  await expect(page.locator('#game-title')).toHaveText('Pocket Gallery Watch');
});
