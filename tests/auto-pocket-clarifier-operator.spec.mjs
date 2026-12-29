import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../game-packs/auto-pocket-clarifier-operator.js', import.meta.url), 'utf8');
function create() {
  let metadata, factory, outcome = null;
  const state = { score: 0, elapsed: 0 };
  const buttons = [];
  const api = {
    state,
    colors: { white: '#fff' },
    art: Object.fromEntries(['base', 'R', 'T', 'wrap'].map(k => [k, () => {}])),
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
function solve(run, doseUp, timeUp, doseDown = 0, timeDown = 0) {
  for (let i = 0; i < doseUp; i++) run.game.action('dose-up');
  for (let i = 0; i < timeUp; i++) run.game.action('time-up');
  for (let i = 0; i < doseDown; i++) run.game.action('dose-down');
  for (let i = 0; i < timeDown; i++) run.game.action('time-down');
  run.game.action('test');
}

test('registers the clarifier game and six touch-friendly controls', () => {
  const run = create();
  expect(run.metadata.slice(0, 2)).toEqual(['Pocket Clarifier Operator', 'strategy']);
  expect(run.buttons.map(row => row[1])).toEqual([
    'dose-down', 'dose-up', 'time-down', 'time-up', 'test', 'restart'
  ]);
  expect(run.state.remaining).toBe(110);
  expect(() => run.game.draw()).not.toThrow();
});

test('clears all three samples for exactly 60 points', () => {
  const run = create();
  solve(run, 6, 6);
  solve(run, 2, 3);
  solve(run, 0, 0, 2);
  expect(run.state.sample).toBe(3);
  expect(run.state.score).toBe(60);
  expect(run.outcome()?.won).toBe(true);
});

test('three failed clarity tests end the shift without awarding points', () => {
  const run = create();
  run.game.action('test');
  run.game.action('test');
  run.game.action('test');
  expect(run.state.errors).toBe(3);
  expect(run.state.score).toBe(0);
  expect(run.outcome()?.won).toBe(false);
});

test('dose and settling controls respect their operating limits', () => {
  const run = create();
  for (let i = 0; i < 30; i++) run.game.action('dose-down');
  for (let i = 0; i < 30; i++) run.game.action('time-down');
  expect(run.state.dose).toBe(0);
  expect(run.state.settle).toBe(1);
  for (let i = 0; i < 30; i++) run.game.action('dose-up');
  for (let i = 0; i < 30; i++) run.game.action('time-up');
  expect(run.state.dose).toBe(40);
  expect(run.state.settle).toBe(20);
});

test('restart restores the first intake, controls, score and failure count', () => {
  const run = create();
  solve(run, 6, 6);
  run.game.action('test');
  run.game.action('restart');
  expect(run.state.sample).toBe(0);
  expect(run.state.dose).toBe(12);
  expect(run.state.settle).toBe(6);
  expect(run.state.score).toBe(0);
  expect(run.state.errors).toBe(0);
  expect(run.state.remaining).toBe(110);
  expect(run.state.ended).toBe(false);
});

test('timeout and post-finish actions are handled safely', () => {
  const run = create();
  run.game.update(111);
  expect(run.outcome()?.won).toBe(false);
  run.game.action('dose-up');
  expect(run.state.dose).toBe(12);
  run.game.action('restart');
  expect(run.state.ended).toBe(false);
  run.game.timeout();
  expect(run.outcome()?.won).toBe(false);
});

test('320px Android touchscreen completes all three treatment cycles', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search games' }).fill('Pocket Clarifier Operator');
  await page.getByRole('button', { name: 'Play Pocket Clarifier Operator', exact: true }).tap();
  await expect(page.locator('#game-title')).toHaveText('Pocket Clarifier Operator');
  const tap = async label => page.getByRole('button', { name: label, exact: true }).tap();
  for (let i = 0; i < 6; i++) await tap('DOSE +');
  for (let i = 0; i < 6; i++) await tap('TIME +');
  await tap('TEST CLARITY');
  await expect(page.locator('#score')).toHaveText('20');
  for (let i = 0; i < 2; i++) await tap('DOSE +');
  for (let i = 0; i < 3; i++) await tap('TIME +');
  await tap('TEST CLARITY');
  await expect(page.locator('#score')).toHaveText('40');
  for (let i = 0; i < 2; i++) await tap('DOSE −');
  await tap('TEST CLARITY');
  await expect(page.locator('#score')).toHaveText('60');
  await expect(page.locator('#game-overlay')).toBeVisible();
  expect(errors).toEqual([]);
});
