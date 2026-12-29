import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-greenhouse-climate-controller.js', import.meta.url), 'utf8');
function create() {
  let metadata, factory, outcome = null;
  const state = { score: 0, elapsed: 0 };
  const buttons = [];
  const api = {
    state, colors: { white: '#fff' },
    art: Object.fromEntries(['base', 'R', 'O', 'L', 'T', 'wrap'].map(k => [k, () => {}])),
    controls(rows) { buttons.splice(0, buttons.length, ...rows); },
    addScore(n = 1) { state.score += n; },
    beep() {},
    finish(won, message) { state.ended = true; outcome = { won, message }; }
  };
  vm.runInNewContext(source, {
    window: { PocketOddities: { register(m, f) { metadata = m; factory = f; } } }
  }, { timeout: 1000 });
  const game = factory(api);
  game.init();
  return { game, state, buttons, metadata, outcome: () => outcome };
}
function adjust(run, tempUp, tempDown, ventUp, ventDown) {
  for (let i = 0; i < tempUp; i++) run.game.action('temp-up');
  for (let i = 0; i < tempDown; i++) run.game.action('temp-down');
  for (let i = 0; i < ventUp; i++) run.game.action('vent-up');
  for (let i = 0; i < ventDown; i++) run.game.action('vent-down');
  run.game.action('check');
}

test('registers the climate controller with six touch controls', () => {
  const run = create();
  expect(run.metadata.slice(0, 2)).toEqual(['Pocket Greenhouse Climate Controller', 'strategy']);
  expect(run.buttons.map(row => row[1])).toEqual([
    'temp-down', 'temp-up', 'vent-down', 'vent-up', 'check', 'restart'
  ]);
  expect(run.state.remaining).toBe(120);
  expect(() => run.game.draw()).not.toThrow();
});

test('stabilizes all three bays for exactly 60 points', () => {
  const run = create();
  adjust(run, 6, 0, 3, 0); // 24°C, 35%
  adjust(run, 2, 0, 7, 0); // 20°C, 55%
  adjust(run, 0, 1, 1, 0); // 17°C, 25%
  expect(run.state.round).toBe(3);
  expect(run.state.score).toBe(60);
  expect(run.outcome()?.won).toBe(true);
});

test('three incorrect climate inspections end the shift', () => {
  const run = create();
  run.game.action('check');
  run.game.action('check');
  run.game.action('check');
  expect(run.state.errors).toBe(3);
  expect(run.state.score).toBe(0);
  expect(run.outcome()?.won).toBe(false);
});

test('temperature and ventilation remain inside safe control bounds', () => {
  const run = create();
  for (let i = 0; i < 40; i++) run.game.action('temp-down');
  for (let i = 0; i < 40; i++) run.game.action('vent-down');
  expect(run.state.temperature).toBe(10);
  expect(run.state.ventilation).toBe(0);
  for (let i = 0; i < 40; i++) run.game.action('temp-up');
  for (let i = 0; i < 40; i++) run.game.action('vent-up');
  expect(run.state.temperature).toBe(35);
  expect(run.state.ventilation).toBe(100);
});

test('restart restores the first bay, score, errors and timer', () => {
  const run = create();
  adjust(run, 6, 0, 3, 0);
  run.game.action('check');
  run.game.action('restart');
  expect(run.state.round).toBe(0);
  expect(run.state.temperature).toBe(18);
  expect(run.state.ventilation).toBe(20);
  expect(run.state.score).toBe(0);
  expect(run.state.errors).toBe(0);
  expect(run.state.remaining).toBe(120);
  expect(run.state.ended).toBe(false);
});

test('timeout ends the shift and ended games ignore adjustments', () => {
  const run = create();
  run.game.update(121);
  expect(run.outcome()?.won).toBe(false);
  run.game.action('temp-up');
  expect(run.state.temperature).toBe(18);
  run.game.action('restart');
  expect(run.state.ended).toBe(false);
  run.game.timeout();
  expect(run.outcome()?.won).toBe(false);
});

test('320px Android touchscreen completes all three climate inspections', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Greenhouse Climate Controller');
  await page.getByRole('button', { name: 'Play Pocket Greenhouse Climate Controller', exact: true }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Greenhouse Climate Controller');
  const tap = async label => page.getByRole('button', { name: label, exact: true }).tap();
  for (let i = 0; i < 6; i++) await tap('TEMP + 1°');
  for (let i = 0; i < 3; i++) await tap('VENT + 5%');
  await tap('CHECK CLIMATE');
  await expect(page.locator('#score')).toHaveText('20');
  for (let i = 0; i < 2; i++) await tap('TEMP + 1°');
  for (let i = 0; i < 7; i++) await tap('VENT + 5%');
  await tap('CHECK CLIMATE');
  await expect(page.locator('#score')).toHaveText('40');
  await tap('TEMP − 1°');
  await tap('VENT + 5%');
  await tap('CHECK CLIMATE');
  await expect(page.locator('#score')).toHaveText('60');
  await expect(page.locator('#game-overlay')).toBeVisible();
  expect(errors).toEqual([]);
});
