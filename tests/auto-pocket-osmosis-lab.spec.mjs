import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-osmosis-lab.js', import.meta.url), 'utf8');
function create() {
  let metadata, factory, buttons = [];
  const window = { PocketOddities: { register: (m, f) => { metadata = m; factory = f; } } };
  vm.runInNewContext(source, { window }, { timeout: 1000 });
  const state = { score: 0 };
  const result = { outcome: null };
  const api = {
    state,
    colors: { mint: '#79efc4' },
    art: { base(){}, R(){}, O(){}, L(){}, T(){}, panel(){} },
    controls(value) { buttons = value || []; },
    beep(){},
    addScore(n = 1) { state.score += n; },
    finish(won, message) { state.ended = true; result.outcome = { won, message }; }
  };
  const game = factory(api);
  game.init();
  return { game, state, result, metadata, buttons: () => buttons };
}
function press(run, action, times = 1) {
  for (let i = 0; i < times; i++) run.game.action(action);
}

test('registers Osmosis Lab with selective-membrane instructions and touch controls', () => {
  const run = create();
  expect(run.metadata[0]).toBe('Pocket Osmosis Lab');
  expect(run.metadata[1]).toBe('puzzle');
  expect(run.metadata[4]).toContain('higher solute concentration');
  expect(run.buttons().map(button => button[1])).toContain('test-flow');
});

test('matches all three concentration gradients for exactly 60 points', () => {
  const run = create();
  press(run, 'right-plus', 3);
  press(run, 'test-flow');
  expect(run.state.round).toBe(1);
  press(run, 'left-plus', 3);
  press(run, 'right-minus', 2);
  press(run, 'test-flow');
  expect(run.state.round).toBe(2);
  press(run, 'left-minus', 1);
  press(run, 'right-plus', 3);
  press(run, 'test-flow');
  expect(run.state.score).toBe(60);
  expect(run.result.outcome?.won).toBe(true);
});

test('three incorrect flow predictions end the lab', () => {
  const run = create();
  press(run, 'test-flow', 3);
  expect(run.state.misses).toBe(3);
  expect(run.result.outcome?.won).toBe(false);
});

test('solute controls stay within zero and eight units', () => {
  const run = create();
  press(run, 'left-minus', 8);
  press(run, 'right-plus', 12);
  expect(run.state.left).toBe(0);
  expect(run.state.right).toBe(8);
});

test('reset beaker restores the current experiment without erasing mistakes', () => {
  const run = create();
  press(run, 'right-plus', 3);
  press(run, 'test-flow');
  press(run, 'left-plus', 2);
  press(run, 'test-flow');
  const misses = run.state.misses;
  press(run, 'right-plus', 1);
  press(run, 'reset-beaker');
  expect(run.state.left).toBe(3);
  expect(run.state.right).toBe(4);
  expect(run.state.misses).toBe(misses);
});

test('restart resets score, experiment, concentrations, mistakes and timer', () => {
  const run = create();
  press(run, 'right-plus', 3);
  press(run, 'test-flow');
  press(run, 'restart');
  expect(run.state.round).toBe(0);
  expect(run.state.left).toBe(2);
  expect(run.state.right).toBe(2);
  expect(run.state.score).toBe(0);
  expect(run.state.misses).toBe(0);
  expect(run.state.t).toBe(105);
  expect(run.state.ended).toBe(false);
});

test('timer and explicit timeout end an unfinished experiment', () => {
  const run = create();
  run.game.update(105);
  expect(run.result.outcome?.won).toBe(false);
  const second = create();
  second.game.timeout();
  expect(second.result.outcome?.won).toBe(false);
});

test('320px Android touchscreen completes all three osmosis experiments', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Osmosis Lab');
  await page.getByRole('button', { name: 'Play Pocket Osmosis Lab', exact: true }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Osmosis Lab');
  const tap = async (name, count = 1) => {
    for (let i = 0; i < count; i++) {
      await page.getByRole('button', { name, exact: true }).tap();
    }
  };
  await tap('RIGHT +1', 3);
  await tap('TEST FLOW');
  await tap('LEFT +1', 3);
  await tap('RIGHT −1', 2);
  await tap('TEST FLOW');
  await tap('LEFT −1');
  await tap('RIGHT +1', 3);
  await tap('TEST FLOW');
  await expect(page.locator('#score')).toHaveText('60');
  await expect(page.locator('#game-overlay')).toBeVisible();
});
