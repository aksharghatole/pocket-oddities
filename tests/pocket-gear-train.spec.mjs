import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-gear-train.js', import.meta.url), 'utf8');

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

const solutions = ['cw', 'ccw', 'jam', 'ccw', 'cw'];

test('registers three large direction controls', () => {
  const run = boot();
  expect(run.metadata[0]).toBe('Pocket Gear Train');
  expect(run.api.buttons.map(button => button[1])).toEqual(['cw', 'ccw', 'jam']);
  expect(run.state.round).toBe(0);
});

test('alternating chains and odd-cycle jam solve all five trains', () => {
  const run = boot();
  solutions.forEach(answer => run.game.action(answer));
  expect(run.outcome()?.won).toBe(true);
  expect(run.state.round).toBe(5);
  expect(run.state.score).toBe(150);
});

test('three incorrect direction calls lose without advancing', () => {
  const run = boot();
  run.game.action('ccw');
  run.game.action('ccw');
  run.game.action('ccw');
  expect(run.outcome()?.won).toBe(false);
  expect(run.state.mistakes).toBe(3);
  expect(run.state.round).toBe(0);
});

test('compact Android touch controls advance the gear train', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Gear Train');
  await page.getByRole('button', { name: 'Play Pocket Gear Train', exact: true }).tap();
  await page.getByRole('button', { name: '↻ CLOCKWISE', exact: true }).tap();
  await expect(page.locator('#score')).toHaveText('30');
  await expect(page.locator('#game-title')).toHaveText('Pocket Gear Train');
});
