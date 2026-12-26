import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-pattern-tribunal.js', import.meta.url), 'utf8');

function boot() {
  let metadata, factory, outcome;
  vm.runInNewContext(source, { window: { PocketOddities: { register(m, f) { metadata = m; factory = f; } } } });
  const state = { score: 0, ended: false };
  const api = {
    state,
    art: { base() {}, R() {}, O() {}, T() {} },
    controls(buttons) { api.buttons = buttons; },
    addScore(points) { state.score += points; },
    beep() {},
    finish(won, message) { outcome = { won, message }; state.ended = true; }
  };
  const game = factory(api);
  game.init();
  return { metadata, state, api, game, outcome: () => outcome };
}

const solutions = [[0, 1, 2], [0, 4, 8], [2, 4, 6], [1, 4, 7]];

function choose(run, indices) {
  indices.forEach(index => run.game.action('card-' + index));
  run.game.action('present');
}

test('registers touch-first trio controls and limits selection', () => {
  const run = boot();
  expect(run.metadata[0]).toBe('Pocket Pattern Tribunal');
  expect(run.api.buttons.map(button => button[1])).toEqual(['present', 'clear']);
  [0, 1, 2, 3].forEach(index => run.game.action('card-' + index));
  expect([...run.state.selected]).toEqual([0, 1, 2]);
  run.game.action('clear');
  expect(run.state.selected.size).toBe(0);
});

test('four valid pattern trios win and score', () => {
  const run = boot();
  solutions.forEach(indices => choose(run, indices));
  expect(run.outcome()?.won).toBe(true);
  expect(run.state.score).toBe(180);
  expect(run.state.round).toBe(4);
});

test('two-and-one attributes are rejected and three failures lose', () => {
  const run = boot();
  choose(run, [0, 1, 3]);
  run.game.action('clear');
  choose(run, [0, 1, 3]);
  run.game.action('clear');
  choose(run, [0, 1, 3]);
  expect(run.outcome()?.won).toBe(false);
  expect(run.state.mistakes).toBe(3);
});

test('compact Android taps present the first valid trio', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Pattern Tribunal');
  await page.getByRole('button', { name: 'Play Pocket Pattern Tribunal', exact: true }).tap();
  const canvas = page.locator('#arena');
  const box = await canvas.boundingBox();
  for (const index of solutions[0]) {
    const row = Math.floor(index / 3), col = index % 3;
    await canvas.tap({ position: { x: box.width * (80 + col * 96) / 360, y: box.height * (132 + row * 92) / 450 } });
  }
  await page.getByRole('button', { name: 'PRESENT TRIO', exact: true }).tap();
  await expect(page.locator('#score')).toHaveText('45');
  await expect(page.locator('#game-title')).toHaveText('Pocket Pattern Tribunal');
});
